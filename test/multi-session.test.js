import { test } from 'node:test';
import assert from 'node:assert/strict';
import { EventEmitter } from 'node:events';
import {
    createConcurrencyLimiter,
    makeMultiSessionManager,
    normalizeReconnectOptions,
    reconnectDelay
} from '../src/Utils/multi-session-manager.js';

const quietLogger = { debug() { }, info() { }, warn() { }, error() { }, trace() { }, child() { return this; } };
const tick = () => new Promise(resolve => setImmediate(resolve));

class FakeSocket {
    constructor(id, registry) {
        this.id = id;
        this.ev = new EventEmitter();
        this.user = { id: `${id}@s.whatsapp.net` };
        this.authState = { creds: { me: { id: this.user.id } } };
        this.ended = false;
        this.endError = undefined;
        this.recovered = [];
        registry.push(this);
    }

    emit(event, payload) {
        return this.ev.emit(event, payload);
    }

    async end(error) {
        this.ended = true;
        this.endError = error?.message;
    }

    async recoverSession(jid, request) {
        this.recovered.push({ jid, request });
        return { jid, recovered: true, refreshed: false };
    }

    async recoverSessions(jids) {
        return { results: jids.map(jid => ({ jid, recovered: true })) };
    }
}

const makeScheduler = () => {
    const tasks = [];
    return {
        tasks,
        setTimeout(work, ms) {
            const task = { work, ms, cleared: false };
            tasks.push(task);
            return task;
        },
        clearTimeout(task) {
            if (task) {
                task.cleared = true;
            }
        },
        async fire() {
            const pending = tasks.splice(0).filter(task => !task.cleared);
            for (const task of pending) {
                await task.work();
            }
            await tick();
            await new Promise(resolve => setTimeout(resolve, 20));
            await tick();
            return pending.length;
        }
    };
};

const makeFactory = () => {
    const sockets = [];
    let active = 0;
    let peak = 0;
    const factory = async (config) => {
        active++;
        peak = Math.max(peak, active);
        await new Promise(resolve => setTimeout(resolve, 5));
        active--;
        return new FakeSocket(config.sessionId, sockets);
    };
    return { factory, sockets, peak: () => peak };
};

const makeManager = (overrides = {}) => {
    const built = makeFactory();
    const scheduler = makeScheduler();
    const manager = makeMultiSessionManager({
        makeSocket: built.factory,
        scheduler,
        logger: quietLogger,
        random: () => 0.5,
        ...overrides
    });
    return { manager, scheduler, ...built };
};

test('concurrency limiter never runs more than the configured number of tasks', async () => {
    const limiter = createConcurrencyLimiter(2);
    let active = 0;
    let peak = 0;
    const work = async () => {
        active++;
        peak = Math.max(peak, active);
        await new Promise(resolve => setTimeout(resolve, 5));
        active--;
        return active;
    };
    await Promise.all(Array.from({ length: 6 }, () => limiter.schedule(work)));
    assert.equal(peak, 2);
    assert.equal(limiter.active, 0);
    assert.equal(limiter.limit, 2);
});

test('reconnect delay is exponential, capped and jitter-free when random is fixed', () => {
    const options = normalizeReconnectOptions({ maxAttempts: 5, baseDelayMs: 100, maxDelayMs: 800, jitter: 0 });
    assert.deepEqual([0, 1, 2, 3, 4].map(attempt => reconnectDelay(attempt, options, () => 0.5)), [100, 200, 400, 800, 800]);
    assert.equal(normalizeReconnectOptions(false).enabled, false);
    assert.ok(reconnectDelay(3, { enabled: true, maxAttempts: 5, baseDelayMs: 100, maxDelayMs: 800, jitter: 1 }, () => 1) <= 1600);
});

test('many sessions start with bounded concurrency and one socket per id', async () => {
    const { manager, sockets, peak } = makeManager({ concurrency: 2 });
    const ids = ['alpha', 'beta', 'gamma', 'delta'];
    const results = await Promise.all(ids.map(id => manager.add(id, { sessionId: id })));
    assert.equal(results.length, 4);
    assert.equal(sockets.length, 4);
    assert.equal(peak(), 2);
    assert.equal(await manager.start('alpha'), results[0]);
    assert.equal(manager.socket('alpha'), results[0]);
    assert.equal(manager.list().length, 4);
    assert.equal(manager.stats().started, 4);
    assert.equal(manager.stats().limiter.limit, 2);
    await manager.shutdown();
});

