import { test } from 'node:test';
import assert from 'node:assert/strict';
import { EventEmitter } from 'node:events';
import { collectSocketDiagnostics, createMessageMiddlewareChain, createPluginManager } from '../src/Utils/plugins.js';

const makeSocket = () => {
    const ev = new EventEmitter();
    return {
        ev,
        user: { id: '94711111111@s.whatsapp.net' },
        performance: { stats: () => ({ mode: 'balanced' }) },
        evStats: () => ({ emitted: 5 }),
        groupMetadataCacheStats: () => ({ entries: 3 })
    };
};

test('plugin-registration-and-lifecycle', async () => {
    const manager = createPluginManager();
    const sock = makeSocket();
    const started = [];
    const stopped = [];
    manager.use({
        name: 'first',
        async start(s) {
            started.push(s);
        },
        stop() {
            stopped.push(true);
        }
    }, undefined, sock);
    manager.use('second', { start() { } }, sock);
    assert.equal(manager.size, 2);
    assert.deepEqual(manager.list().map(plugin => plugin.name), ['first', 'second']);
    assert.equal(manager.stats().plugins, 2);
    await manager.stopAll();
    assert.deepEqual(started, [sock]);
    assert.deepEqual(stopped, [true]);
    assert.equal(manager.size, 0);
});

test('plugin-validation', () => {
    const manager = createPluginManager();
    assert.throws(() => manager.use('bad'), /non-empty name|object/i);
    assert.throws(() => manager.use(''), /non-empty name/);
    assert.throws(() => manager.use('empty', {}), /at least one of start/);
    assert.throws(() => manager.use('bad-events', { start() { }, events: [42] }), /array of event names/);
    const sock = makeSocket();
    manager.use('dup', { start() { } }, sock);
    assert.throws(() => manager.use('dup', { start() { } }, sock), /already registered/);
});

test('plugin-event-dispatch-and-fault-isolation', async () => {
    const manager = createPluginManager();
    const sock = makeSocket();
    const seen = [];
    manager.use({
        name: 'listener',
        events: ['messages.upsert'],
        onEvent(event, payload) {
            seen.push([event, payload?.messages?.length ?? 0]);
            if (event === 'messages.upsert' && payload.throw) {
                throw new Error('boom');
            }
        }
    }, undefined, sock);
    manager.use({ name: 'late', events: ['messages.upsert'], onEvent() { seen.push(['late']); } }, undefined, sock);
    await Promise.resolve();
    sock.ev.emit('messages.upsert', { messages: [{ key: { id: '1' } }] });
    await new Promise(resolve => setImmediate(resolve));
    await manager.remove('late');
    sock.ev.emit('messages.upsert', { messages: [] });
    await new Promise(resolve => setImmediate(resolve));
    assert.deepEqual(seen, [['messages.upsert', 1], ['late'], ['messages.upsert', 0]]);
    sock.ev.emit('messages.upsert', { messages: [], throw: true });
    await new Promise(resolve => setImmediate(resolve));
    const listing = manager.list().find(plugin => plugin.name === 'listener');
    assert.equal(listing.errors.onEvent, 1);
    assert.equal(manager.stats().errors, 1);
});

test('plugin-async-event-rejection-is-isolated', async () => {
    const manager = createPluginManager();
    const sock = makeSocket();
    manager.use({
        name: 'async',
        events: ['connection.update'],
        async onEvent() {
            throw new Error('later boom');
        }
    }, undefined, sock);
    await Promise.resolve();
    sock.ev.emit('connection.update', { connection: 'open' });
    await new Promise(resolve => setTimeout(resolve, 10));
    const listing = manager.list().find(plugin => plugin.name === 'async');
    assert.equal(listing.errors.onEvent, 1);
});

test('plugin error-report throttle is cleared when a plugin is removed', async () => {
    const reported = [];
    const logger = { error(entry) { reported.push(entry); } };
    const manager = createPluginManager({ logger });
    const sock = makeSocket();
    const throwing = {
        name: 'churny',
        events: ['messages.upsert'],
        onEvent() { throw new Error('again'); }
    };
    manager.use(throwing, undefined, sock);
    await Promise.resolve();
    for (let index = 0; index < 15; index++) {
        sock.ev.emit('messages.upsert', {});
    }
    await new Promise(resolve => setImmediate(resolve));
    assert.equal(reported.length, 10);
    await manager.remove('churny');
    manager.use(throwing, undefined, sock);
    await Promise.resolve();
    for (let index = 0; index < 15; index++) {
        sock.ev.emit('messages.upsert', {});
    }
    await new Promise(resolve => setImmediate(resolve));
    assert.equal(reported.length, 20);
});

test('middleware-chain-transforms-and-isolates-failures', async () => {
    const chain = createMessageMiddlewareChain();
    assert.equal(chain.has(), false);
    const dispose = chain.use(async (content) => ({ ...content, edited: true }));
    assert.equal(chain.size(), 1);
    chain.use(async (content, jid) => {
        if (jid === 'blocked') {
            return false;
        }
        return undefined;
    });
    const result = await chain.apply('user', { text: 'hi' }, { attempt: 1 });
    assert.deepEqual(result, { text: 'hi', edited: true });
    const kept = await chain.apply('blocked', { text: 'hi' });
    assert.deepEqual(kept, { text: 'hi', edited: true });
    chain.use(async () => {
        throw new Error('middleware failure');
    });
    const afterFailure = await chain.apply('user', { text: 'safe' });
    assert.deepEqual(afterFailure, { text: 'safe', edited: true });
    assert.throws(() => chain.use('not-a-function'), /must be a function/);
    dispose();
    assert.equal(chain.size(), 2);
});

test('socket-diagnostics-collects-all-sections', async () => {
    const sock = makeSocket();
    sock.ev.stats = () => ({ emitted: 12 });
    sock.sessionAutoBackup = { stats: () => ({ backups: 2 }) };
    sock.plugins = { stats: () => ({ plugins: 1 }) };
    const report = await collectSocketDiagnostics(sock);
    assert.equal(report.user, '94711111111@s.whatsapp.net');
    assert.deepEqual(report.performance, { mode: 'balanced' });
    assert.deepEqual(report.plugins, { plugins: 1 });
    assert.deepEqual(report.sessionAutoBackup, { backups: 2 });
    assert.ok(report.timestamp);
    assert.deepEqual(report.groupMetadataCache, { entries: 3 });
    const broken = {
        ev: new EventEmitter(),
        performance: {
            stats() {
                throw new Error('no');
            }
        }
    };
    const safeReport = await collectSocketDiagnostics(broken);
    assert.equal(safeReport.performance, null);
    assert.equal(safeReport.user, null);
});