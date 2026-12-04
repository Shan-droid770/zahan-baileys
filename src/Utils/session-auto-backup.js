/* Zahan Baileys maintained distribution. Upstream notices and license are preserved in LICENSE and NOTICE.md. */
import { createHash, randomBytes } from 'crypto';
import { mkdir, readdir, readFile, rename, stat, unlink, writeFile } from 'fs/promises';
import { join, sep } from 'path';
import { createAuthVault } from './auth-vault.js';
import { BufferJSON } from './generics.js';
import { exportSession, importSession, serializeSession } from './session-backup.js';

export const SESSION_AUTO_BACKUP_FORMAT = 'zahan-session-auto';
export const SESSION_AUTO_BACKUP_VERSION = 1;
// crashed writers leave partial `.tmp` files behind; rotation sweeps them once they are clearly stale
const STALE_TMP_MAX_AGE_MS = 6 * 60 * 60 * 1000;

export const SESSION_AUTO_BACKUP_DEFAULTS = Object.freeze({
    intervalMs: 6 * 60 * 60 * 1000,
    keep: 5,
    minIntervalMs: 5 * 60 * 1000,
    prefix: 'zaback',
    allowPlain: false
});

const defaultScheduler = {
    setInterval: (work, ms) => setInterval(work, ms),
    clearInterval: (handle) => clearInterval(handle)
};

const positive = (value, fallback) => {
    const parsed = Number(value);
    return Number.isFinite(parsed) && parsed > 0 ? Math.round(parsed) : fallback;
};

const sha256 = (text) => createHash('sha256').update(text).digest('hex');

