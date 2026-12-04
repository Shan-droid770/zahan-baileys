import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
    MessageDeduplicator,
    RequestCoalescer,
    PERFORMANCE_PROFILES,
    applyPerformanceProfileConfig,
    createPerformanceManager,
    isLogEnabled,
    lazyLog,
    memoizeAsync,
    normalizePerformanceProfile
} from '../src/Utils/performance.js';
import { applyGroupMetadataUpdates, createSharedGroupMetadataCache, isUsableGroupMetadata } from '../src/Utils/group-metadata-cache.js';
import { makeEventBuffer } from '../src/Utils/event-buffer.js';

const logger = { debug() { }, info() { }, warn() { }, error() { }, trace() { }, level: 'silent', child() { return logger; } };
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));

test('performance-profiles', () => {
    assert.deepEqual(Object.keys(PERFORMANCE_PROFILES).sort(), ['balanced', 'high-performance', 'low-memory', 'nano']);
    for (const name of Object.keys(PERFORMANCE_PROFILES)) {
        const profile = PERFORMANCE_PROFILES[name];
        assert.equal(profile.name, name);
        assert.ok(profile.dedupe.max > 0);
        assert.ok(profile.dedupe.ttlMs > 0);
        assert.ok(Number.isFinite(profile.dedupe.max) && Number.isFinite(profile.dedupe.ttlMs));
    }
});

test('performance-normalize', () => {
    assert.equal(normalizePerformanceProfile().name, 'balanced');
    assert.equal(normalizePerformanceProfile('nano').name, 'nano');
    assert.equal(normalizePerformanceProfile(' NANO-MODE ').name, 'nano');
    assert.equal(normalizePerformanceProfile('turbo').name, 'high-performance');
    assert.equal(normalizePerformanceProfile('does-not-exist').name, 'balanced');
    const disabled = normalizePerformanceProfile('balanced', { dedupe: false });
    assert.equal(disabled.dedupe.enabled, false);
    const tuned = normalizePerformanceProfile('nano', { dedupe: { ttlMs: 1234, max: 77 } });
    assert.equal(tuned.dedupe.ttlMs, 1234);
    assert.equal(tuned.dedupe.max, 77);
    assert.equal(tuned.dedupe.enabled, true);
    const noCache = normalizePerformanceProfile('high-performance', { groupMetadataCache: false });
    assert.equal(noCache.groupMetadataCache, null);
    const offCoalescing = normalizePerformanceProfile('balanced', { coalescing: false });
    assert.equal(offCoalescing.coalescing, false);
});

test('dedupe-basic', () => {
    const dedupe = new MessageDeduplicator({ max: 10, ttlMs: 60000 });
    const message = { key: { id: 'ABC', remoteJid: '9477@s.whatsapp.net', participant: '9478@s.whatsapp.net' }, messageTimestamp: 1700000000 };
    assert.equal(dedupe.isDuplicate({ ...message.key, timestamp: message.messageTimestamp, type: 'notify' }), false);
    assert.equal(dedupe.isDuplicate({ ...message.key, timestamp: message.messageTimestamp, type: 'notify' }), true);
    assert.equal(dedupe.isDuplicate({ ...message.key, timestamp: message.messageTimestamp, type: 'append' }), false);
    assert.equal(dedupe.isDuplicate({ ...message.key, timestamp: message.messageTimestamp + 1, type: 'notify' }), false);
    assert.equal(dedupe.isDuplicate({ ...message.key, participant: undefined, timestamp: message.messageTimestamp, type: 'notify' }), false);
    assert.equal(dedupe.stats().duplicates, 1);
    assert.equal(dedupe.size, 4);
});

test('dedupe-missing-identity-is-never-dropped', () => {
    const dedupe = new MessageDeduplicator({ max: 10, ttlMs: 60000 });
    assert.equal(MessageDeduplicator.keyOf({ id: '', remoteJid: 'x' }), undefined);
    assert.equal(MessageDeduplicator.keyOf({ remoteJid: 'x' }), undefined);
    assert.equal(dedupe.isDuplicate({ id: undefined, remoteJid: undefined }), false);
    assert.equal(dedupe.size, 0);
});

test('dedupe-expiry', async () => {
    const dedupe = new MessageDeduplicator({ max: 10, ttlMs: 40 });
    const key = { id: 'X', remoteJid: 'c@s.whatsapp.net', timestamp: 1, type: 'notify' };
    assert.equal(dedupe.isDuplicate(key), false);
    assert.equal(dedupe.isDuplicate(key), true);
    await sleep(60);
    assert.equal(dedupe.isSeen(key), false);
    assert.equal(dedupe.isDuplicate(key), false);
    assert.ok(dedupe.stats().expirations >= 1);
});

