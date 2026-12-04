/* Zahan Baileys maintained distribution. Upstream notices and license are preserved in LICENSE and NOTICE.md. */
import { EventEmitter } from 'events';
import { MessageDeduplicator, RequestCoalescer, createPerformanceManager, memoizeAsync } from '../src/Utils/performance.js';
import { makeEventBuffer } from '../src/Utils/event-buffer.js';

const quietLogger = { debug() { }, info() { }, warn() { }, error() { }, trace() { }, level: 'silent', child() { return this; } };

const MB = 1024 * 1024;

const heapMB = () => {
    global.gc?.();
    return Math.round(process.memoryUsage().heapUsed / MB * 100) / 100;
};

const time = async (label, iterations, work) => {
    const start = process.hrtime.bigint();
    const result = await work(iterations);
    const ns = Number(process.hrtime.bigint() - start);
    const ms = ns / 1e6;
    const perOpUs = ns / iterations / 1000;
    console.log(`| ${label} | ${iterations.toLocaleString('en-US')} | ${ms.toFixed(1)} | ${perOpUs.toFixed(2)} |`);
    return { label, iterations, ms: Math.round(ms * 100) / 100, perOpUs: Math.round(perOpUs * 100) / 100, result };
};

const makeMessage = index => ({
    key: {
        id: `MSG-${index % 5000}`,
        remoteJid: `${index % 200}@s.whatsapp.net`,
        participant: `${index % 37}@s.whatsapp.net`
    },
    messageTimestamp: Math.floor(index / 5000),
    message: { conversation: `payload number ${index}` }
});