export const createSessionAutoBackup = (options = {}) => {
    const {
        authState,
        dir,
        logger,
        vault: providedVault,
        secret,
        passphrase,
        now = Date.now,
        random = randomBytes,
        scheduler = defaultScheduler
    } = options;
    if (!authState || typeof authState.keys?.get !== 'function') {
        throw new TypeError('createSessionAutoBackup needs an auth state with creds and keys');
    }
    if (typeof dir !== 'string' || !dir.trim()) {
        throw new TypeError('createSessionAutoBackup needs a backup directory');
    }
    if (!providedVault && !secret && !passphrase && options.allowPlain !== true) {
        throw new TypeError('session auto backup needs a `vault`, a `secret`/`passphrase`, or an explicit `allowPlain: true` — plain backups store session credentials unencrypted on disk');
    }
    const intervalMs = positive(options.intervalMs, SESSION_AUTO_BACKUP_DEFAULTS.intervalMs);
    const keep = positive(options.keep, SESSION_AUTO_BACKUP_DEFAULTS.keep);
    const minIntervalMs = positive(options.minIntervalMs, SESSION_AUTO_BACKUP_DEFAULTS.minIntervalMs);
    const prefix = typeof options.prefix === 'string' && options.prefix.trim() ? options.prefix.trim() : SESSION_AUTO_BACKUP_DEFAULTS.prefix;
    const allowPlain = options.allowPlain === true;
    const stats = {
        backups: 0,
        failures: 0,
        rotations: 0,
        tmpSwept: 0,
        skipped: 0,
        lastAt: undefined,
        lastFile: undefined,
        lastFingerprint: undefined,
        lastError: undefined,
        intervalMs,
        keep,
        sealed: undefined
    };
    let vaultPromise;
    let timer;
    let running;
    let lastBackupAt = 0;
    let started = false;

    const resolveVault = async () => {
        if (providedVault) {
            return providedVault;
        }
        if (secret || passphrase) {
            if (!vaultPromise) {
                vaultPromise = createAuthVault({ secret: secret ?? passphrase });
            }
            return vaultPromise;
        }
        if (!allowPlain) {
            throw new TypeError('session auto backup needs a `vault`, a `secret`/`passphrase`, or an explicit `allowPlain: true` — plain backups store session credentials unencrypted on disk');
        }
        return null;
    };

    const backupFiles = async () => {
        const names = await readdir(dir);
        const files = [];
        for (const name of names) {
            if (!name.startsWith(`${prefix}-`) || !name.endsWith('.json')) {
                continue;
            }
            try {
                const info = await stat(join(dir, name));
                files.push({ name, path: join(dir, name), mtimeMs: info.mtimeMs, size: info.size });
            }
            catch {
            }
        }
        files.sort((a, b) => a.mtimeMs - b.mtimeMs || a.name.localeCompare(b.name));
        return files;
    };

    const rotate = async () => {
        const files = await backupFiles();
        let removed = 0;
        for (const file of files.slice(0, Math.max(0, files.length - keep))) {
            await unlink(file.path).catch(() => undefined);
            removed++;
        }
        if (removed) {
            stats.rotations += removed;
            logger?.debug?.({ removed, keep }, 'session auto backup rotation removed old backups');
        }
        const swept = await sweepStaleTmpFiles();
        if (swept) {
            stats.tmpSwept += swept;
            logger?.debug?.({ swept }, 'session auto backup rotation swept stale temp files');
        }
        return removed;
    };

    const sweepStaleTmpFiles = async () => {
        let names;
        try {
            names = await readdir(dir);
        }
        catch {
            return 0;
        }
        let removed = 0;
        const cutoff = now() - STALE_TMP_MAX_AGE_MS;
        for (const name of names) {
            if (!name.startsWith(`${prefix}-`) || !name.endsWith('.tmp')) {
                continue;
            }
            try {
                const info = await stat(join(dir, name));
                if (info.mtimeMs <= cutoff) {
                    await unlink(join(dir, name));
                    removed++;
                }
            }
            catch {
            }
        }
        return removed;
    };

    const writeEnvelope = async (envelope) => {
        const text = JSON.stringify(envelope, BufferJSON.replacer);
        const stamp = now();
        const fileName = `${prefix}-${stamp}-${random(4).toString('hex')}.json`;
        const target = join(dir, fileName);
        const temporary = `${target}.${process.pid}.tmp`;
        await mkdir(dir, { recursive: true, mode: 0o700 });
        try {
            await writeFile(temporary, text, { mode: 0o600 });
            await rename(temporary, target);
        }
        catch (error) {
            await unlink(temporary).catch(() => undefined);
            throw error;
        }
        return { name: fileName, path: target, bytes: Buffer.byteLength(text) };
    };

    const backupNow = async (reason = 'manual') => {
        if (running) {
            return running;
        }
        if (reason !== 'manual' && lastBackupAt && now() - lastBackupAt < minIntervalMs) {
            stats.skipped++;
            return { skipped: 'min-interval', lastAt: stats.lastAt };
        }
        running = (async () => {
            try {
                const vault = await resolveVault();
                stats.sealed = !!vault;
                const payload = vault
                    ? await exportSession(authState, { vault })
                    : JSON.stringify(await serializeSession(authState), BufferJSON.replacer);
                const fingerprint = sha256(payload);
                const envelope = {
                    format: SESSION_AUTO_BACKUP_FORMAT,
                    version: SESSION_AUTO_BACKUP_VERSION,
                    sealed: !!vault,
                    createdAt: new Date(now()).toISOString(),
                    fingerprint,
                    payload
                };
                const file = await writeEnvelope(envelope);
                const rotated = await rotate();
                stats.backups++;
                stats.lastAt = envelope.createdAt;
                stats.lastFile = file.name;
                stats.lastFingerprint = fingerprint;
                stats.lastError = undefined;
                lastBackupAt = now();
                return { file: file.name, path: file.path, fingerprint, sealed: !!vault, reason, rotated, at: envelope.createdAt };
            }
            catch (error) {
                stats.failures++;
                stats.lastError = error?.message ?? String(error);
                logger?.error?.({ error: stats.lastError }, 'session auto backup failed');
                throw error;
            }
            finally {
                running = undefined;
            }
        })();
        return running;
    };

    const list = async () => {
        const files = await backupFiles();
        const entries = [];
        for (const file of files.reverse()) {
            try {
                const raw = await readFile(file.path, 'utf8');
                const envelope = JSON.parse(raw);
                entries.push({
                    name: file.name,
                    path: file.path,
                    size: file.size,
                    createdAt: envelope.createdAt,
                    sealed: envelope.sealed,
                    fingerprint: envelope.fingerprint,
                    valid: envelope.format === SESSION_AUTO_BACKUP_FORMAT && typeof envelope.payload === 'string' && sha256(envelope.payload) === envelope.fingerprint
                });
            }
            catch {
                entries.push({ name: file.name, path: file.path, size: file.size, valid: false, corrupted: true });
            }
        }
        return entries;
    };

    const readBackup = async (nameOrPath) => {
        const path = String(nameOrPath).includes(sep) ? String(nameOrPath) : join(dir, String(nameOrPath));
        const raw = await readFile(path, 'utf8');
        const envelope = JSON.parse(raw);
        if (envelope?.format !== SESSION_AUTO_BACKUP_FORMAT) {
            throw new Error('this file is not a zahan session auto backup');
        }
        if (typeof envelope.payload !== 'string') {
            throw new Error('the backup payload is malformed');
        }
        if (!envelope.fingerprint || sha256(envelope.payload) !== envelope.fingerprint) {
            throw new Error(`backup integrity check failed for ${nameOrPath}: the file is missing its fingerprint or was modified or truncated`);
        }
        if (envelope.sealed) {
            return importSession(envelope.payload, { vault: await resolveVault() });
        }
        const payload = JSON.parse(envelope.payload, BufferJSON.reviver);
        if (Number(payload.version) > 1) {
            throw new Error('this backup was written by a newer version of zahan-baileys');
        }
        return payload;
    };

    const start = () => {
        if (started) {
            return false;
        }
        started = true;
        timer = scheduler.setInterval(() => {
            backupNow('interval').catch(() => undefined);
        }, intervalMs);
        timer?.unref?.();
        return true;
    };

    const stop = () => {
        started = false;
        if (timer !== undefined) {
            scheduler.clearInterval(timer);
            timer = undefined;
        }
    };

    return {
        dir,
        intervalMs,
        keep,
        minIntervalMs,
        prefix,
        allowPlain,
        get running() {
            return !!running;
        },
        get started() {
            return started;
        },
        backupNow,
        list,
        readBackup,
        start,
        stop,
        destroy: stop,
        stats: () => ({ ...stats })
    };
};