test('dedupe-bounded', () => {
    const dedupe = new MessageDeduplicator({ max: 3, ttlMs: 60000 });
    for (let index = 0; index < 10; index++) {
        dedupe.markSeen({ id: `id-${index}`, remoteJid: 'c@s.whatsapp.net' });
    }
    assert.equal(dedupe.size, 3);
    assert.equal(dedupe.isSeen({ id: 'id-0', remoteJid: 'c@s.whatsapp.net' }), false);
    assert.equal(dedupe.isSeen({ id: 'id-9', remoteJid: 'c@s.whatsapp.net' }), true);
    assert.ok(dedupe.stats().evictions >= 7);
    dedupe.forget({ id: 'id-9', remoteJid: 'c@s.whatsapp.net' });
    assert.equal(dedupe.isSeen({ id: 'id-9', remoteJid: 'c@s.whatsapp.net' }), false);
    assert.equal(dedupe.sweep(), 0);
    dedupe.clear();
    assert.equal(dedupe.size, 0);
});

test('coalescer-single-flight', async () => {
    const coalescer = new RequestCoalescer();
    let calls = 0;
    const factory = async () => {
        calls++;
        await sleep(20);
        return 'value';
    };
    const results = await Promise.all([
        coalescer.get('same', factory),
        coalescer.get('same', factory),
        coalescer.get('same', factory)
    ]);
    assert.deepEqual(results, ['value', 'value', 'value']);
    assert.equal(calls, 1);
    assert.equal(coalescer.inFlight, 0);
    const stats = coalescer.stats();
    assert.equal(stats.calls, 1);
    assert.equal(stats.coalesced, 2);
    assert.equal(stats.completed, 1);
    await coalescer.get('other', factory);
    assert.equal(calls, 2);
});

test('coalescer-error-propagation', async () => {
    const coalescer = new RequestCoalescer();
    const factory = async () => {
        await sleep(5);
        throw new Error('boom');
    };
    const results = await Promise.allSettled([
        coalescer.get('k', factory),
        coalescer.get('k', factory)
    ]);
    assert.ok(results.every(result => result.status === 'rejected'));
    assert.equal(coalescer.inFlight, 0);
    assert.equal(coalescer.stats().failed, 1);
});

test('memoize-async', async () => {
    let calls = 0;
    const memoized = memoizeAsync(async key => {
        calls++;
        await sleep(10);
        return `resolved:${key}`;
    }, { ttlMs: 60000, max: 100 });
    const [a, b] = await Promise.all([memoized('x'), memoized('x')]);
    assert.equal(a, 'resolved:x');
    assert.equal(b, 'resolved:x');
    assert.equal(calls, 1);
    assert.equal((await memoized('x')), 'resolved:x');
    assert.equal(calls, 1);
    const stats = memoized.stats();
    assert.equal(stats.hits, 1);
    assert.equal(stats.misses, 2);
    memoized.clear();
    await memoized('x');
    assert.equal(calls, 2);
});

test('memoize-async-expiry-and-bound', async () => {
    let calls = 0;
    const memoized = memoizeAsync(async key => {
        calls++;
        return calls;
    }, { ttlMs: 30, max: 2 });
    await memoized('a');
    await sleep(50);
    await memoized('a');
    assert.equal(calls, 2);
    for (let index = 0; index < 10; index++) {
        await memoized(`k${index}`);
    }
    assert.ok(memoized.stats().entries <= 2);
});

test('lazy-logging', () => {
    const entries = [];
    const noisy = { level: 'debug', debug: (...args) => entries.push(args), info() { } };
    assert.equal(isLogEnabled(noisy, 'debug'), true);
    assert.equal(isLogEnabled(noisy, 'trace'), false);
    assert.equal(isLogEnabled(undefined, 'info'), true);
    let built = 0;
    lazyLog(noisy, 'debug', () => {
        built++;
        return [{ big: true }, 'message'];
    });
    assert.equal(built, 1);
    assert.equal(entries.length, 1);
    lazyLog(noisy, 'trace', () => {
        built++;
        return ['never'];
    });
    assert.equal(built, 1);
    lazyLog(noisy, 'debug', () => {
        throw new Error('factory must not crash the logger');
    });
    assert.equal(built, 1);
});

