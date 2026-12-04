import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, readdirSync, rmSync, utimesSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { applySessionPayload } from '../src/Utils/session-backup.js';
import { createSessionAutoBackup, SESSION_AUTO_BACKUP_FORMAT } from '../src/Utils/session-auto-backup.js';

const makeState = () => {
    const creds = {
        me: { id: '94770000000:3@s.whatsapp.net', name: 'Zahan' },
        registrationId: 4242,
        noiseKey: { public: Buffer.from('noise-public'), private: Buffer.from('noise-private') },
        nextPreKeyId: 3
    };
    const store = new Map();
    const bucket = type => {
        if (!store.has(type)) {
            store.set(type, new Map());
        }
        return store.get(type);
    };
    bucket('pre-key').set('1', { public: Buffer.from('pk1'), private: Buffer.from('sk1') });
    bucket('session').set('94711111111@s.whatsapp.net', { session: Buffer.from('session-record') });
    const keys = {
        get: async (type, ids) => {
            const data = {};
            for (const id of ids) {
                const value = store.get(type)?.get(id);
                if (value !== undefined) {
                    data[id] = value;
                }
            }
            return data;
        },
        set: async data => {
            for (const type of Object.keys(data)) {
                for (const id of Object.keys(data[type])) {
                    bucket(type).set(id, data[type][id]);
                }
            }
        },
        list: async type => [...(store.get(type)?.keys() ?? [])]
    };
    return { state: { creds, keys, saveCreds: async () => undefined }, store };
};

const makeClock = () => {
    let time = 1700000000000;
    return {
        now: () => time,
        advance: ms => { time += ms; }
    };
};

const makeTempDir = () => mkdtempSync(join(tmpdir(), 'zahan-autobackup-'));

test('auto-backup-rejects-unencrypted-without-optin', () => {
    const { state } = makeState();
    const dir = makeTempDir();
    try {
        assert.throws(() => createSessionAutoBackup({ authState: state, dir }), /allowPlain/);
        assert.throws(() => createSessionAutoBackup({ authState: state }), /backup directory/);
        assert.throws(() => createSessionAutoBackup({ dir }), /auth state/);
    }
    finally {
        rmSync(dir, { recursive: true, force: true });
    }
});

test('auto-backup-sealed-roundtrip-and-integrity', async () => {
    const { state } = makeState();
    const dir = makeTempDir();
    const clock = makeClock();
    try {
        const backup = createSessionAutoBackup({
            authState: state,
            dir,
            secret: 'auto-backup-test-secret-value',
            logger: { debug() { }, error() { } },
            now: clock.now
        });
        const result = await backup.backupNow();
        assert.equal(result.sealed, true);
        assert.ok(result.fingerprint);
        assert.ok(result.file.startsWith('zaback-'));
        const listing = await backup.list();
        assert.equal(listing.length, 1);
        assert.equal(listing[0].valid, true);
        assert.equal(listing[0].sealed, true);
        const payload = await backup.readBackup(result.file);
        assert.equal(payload.format, 'zahan-session');
        assert.equal(payload.creds.me.id, '94770000000:3@s.whatsapp.net');
        assert.ok(payload.keys['pre-key']['1']);
        const filePath = join(dir, result.file);
        const raw = JSON.parse(readFileSync(filePath, 'utf8'));
        const envelope = raw.payload.slice(-8);
        raw.payload = raw.payload.slice(0, -8) + (envelope === 'AAAAAAAA' ? 'BBBBBBBB' : 'AAAAAAAA');
        writeFileSync(filePath, JSON.stringify(raw));
        await assert.rejects(() => backup.readBackup(result.file), /integrity check failed/);
        const listingAfter = await backup.list();
        assert.equal(listingAfter[0].valid, false);
        const stats = backup.stats();
        assert.equal(stats.backups, 1);
        assert.equal(stats.sealed, true);
        assert.equal(stats.lastFingerprint, result.fingerprint);
    }
    finally {
        rmSync(dir, { recursive: true, force: true });
    }
});

test('auto-backup-plain-mode', async () => {
    const { state } = makeState();
    const dir = makeTempDir();
    try {
        const backup = createSessionAutoBackup({ authState: state, dir, allowPlain: true, now: makeClock().now });
        const result = await backup.backupNow();
        assert.equal(result.sealed, false);
        const payload = await backup.readBackup(result.file);
        assert.equal(payload.format, 'zahan-session');
        assert.ok(Buffer.isBuffer(payload.keys['pre-key']['1'].public));
        const listing = await backup.list();
        assert.equal(listing[0].valid, true);
    }
    finally {
        rmSync(dir, { recursive: true, force: true });
    }
});

test('auto-backup-restore-into-fresh-state', async () => {
    const source = makeState();
    const dir = makeTempDir();
    try {
        const backup = createSessionAutoBackup({
            authState: source.state,
            dir,
            secret: 'restore-roundtrip-secret-value',
            now: makeClock().now
        });
        const result = await backup.backupNow();
        const payload = await backup.readBackup(result.file);
        const fresh = makeState();
        fresh.store.get('pre-key').clear();
        fresh.store.get('session').clear();
        const applied = await applySessionPayload(fresh.state, payload);
        assert.equal(applied.creds, true);
        assert.ok(applied.keyCount >= 2);
        assert.equal(fresh.state.creds.me.id, '94770000000:3@s.whatsapp.net');
        assert.ok(fresh.store.get('pre-key').get('1'));
        assert.ok(fresh.store.get('session').get('94711111111@s.whatsapp.net'));
    }
    finally {
        rmSync(dir, { recursive: true, force: true });
    }
});

