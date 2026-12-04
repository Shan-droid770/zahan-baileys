/* Zahan Baileys maintained distribution. Upstream notices and license are preserved in LICENSE and NOTICE.md. */
import { EventEmitter } from 'events';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { MessageDeduplicator, RequestCoalescer, createPerformanceManager, memoizeAsync } from '../src/Utils/performance.js';
import { makeEventBuffer } from '../src/Utils/event-buffer.js';
import { createPluginManager, createMessageMiddlewareChain } from '../src/Utils/plugins.js';
import { createSessionAutoBackup } from '../src/Utils/session-auto-backup.js';
import { createSharedGroupMetadataCache } from '../src/Utils/group-metadata-cache.js';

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
    console.log('## Plugin event dispatch with fault isolation');
    console.log('| scenario | events | total ms | us/event |');
    console.log('|---|---|---|---|');
    const pluginEv = new EventEmitter();
    const pluginManager = createPluginManager({ logger: quietLogger });
    const pluginSocket = { ev: pluginEv, user: { id: 'bench@s.whatsapp.net' } };
    pluginManager.use({
        name: 'fast',
        events: ['messages.upsert'],
        onEvent(event, payload) {
            return payload?.count;
        }
    }, undefined, pluginSocket);
    pluginManager.use({
        name: 'thrower',
        events: ['messages.upsert'],
        onEvent() {
            throw new Error('bench boom');
        }
    }, undefined, pluginSocket);
    const pluginEvents = 100000;
    let pluginStart = process.hrtime.bigint();
    for (let index = 0; index < pluginEvents; index++) {
        pluginEv.emit('messages.upsert', { count: index });
    }
    await new Promise(resolve => setImmediate(resolve));
    let pluginMs = Number(process.hrtime.bigint() - pluginStart) / 1e6;
    console.log(`| 2 plugins (one always throws) | ${pluginEvents} | ${pluginMs.toFixed(1)} | ${(pluginMs * 1000 / pluginEvents).toFixed(2)} |`);
    console.log(`errors contained: ${JSON.stringify(pluginManager.stats())}`);
    await pluginManager.stopAll();
    console.log('');
    console.log('## Message middleware chain');
    console.log('| middlewares | iterations | total ms | us/apply |');
    console.log('|---|---|---|---|');
    for (const middlewareCount of [0, 3, 10]) {
        const chain = createMessageMiddlewareChain({ logger: quietLogger });
        for (let index = 0; index < middlewareCount; index++) {
            chain.use(async content => ({ ...content, n: (content.n ?? 0) + 1 }));
        }
        const middlewareIterations = 200000;
        let chainStart = process.hrtime.bigint();
        for (let index = 0; index < middlewareIterations; index++) {
            await chain.apply(`${index % 100}@s.whatsapp.net`, { text: 'x' });
        }
        let chainMs = Number(process.hrtime.bigint() - chainStart) / 1e6;
        console.log(`| ${middlewareCount} | ${middlewareIterations} | ${chainMs.toFixed(1)} | ${(chainMs * 1000 / middlewareIterations).toFixed(2)} |`);
    }
    console.log('');
    console.log('## Group metadata cache (bounded, TTL + coalesced loads)');
    console.log('| scenario | operations | hits | misses | total ms | us/op |');
    console.log('|---|---|---|---|---|---|');
    const cache = createSharedGroupMetadataCache({ ttlMs: 60000, staleMs: 30000, maxEntries: 500 });
    let cacheLoads = 0;
    const metadata = {
        subject: 'Group',
        subjectOwner: '1@s.whatsapp.net',
        subjectTime: Math.floor(Date.now() / 1000),
        addressingMode: 'pn',
        participants: [{ id: '1@s.whatsapp.net', admin: null }]
    };
    const fetcher = async () => {
        cacheLoads++;
        return metadata;
    };
    const cacheOperations = 100000;
    let cacheStart = process.hrtime.bigint();
    for (let index = 0; index < cacheOperations; index++) {
        await cache.get(`${index % 400}@g.us`, fetcher);
    }
    let cacheMs = Number(process.hrtime.bigint() - cacheStart) / 1e6;
    const cacheStats = cache.stats();
    console.log(`| 100,000 gets over 400 groups | ${cacheOperations} | ${cacheStats.hits} | ${cacheStats.misses} | ${cacheMs.toFixed(1)} | ${(cacheMs * 1000 / cacheOperations).toFixed(2)} |`);
    console.log(`loads executed: ${cacheLoads} (one per group), entries=${cacheStats.entries}`);
    console.log('');
    console.log('## Session auto backup (sealed vault round trip)');
    {
        const backupDir = mkdtempSync(join(tmpdir(), 'zahan-bench-backup-'));
        try {
            const creds = {
                me: { id: '94770000000:3@s.whatsapp.net' },
                registrationId: 1,
                noiseKey: { public: Buffer.from('pk'), private: Buffer.from('sk') },
                nextPreKeyId: 21
            };
            const store = new Map();
            for (let index = 1; index <= 20; index++) {
                store.set(`pre-key:${index}`, { public: Buffer.from(`p${index}`), private: Buffer.from(`s${index}`) });
            }
            store.set('session:1', { session: Buffer.from('record') });
            const authState = {
                creds,
                keys: {
                    get: async (type, ids) => Object.fromEntries(ids.filter(id => store.has(`${type}:${id}`)).map(id => [id, store.get(`${type}:${id}`)])),
                    set: async () => undefined,
                    list: async type => [...store.keys()].filter(key => key.startsWith(`${type}:`)).map(key => key.slice(type.length + 1))
                },
                saveCreds: async () => undefined
            };
            const benchClock = { value: Date.now() };
            const backup = createSessionAutoBackup({
                authState,
                dir: backupDir,
                secret: 'benchmark-backup-secret',
                keep: 50,
                minIntervalMs: 1,
                now: () => benchClock.value
            });
            const backups = 20;
            const backupStart = process.hrtime.bigint();
            for (let index = 0; index < backups; index++) {
                benchClock.value += 10000;
                await backup.backupNow('bench');
            }
            const backupMs = Number(process.hrtime.bigint() - backupStart) / 1e6;
            console.log(`| ${backups} sealed backups (scrypt + AES-256-GCM + disk) | ${backups} | total ${backupMs.toFixed(1)} ms | ${(backupMs / backups).toFixed(1)} ms/backup |`);
            const backupStats = backup.stats();
            console.log(`files on disk: ${backupStats.backups}, rotations: ${backupStats.rotations}, last fingerprint ${backupStats.lastFingerprint?.slice(0, 16)}`);
            const readBackupPayload = await backup.readBackup(backupStats.lastFile);
            console.log(`read-back verified: format=${readBackupPayload.format}, pre-keys=${Object.keys(readBackupPayload.keys['pre-key'] ?? {}).length}`);
        }
        finally {
            rmSync(backupDir, { recursive: true, force: true });
        }
    }
    console.log('');
    console.log('Heap at end:', heapMB(), 'MB');
};

run().catch(error => {
    console.error(error);
    process.exitCode = 1;
});