test('manager-message-dedupe', () => {
    const manager = createPerformanceManager({ logger, profile: 'balanced' });
    const message = { key: { id: 'M1', remoteJid: 'chat@s.whatsapp.net' }, messageTimestamp: 42 };
    assert.equal(manager.isDuplicateMessage(message, 'notify'), false);
    assert.equal(manager.isDuplicateMessage(message, 'notify'), true);
    assert.equal(manager.isDuplicateMessage({ key: {}, messageTimestamp: 1 }, 'notify'), false);
    const stats = manager.stats();
    assert.equal(stats.profile, 'balanced');
    assert.equal(stats.dedupe.enabled, undefined);
    assert.ok(stats.dedupe.entries >= 1);
    manager.destroy();
});

test('manager-disabled-and-overrides', () => {
    const manager = createPerformanceManager({ logger, profile: 'nano', dedupe: false, memoryMonitorMs: 0 });
    assert.equal(manager.dedupe, null);
    assert.equal(manager.isDuplicateMessage({ key: { id: 'A', remoteJid: 'b' } }, 'notify'), false);
    const tuned = createPerformanceManager({ logger, profile: 'low-memory', dedupe: { ttlMs: 5000, max: 10 } });
    assert.deepEqual(tuned.dedupe.limits, { max: 10, ttlMs: 5000 });
    const monitored = createPerformanceManager({ logger, profile: 'balanced', memoryMonitorMs: 1000 });
    assert.ok(monitored.stats().memory);
    assert.ok(monitored.stats().memory.peakHeapUsed > 0);
    monitored.destroy();
    tuned.destroy();
    manager.destroy();
});

test('manager-coalescing-toggle', async () => {
    const on = createPerformanceManager({ logger, profile: 'balanced' });
    const off = createPerformanceManager({ logger, profile: 'balanced', coalescing: false });
    let calls = 0;
    const factory = async () => {
        calls++;
        const value = calls;
        await sleep(10);
        return value;
    };
    const [x, y] = await Promise.all([on.coalesce('k', factory), on.coalesce('k', factory)]);
    assert.equal(x, y);
    assert.equal(calls, 1);
    const [p, q] = await Promise.all([off.coalesce('k2', factory), off.coalesce('k2', factory)]);
    assert.equal(calls, 3);
    assert.notEqual(p, q);
    on.destroy();
    off.destroy();
});

test('profile-config-application', () => {
    const settings = normalizePerformanceProfile('nano');
    const config = applyPerformanceProfileConfig({ enableRecentMessageCache: true, linkPreviewImageThumbnailWidth: 192, maxEventListeners: 64 }, {}, settings);
    assert.equal(config.enableRecentMessageCache, false);
    assert.equal(config.linkPreviewImageThumbnailWidth, 0);
    assert.equal(config.maxEventListeners, 16);
    const respected = applyPerformanceProfileConfig(
        { enableRecentMessageCache: true, maxEventListeners: 64 },
        { enableRecentMessageCache: true },
        settings);
    assert.equal(respected.enableRecentMessageCache, true);
    const balanced = applyPerformanceProfileConfig({}, {}, normalizePerformanceProfile('balanced'));
    assert.equal(balanced.maxEventListeners, 64);
});

test('event-buffer-listener-isolation', async () => {
    const buffer = makeEventBuffer(logger, 64);
    const received = [];
    buffer.on('messages.upsert', () => {
        throw new Error('listener crashed');
    });
    buffer.on('messages.upsert', payload => {
        received.push(payload);
    });
    buffer.on('chats.upsert', payload => {
        received.push(payload);
    });
    buffer.emit('messages.upsert', { messages: [{ key: { id: '1', remoteJid: 'a' } }], type: 'notify' });
    buffer.emit('chats.upsert', [{ id: 'a' }]);
    await sleep(5);
    assert.equal(received.length, 2);
    const stats = buffer.stats();
    assert.equal(stats.listenerErrors, 1);
    buffer.destroy();
});

test('group-metadata-cache-update-helper', () => {
    const cache = createSharedGroupMetadataCache({ ttlMs: 1000, staleMs: 1000, maxEntries: 10 });
    const good = { id: 'g1@g.us', participants: [], addressingMode: 'pn' };
    assert.equal(isUsableGroupMetadata(good), true);
    assert.equal(applyGroupMetadataUpdates(cache, [good]), 1);
    assert.deepEqual(cache.peek('g1@g.us')?.metadata, good);
    assert.equal(applyGroupMetadataUpdates(cache, { id: 'g2@g.us', participants: null }), 1);
    assert.equal(cache.peek('g2@g.us'), undefined);
    assert.equal(applyGroupMetadataUpdates(cache, [{}, { id: '' }]), 0);
    assert.equal(applyGroupMetadataUpdates(null, [good]), 0);
});