test('auto-backup-rotation-keeps-newest', async () => {
    const { state } = makeState();
    const dir = makeTempDir();
    const clock = makeClock();
    try {
        const backup = createSessionAutoBackup({
            authState: state,
            dir,
            allowPlain: true,
            keep: 2,
            minIntervalMs: 1,
            now: clock.now
        });
        for (let index = 0; index < 5; index++) {
            clock.advance(10000);
            await backup.backupNow('interval');
        }
        const files = readdirSync(dir).filter(name => name.endsWith('.json'));
        assert.equal(files.length, 2);
        const stats = backup.stats();
        assert.equal(stats.backups, 5);
        assert.equal(stats.rotations, 3);
    }
    finally {
        rmSync(dir, { recursive: true, force: true });
    }
});

test('auto-backup-min-interval-and-coalescing', async () => {
    const { state } = makeState();
    const dir = makeTempDir();
    const clock = makeClock();
    try {
        const backup = createSessionAutoBackup({
            authState: state,
            dir,
            allowPlain: true,
            minIntervalMs: 60000,
            now: clock.now
        });
        await backup.backupNow('manual');
        const skipped = await backup.backupNow('interval');
        assert.equal(skipped.skipped, 'min-interval');
        clock.advance(61000);
        const [first, second] = await Promise.all([backup.backupNow('interval'), backup.backupNow('interval')]);
        assert.equal(first.file, second.file);
        const files = readdirSync(dir).filter(name => name.endsWith('.json'));
        assert.equal(files.length, 2);
        assert.equal(backup.stats().skipped, 1);
    }
    finally {
        rmSync(dir, { recursive: true, force: true });
    }
});

test('auto-backup-start-stop-lifecycle', async () => {
    const { state } = makeState();
    const dir = makeTempDir();
    try {
        const intervals = [];
        const scheduler = {
            setInterval(work, ms) {
                const timer = { work, ms, unref() { this.unrefed = true; } };
                intervals.push(timer);
                return timer;
            },
            clearInterval(handle) {
                handle.cleared = true;
            }
        };
        const backup = createSessionAutoBackup({
            authState: state,
            dir,
            allowPlain: true,
            intervalMs: 1000,
            scheduler,
            now: makeClock().now
        });
        assert.equal(backup.started, false);
        assert.equal(backup.start(), true);
        assert.equal(backup.started, true);
        assert.equal(intervals.length, 1);
        assert.equal(intervals[0].ms, 1000);
        assert.equal(intervals[0].unrefed, true);
        assert.equal(backup.start(), false);
        backup.stop();
        assert.equal(backup.started, false);
        assert.equal(intervals[0].cleared, true);
        assert.equal(backup.stats().backups, 0);
    }
    finally {
        rmSync(dir, { recursive: true, force: true });
    }
});

test('auto-backup-envelope-format', async () => {
    const { state } = makeState();
    const dir = makeTempDir();
    try {
        const backup = createSessionAutoBackup({ authState: state, dir, allowPlain: true, now: makeClock().now });
        const result = await backup.backupNow();
        const raw = JSON.parse(readFileSync(join(dir, result.file), 'utf8'));
        assert.equal(raw.format, SESSION_AUTO_BACKUP_FORMAT);
        assert.equal(raw.version, 1);
        assert.equal(raw.sealed, false);
        assert.ok(raw.createdAt);
        assert.ok(raw.fingerprint);
        writeFileSync(join(dir, 'not-a-backup.json'), '{"format":"other"}');
        const listing = await backup.list();
        assert.equal(listing.length, 1);
        writeFileSync(join(dir, 'zaback-corrupt.json'), '{not json');
        const listing2 = await backup.list();
        assert.equal(listing2.length, 2);
        assert.equal(listing2.find(entry => entry.name === 'zaback-corrupt.json').corrupted, true);
    }
    finally {
        rmSync(dir, { recursive: true, force: true });
    }
});
test('auto-backup-rejects-missing-fingerprint', async () => {
    const { state } = makeState();
    const dir = makeTempDir();
    try {
        const backup = createSessionAutoBackup({ authState: state, dir, allowPlain: true, now: makeClock().now });
        const result = await backup.backupNow();
        const filePath = join(dir, result.file);
        const raw = JSON.parse(readFileSync(filePath, 'utf8'));
        delete raw.fingerprint;
        writeFileSync(filePath, JSON.stringify(raw));
        await assert.rejects(() => backup.readBackup(result.file), /integrity check failed/);
        const listing = await backup.list();
        assert.equal(listing[0].valid, false);
    }
    finally {
        rmSync(dir, { recursive: true, force: true });
    }
});

test('auto-backup-rotation-sweeps-stale-temp-files', async () => {
    const { state } = makeState();
    const dir = makeTempDir();
    try {
        const orphan = join(dir, 'zaback-1500000000000-deadbeef.json.4242.tmp');
        writeFileSync(orphan, 'partial');
        const old = (Date.now() / 1000) - 24 * 60 * 60;
        utimesSync(orphan, old, old);
        const fresh = join(dir, 'zaback-1500000000001-cafebabe.json.4242.tmp');
        writeFileSync(fresh, 'partial');
        const backup = createSessionAutoBackup({ authState: state, dir, allowPlain: true });
        await backup.backupNow();
        const stats = backup.stats();
        assert.equal(stats.tmpSwept, 1);
        assert.equal(readdirSync(dir).includes('zaback-1500000000000-deadbeef.json.4242.tmp'), false);
        assert.equal(readdirSync(dir).includes('zaback-1500000000001-cafebabe.json.4242.tmp'), true);
    }
    finally {
        rmSync(dir, { recursive: true, force: true });
    }
});
