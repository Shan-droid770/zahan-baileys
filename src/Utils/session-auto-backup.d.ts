/* Zahan Baileys maintained distribution. Upstream notices and license are preserved in LICENSE and NOTICE.md. */
export declare const SESSION_AUTO_BACKUP_FORMAT = 'zahan-session-auto';
export declare const SESSION_AUTO_BACKUP_VERSION: number;
export declare const SESSION_AUTO_BACKUP_DEFAULTS: Readonly<{
    intervalMs: number;
    keep: number;
    minIntervalMs: number;
    prefix: string;
    allowPlain: boolean;
}>;
export interface SessionAutoBackupOptions {
    authState: { creds: Record<string, any>; keys: { get: (type: string, ids: string[]) => Promise<Record<string, any>>; set?: (data: Record<string, any>) => Promise<void>; list?: (type: string) => Promise<string[]> } };
    dir: string;
    vault?: { seal: (record: string, plaintext: string) => Promise<string>; open: (record: string, envelope: string) => Promise<string>; fingerprint?: string };
    secret?: string | Buffer | Uint8Array;
    passphrase?: string | Buffer | Uint8Array;
    allowPlain?: boolean;
    intervalMs?: number;
    keep?: number;
    minIntervalMs?: number;
    prefix?: string;
    logger?: any;
    now?: () => number;
    random?: (bytes: number) => Buffer;
    scheduler?: { setInterval: (work: () => void, ms: number) => any; clearInterval: (handle: any) => void };
}
export interface SessionAutoBackupResult {
    skipped?: 'min-interval';
    file?: string;
    path?: string;
    fingerprint?: string;
    sealed?: boolean;
    reason?: string;
    rotated?: number;
    at?: string;
    lastAt?: string;
}
export interface SessionAutoBackupListing {
    name: string;
    path: string;
    size: number;
    createdAt?: string;
    sealed?: boolean;
    fingerprint?: string;
    valid: boolean;
    corrupted?: boolean;
}
export interface SessionAutoBackupStats {
    backups: number;
    failures: number;
    rotations: number;
    tmpSwept: number;
    skipped: number;
    lastAt: string | undefined;
    lastFile: string | undefined;
    lastFingerprint: string | undefined;
    lastError: string | undefined;
    intervalMs: number;
    keep: number;
    sealed: boolean | undefined;
}
export interface SessionAutoBackup {
    dir: string;
    intervalMs: number;
    keep: number;
    minIntervalMs: number;
    prefix: string;
    allowPlain: boolean;
    readonly running: boolean;
    readonly started: boolean;
    backupNow(reason?: string): Promise<SessionAutoBackupResult>;
    list(): Promise<SessionAutoBackupListing[]>;
    readBackup(nameOrPath: string): Promise<Record<string, any>>;
    start(): boolean;
    stop(): void;
    destroy(): void;
    stats(): SessionAutoBackupStats;
}
export declare function createSessionAutoBackup(options: SessionAutoBackupOptions): SessionAutoBackup;