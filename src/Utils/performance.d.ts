/* Zahan Baileys maintained distribution. Upstream notices and license are preserved in LICENSE and NOTICE.md. */
export interface PerformanceProfileDedupe {
    enabled: boolean;
    ttlMs: number;
    max: number;
}
export interface PerformanceProfileGroupCache {
    ttlMs: number;
    staleMs: number;
    maxEntries: number;
}
export interface PerformanceProfileSettings {
    name: 'nano' | 'low-memory' | 'balanced' | 'high-performance';
    dedupe: PerformanceProfileDedupe;
    groupMetadataCache: PerformanceProfileGroupCache | null;
    coalescing: boolean;
    memoryMonitorMs: number;
}
export interface PerformanceProfileOverrides {
    dedupe?: boolean | { enabled?: boolean; ttlMs?: number; max?: number };
    dedupeMessages?: boolean | { enabled?: boolean; ttlMs?: number; max?: number };
    messageDeduplication?: boolean | { enabled?: boolean; ttlMs?: number; max?: number };
    groupMetadataCache?: boolean | { ttlMs?: number; staleMs?: number; maxEntries?: number };
    coalescing?: boolean;
    memoryMonitorMs?: number;
}
export interface PerformanceDedupeStats {
    enabled?: boolean;
    checked?: number;
    duplicates?: number;
    expirations?: number;
    evictions?: number;
    entries?: number;
    max?: number;
    ttlMs?: number;
}
export interface PerformanceStats {
    profile: string;
    dedupe: PerformanceDedupeStats;
    coalescing: { enabled: boolean; calls: number; coalesced: number; completed: number; failed: number; inFlight: number };
    memory: { heapUsed: number; heapTotal: number; rss: number; peakHeapUsed: number; samples: number } | null;
}
export interface PerformanceManager extends PerformanceProfileOverrides {
    profile: string;
    settings: PerformanceProfileSettings;
    dedupe: MessageDeduplicator | null;
    coalesce<T>(key: string, factory: () => Promise<T>): Promise<T>;
    isDuplicateMessage(message: any, type?: string): boolean;
    isLogEnabled(level: string): boolean;
    lazyLog(level: 'trace' | 'debug' | 'info' | 'warn' | 'error' | 'fatal', factory: () => any): void;
    stats(): PerformanceStats;
    destroy(): void;
}
export declare const PERFORMANCE_PROFILE_NAMES: readonly ['nano', 'low-memory', 'balanced', 'high-performance'];
export declare const PERFORMANCE_PROFILE_ALIASES: Readonly<Record<string, string>>;
export declare const PERFORMANCE_PROFILES: Readonly<Record<string, {
    name: string;
    dedupe: PerformanceProfileDedupe;
    groupMetadataCache: PerformanceProfileGroupCache;
    config: Readonly<Record<string, any>>;
}>>;
export declare function isLogEnabled(logger: { level?: string } | undefined | null, level: string): boolean;
export declare function lazyLog(logger: any, level: 'trace' | 'debug' | 'info' | 'warn' | 'error' | 'fatal', factory: () => any): void;
export declare class MessageDeduplicator {
    constructor(options?: { max?: number; ttlMs?: number });
    static keyOf(descriptor: { id?: string; remoteJid?: string; participant?: string; timestamp?: any; type?: string }): string | undefined;
    isDuplicate(descriptor: string | { id?: string; remoteJid?: string; participant?: string; timestamp?: any; type?: string }): boolean;
    isSeen(descriptor: string | { id?: string; remoteJid?: string; participant?: string; timestamp?: any; type?: string }): boolean;
    markSeen(descriptor: string | { id?: string; remoteJid?: string; participant?: string; timestamp?: any; type?: string }): boolean;
    forget(descriptor: string | { id?: string; remoteJid?: string; participant?: string; timestamp?: any; type?: string }): boolean;
    sweep(now?: number): number;
    clear(): void;
    readonly size: number;
    readonly limits: { max: number; ttlMs: number };
    stats(): PerformanceDedupeStats & { checked: number; duplicates: number; expirations: number; evictions: number; entries: number; max: number; ttlMs: number };
}
export declare class RequestCoalescer {
    get<T>(key: string, factory: () => Promise<T>): Promise<T>;
    drop(key: string): boolean;
    clear(): void;
    readonly inFlight: number;
    stats(): { calls: number; coalesced: number; completed: number; failed: number; inFlight: number };
}
export declare function memoizeAsync<T>(factory: (key: string) => Promise<T>, options?: { ttlMs?: number; max?: number }): ((key: string) => Promise<T>) & {
    clear(): void;
    stats(): { hits: number; misses: number; expirations: number; entries: number; inFlight: number; ttlMs: number; max: number };
};
export declare function normalizePerformanceProfile(value?: string | null, overrides?: PerformanceProfileOverrides): PerformanceProfileSettings;
export declare function applyPerformanceProfileConfig(config: Record<string, any>, rawConfig?: Record<string, any>, settings?: PerformanceProfileSettings): Record<string, any>;
export declare function createPerformanceManager(options?: {
    logger?: any;
    profile?: string | null;
} & PerformanceProfileOverrides): PerformanceManager;
export default createPerformanceManager;