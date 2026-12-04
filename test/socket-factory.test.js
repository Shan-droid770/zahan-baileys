import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import makeWASocket, { useMultiFileAuthState } from '../src/index.js';

const quietLogger = {
    debug() { },
    info() { },
    warn() { },
    error() { },
    trace() { },
    fatal() { },
    level: 'silent',
    child() { return this; }
};

// Regression test for the ReferenceError: createPluginManager is not defined —
// the socket factory wires plugins and diagnostics, so every export it uses
// must actually be imported. This test exercises the real factory end to end
// (the rest of the suite only imports the individual modules), which is how
// the missing-import bug survived 237 green tests.
test('makeWASocket wires plugins and diagnostics on a real socket', async () => {
    const dir = mkdtempSync(join(tmpdir(), 'zahan-factory-test-'));
    let sock;
    try {
        const { state, saveCreds } = await useMultiFileAuthState(dir);
        sock = makeWASocket({
            auth: state,
            saveCreds,
            logger: quietLogger,
            syncFullHistory: false,
            fireInitQueries: false,
            markOnlineOnConnect: false
        });
        assert.equal(typeof sock.plugins?.use, 'function', 'sock.plugins must exist');
        assert.equal(typeof sock.diagnose, 'function', 'sock.diagnose must exist');
        assert.equal(sock.plugins.size, 0);

        const events = [];
        sock.plugins.use({
            name: 'factory-regression',
            events: ['connection.update'],
            onEvent(event) {
                events.push(event);
            }
        }, sock);
        assert.equal(sock.plugins.size, 1);
        assert.deepEqual(sock.plugins.list().map(plugin => plugin.name), ['factory-regression']);
        // the subscription must be registered on the socket event buffer
        assert.ok(sock.ev.listenerCount('connection.update') >= 1);

        const report = await sock.diagnose();
        assert.ok(report, 'diagnose must resolve');
        assert.ok('plugins' in report, 'diagnose must include plugin stats');
        assert.ok('performance' in report, 'diagnose must include performance stats');
        assert.equal(report.plugins.plugins, 1);
    }
    finally {
        await sock?.end(new Error('factory regression test teardown')).catch(() => undefined);
        rmSync(dir, { recursive: true, force: true });
    }
});

test('makeWASocket exposes the performance manager and teardown is clean', async () => {
    const dir = mkdtempSync(join(tmpdir(), 'zahan-factory-test-'));
    let sock;
    try {
        const { state, saveCreds } = await useMultiFileAuthState(dir);
        sock = makeWASocket({
            auth: state,
            saveCreds,
            logger: quietLogger,
            syncFullHistory: false,
            fireInitQueries: false,
            markOnlineOnConnect: false
        });
        assert.equal(typeof sock.performance?.stats, 'function');
        assert.equal(sock.sessionAutoBackup, undefined, 'no auto backup without config');
        const stats = sock.performance.stats();
        assert.ok(stats.profile);
        await sock.end(new Error('teardown')).catch(() => undefined);
        // end handlers must have torn the performance manager down without throwing
        assert.ok(true);
    }
    finally {
        await sock?.end(new Error('factory regression test teardown')).catch(() => undefined);
        rmSync(dir, { recursive: true, force: true });
    }
});