const run = async () => {
    console.log('# Zahan Baileys performance benchmark');
    console.log(`node ${process.version}, heap at start ${heapMB()} MB`);
    console.log('');
    console.log('## Event dispatch throughput');
    console.log('| scenario | events | total ms | us/event |');
    console.log('|---|---|---|---|');
    const N = 200000;
    await time('raw EventEmitter (1 listener)', N, async count => {
        const emitter = new EventEmitter();
        let seen = 0;
        emitter.on('messages.upsert', () => { seen++; });
        for (let index = 0; index < count; index++) {
            emitter.emit('messages.upsert', { messages: [makeMessage(index)], type: 'notify' });
        }
        return seen;
    });
    await time('event buffer fan-out (1 listener)', N, async count => {
        const buffer = makeEventBuffer(quietLogger, 64);
        let seen = 0;
        buffer.on('messages.upsert', () => { seen++; });
        for (let index = 0; index < count; index++) {
            buffer.emit('messages.upsert', { messages: [makeMessage(index)], type: 'notify' });
        }
        buffer.destroy();
        return seen;
    });
    await time('event buffer fan-out (4 listeners + 1 throwing)', N, async count => {
        const buffer = makeEventBuffer(quietLogger, 64);
        let seen = 0;
        for (let index = 0; index < 4; index++) {
            buffer.on('messages.upsert', () => { seen++; });
        }
        buffer.on('messages.upsert', () => { throw new Error('isolated'); });
        for (let index = 0; index < count; index++) {
            buffer.emit('messages.upsert', { messages: [makeMessage(index)], type: 'notify' });
        }
        const stats = buffer.stats();
        buffer.destroy();
        if (stats.listenerErrors !== count) {
            throw new Error(`expected ${count} isolated listener errors, saw ${stats.listenerErrors}`);
        }
        return seen;
    });
    console.log('');
    console.log('## Message deduplication (duplicate-heavy reconnect storm)');
    console.log('| scenario | messages | total ms | us/message | processed | duplicates dropped |');
    console.log('|---|---|---|---|---|---|');
    const buildStorm = () => {
        const storm = [];
        for (let index = 0; index < 100000; index++) {
            const message = makeMessage(index % 20000);
            storm.push(message);
            if (index % 2 === 1) {
                storm.push(message);
            }
        }
        return storm;
    };
    const storm = buildStorm();
    const processMessage = message => {
        const key = message.key;
        return `${key.id}:${key.remoteJid}:${key.participant ?? ''}`;
    };
    let plainProcessed = 0;
    await time('no dedupe (every message processed downstream)', storm.length, async count => {
        for (let index = 0; index < count; index++) {
            processMessage(storm[index]);
            plainProcessed++;
        }
        return plainProcessed;
    });
    const manager = createPerformanceManager({ logger: quietLogger, profile: 'balanced', dedupe: { max: 20000, ttlMs: 30000 } });
    let dedupeDropped = 0;
    let dedupeProcessed = 0;
    await time('dedupe on (duplicates never reach downstream)', storm.length, async count => {
        for (let index = 0; index < count; index++) {
            if (manager.isDuplicateMessage(storm[index], 'notify')) {
                dedupeDropped++;
                continue;
            }
            processMessage(storm[index]);
            dedupeProcessed++;
        }
        return dedupeProcessed;
    });
    console.log(`downstream work: ${plainProcessed.toLocaleString('en-US')} vs ${dedupeProcessed.toLocaleString('en-US')} processings; dropped ${dedupeDropped.toLocaleString('en-US')} duplicates; dedupe stats: ${JSON.stringify(manager.stats().dedupe)}`);
    manager.destroy();
    console.log('');
    console.log('## Request coalescing (concurrent identical fetches)');
    console.log('| scenario | requests | fetches executed | total ms |');
    console.log('|---|---|---|---|');
    const R = 500;
    const fetchLatencyMs = 5;
    const makeScenario = coalesce => {
        const coalescer = new RequestCoalescer();
        let fetches = 0;
        const factory = async () => {
            fetches++;
            await new Promise(resolve => setTimeout(resolve, fetchLatencyMs));
            return fetches;
        };
        const calls = Array.from({ length: R }, () =>
            coalesce ? coalescer.get('group-1', factory) : factory());
        return Promise.all(calls).then(() => fetches);
    };
    let start = process.hrtime.bigint();
    const plainFetches = await makeScenario(false);
    let ms = Number(process.hrtime.bigint() - start) / 1e6;
    console.log(`| without coalescing | ${R} | ${plainFetches} | ${ms.toFixed(1)} |`);
    start = process.hrtime.bigint();
    const coalescedFetches = await makeScenario(true);
    ms = Number(process.hrtime.bigint() - start) / 1e6;
    console.log(`| with coalescing | ${R} | ${coalescedFetches} | ${ms.toFixed(1)} |`);
    console.log('');
    console.log('## memoizeAsync (repeated identical lookups)');
    console.log('| scenario | lookups | fetches executed | total ms |');
    console.log('|---|---|---|---|');
    let memoFetches = 0;
    const memoized = memoizeAsync(async () => {
        memoFetches++;
        await new Promise(resolve => setTimeout(resolve, 1));
        return memoFetches;
    }, { ttlMs: 60000, max: 1000 });
    start = process.hrtime.bigint();
    for (let index = 0; index < 10000; index++) {
        await memoized('same-key');
    }
    ms = Number(process.hrtime.bigint() - start) / 1e6;
    console.log(`| 10,000 sequential lookups | 10000 | ${memoFetches} | ${ms.toFixed(1)} |`);
    console.log('');
    console.log('## Dedupe cache memory bound');
    const bounded = new MessageDeduplicator({ max: 2000, ttlMs: 60000 });
    const before = heapMB();
    for (let index = 0; index < 500000; index++) {
        bounded.markSeen({ id: `id-${index}`, remoteJid: `${index}@s.whatsapp.net` });
    }
    const after = heapMB();
    console.log(`500,000 markSeen calls against max=2000 cache: entries=${bounded.size} (capped), heap delta=${(Math.round((after - before) * 100) / 100)} MB`);
    if (typeof global.gc !== 'function') {
        console.log('note: run with node --expose-gc for GC-stable heap numbers');
    }
    console.log('');
    console.log('Heap at end:', heapMB(), 'MB');
};

run().catch(error => {
    console.error(error);
    process.exitCode = 1;
});