test('global listeners, credential saves and session recovery fan out correctly', async () => {
    const { manager, sockets } = makeManager({ concurrency: 3 });
    const seen = [];
    const unsubscribe = manager.on('messages.upsert', (id, payload) => seen.push({ id, text: payload.text }));
    let saves = 0;
    const config = (id) => ({ sessionId: id, saveCreds: async () => { saves++; } });
    await Promise.all(['one', 'two'].map(id => manager.add(id, config(id))));
    for (const sock of sockets) {
        sock.emit('messages.upsert', { text: `from-${sock.id}` });
        sock.emit('creds.update', { registrationId: 1 });
        sock.emit('session.recovery', { results: [{ jid: 'x' }] });
        sock.emit('connection.update', { connection: 'open' });
    }
    await tick();
    assert.equal(seen.length, 2);
    assert.deepEqual(seen.map(item => item.text).sort(), ['from-one', 'from-two']);
    assert.equal(saves, 2);
    assert.equal(manager.stats().credsSaves, 2);
    assert.equal(manager.stats().recoveries, 2);
    assert.equal(manager.stats().connected, 2);
    unsubscribe();
    sockets[0].emit('messages.upsert', { text: 'ignored' });
    assert.equal(seen.length, 2);
    const result = await manager.recover('one', '94711111111@s.whatsapp.net', { reason: 'manual' });
    assert.equal(result.recovered, true);
    assert.equal(sockets[0].recovered.length, 1);
    const all = await manager.recoverAll(['111@s.whatsapp.net', '222@s.whatsapp.net']);
    assert.equal(all.length, 2);
    assert.ok(all.every(item => item.results.length === 2));
    await manager.shutdown();
});

test('closed sessions reconnect with backoff, logged-out sessions do not', async () => {
    const { manager, scheduler, sockets } = makeManager({
        reconnect: { maxAttempts: 3, baseDelayMs: 100, maxDelayMs: 400, jitter: 0 }
    });
    await Promise.all(['live', 'gone'].map(id => manager.add(id, { sessionId: id })));
    sockets[0].emit('connection.update', { connection: 'close', lastDisconnect: { error: { output: { statusCode: 408 } } } });
    assert.equal(manager.get('live').state, 'reconnecting');
    assert.equal(scheduler.tasks.length, 1);
    assert.equal(scheduler.tasks[0].ms, 100);
    sockets[1].emit('connection.update', { connection: 'close', lastDisconnect: { error: { output: { statusCode: 401 } } } });
    assert.equal(manager.get('gone').state, 'loggedOut');
    assert.equal(scheduler.tasks.length, 1, 'only the recoverable session is scheduled');
    assert.equal(await scheduler.fire(), 1);
    assert.equal(sockets.length, 3);
    assert.equal(manager.stats().reconnects, 1);
    assert.equal(manager.stats().loggedOut, 1);
    await manager.shutdown();
});

test('stop detaches listeners, ends the socket and prevents stale reconnect events', async () => {
    const { manager, sockets } = makeManager({ reconnect: true });
    const sock = await manager.add('solo', { sessionId: 'solo' });
    assert.equal(await manager.stop('solo'), true);
    assert.equal(sock.ended, true);
    assert.equal(sock.ev.listenerCount('connection.update'), 0);
    assert.equal(manager.get('solo').state, 'stopped');
    sock.emit('connection.update', { connection: 'close', lastDisconnect: { error: { output: { statusCode: 408 } } } });
    assert.equal(manager.get('solo').state, 'stopped');
    const restarted = await manager.restart('solo');
    assert.notEqual(restarted, sock);
    assert.equal(manager.get('solo').attempts, 0);
    assert.equal(await manager.remove('solo'), true);
    assert.equal(manager.get('solo'), undefined);
    await manager.shutdown();
});

test('a second start while one is in flight returns the same socket', async () => {
    const { manager, sockets } = makeManager({ concurrency: 1 });
    const [a, b] = await Promise.all([
        manager.add('pair', { sessionId: 'pair' }),
        manager.start('pair').catch(() => undefined)
    ]);
    assert.ok(a);
    assert.equal(sockets.length, 1);
    assert.equal(b === undefined || b === a, true);
    await manager.shutdown();
});

test('group metadata is shared across sessions and invalidated by group events', async () => {
    const sockets = [];
    const configs = [];
    let rawCalls = 0;
    const metadata = jid => ({
        id: jid,
        participants: [{ id: '1@s.whatsapp.net' }],
        addressingMode: 'pn'
    });
    const factory = async (config) => {
        configs.push(config);
        const sock = new FakeSocket(config.sessionId, sockets);
        sock.groupMetadata = async (jid) => {
            rawCalls++;
            await new Promise(resolve => setTimeout(resolve, 5));
            return metadata(jid);
        };
        return sock;
    };
    const { manager } = makeManager({
        makeSocket: factory,
        groupMetadataCache: { ttlMs: 1000, staleMs: 1000 }
    });
    const [first, second] = await Promise.all(['one', 'two'].map(id => manager.add(id, { sessionId: id })));
    assert.equal(typeof configs[0].cachedGroupMetadata, 'function');
    assert.equal(typeof configs[1].cachedGroupMetadata, 'function');
    const jid = '120363@g.us';
    const [fromConfigA, fromConfigB, fromSocket] = await Promise.all([
        configs[0].cachedGroupMetadata(jid),
        configs[1].cachedGroupMetadata(jid),
        first.groupMetadata(jid)
    ]);
    assert.equal(rawCalls, 1);
    assert.deepEqual(fromConfigA.participants, fromConfigB.participants);
    assert.equal(fromSocket.addressingMode, 'pn');
    assert.equal(manager.stats().groupMetadataCache.loads, 1);
    first.emit('groups.update', [{ id: jid, subject: 'changed' }]);
    assert.equal(manager.stats().groupMetadataCache.entries, 0);
    await configs[0].cachedGroupMetadata(jid);
    assert.equal(rawCalls, 2);
    assert.equal(manager.stats().groupMetadataCache.loads, 2);
    assert.equal(manager.invalidateGroupMetadata(jid), true);
    assert.equal(manager.stats().groupMetadataCache.entries, 0);
    await manager.shutdown();
    assert.equal(manager.stats().groupMetadataCache.entries, 0);
    assert.equal(second.ev.listenerCount('groups.update'), 0);
});

test('shared group metadata cache can be disabled', async () => {
    const configs = [];
    const factory = async (config) => {
        configs.push(config);
        return new FakeSocket(config.sessionId, []);
    };
    const { manager } = makeManager({ makeSocket: factory, groupMetadataCache: false });
    await manager.add('solo', { sessionId: 'solo' });
    assert.equal(configs[0].cachedGroupMetadata, undefined);
    assert.equal(manager.stats().groupMetadataCache, null);
    assert.equal(manager.invalidateGroupMetadata('120363@g.us'), false);
    await manager.shutdown();
});

test('pause stops reconnects and resume restarts the session', async () => {
    const { manager, scheduler, sockets } = makeManager();
    await manager.add('paused-one', { sessionId: 'paused-one' });
    const first = sockets[0];
    assert.equal(manager.get('paused-one').paused, false);
    assert.equal(await manager.pause('paused-one'), true);
    assert.equal(await manager.pause('paused-one'), false);
    assert.equal(first.ended, true);
    assert.equal(manager.get('paused-one').state, 'paused');
    assert.equal(manager.get('paused-one').paused, true);
    first.emit('connection.update', { connection: 'close', lastDisconnect: { error: new Error('gone') } });
    await scheduler.fire();
    assert.equal(manager.get('paused-one').state, 'paused');
    assert.equal(sockets.length, 1);
    const resumed = await manager.resume('paused-one');
    assert.equal(resumed.user.id, 'paused-one@s.whatsapp.net');
    assert.equal(sockets.length, 2);
    assert.equal(manager.get('paused-one').state, 'connecting');
    assert.equal(manager.get('paused-one').paused, false);
    assert.equal(await manager.resume('paused-one'), false);
    await assert.rejects(() => manager.pause('missing'), /not registered/);
    await assert.rejects(() => manager.resume('missing'), /not registered/);
    await manager.shutdown();
});

test('pause and resume fire hooks', async () => {
    const events = [];
    const { manager } = makeManager({
        hooks: {
            onPause: id => events.push(['pause', id]),
            onResume: id => events.push(['resume', id])
        }
    });
    await manager.add('hooked', { sessionId: 'hooked' });
    await manager.pause('hooked');
    await manager.resume('hooked');
    assert.deepEqual(events, [['pause', 'hooked'], ['resume', 'hooked']]);
    await manager.shutdown();
});

test('health reports descriptor plus per-session resources', async () => {
    const { manager, sockets } = makeManager();
    await manager.add('healthy', { sessionId: 'healthy' });
    const sock = sockets[0];
    sock.getResourceUsage = async () => ({ heapUsedMB: 12.5 });
    sock.performance = { stats: () => ({ mode: 'balanced' }) };
    const report = await manager.health('healthy');
    assert.equal(report.id, 'healthy');
    assert.equal(report.paused, false);
    assert.equal(report.socket, undefined);
    assert.equal(report.resources.resources.heapUsedMB, 12.5);
    assert.deepEqual(report.resources.performance, { mode: 'balanced' });
    assert.equal(report.resources.plugins, null);
    await manager.pause('healthy');
    const pausedReport = await manager.health('healthy');
    assert.equal(pausedReport.resources, null);
    const all = await manager.healthAll();
    assert.equal(all.length, 1);
    await assert.rejects(() => manager.health('missing'), /not registered/);
    await manager.shutdown();
});

test('error counters roll up per session', async () => {
    const failed = makeMultiSessionManager({
        makeSocket: async () => {
            throw new Error('factory down');
        },
        logger: quietLogger
    });
    await assert.rejects(() => failed.add('broken', {}), /factory down/);
    assert.equal(failed.get('broken').errors, 1);
    assert.equal(failed.stats().failures, 1);
    await failed.shutdown();
});
