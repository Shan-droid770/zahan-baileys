/* Zahan Baileys maintained distribution. Upstream notices and license are preserved in LICENSE and NOTICE.md. */

export const PERFORMANCE_PROFILE_NAMES = Object.freeze(['nano', 'low-memory', 'balanced', 'high-performance']);

export const PERFORMANCE_PROFILE_ALIASES = Object.freeze({
    'nano': 'nano',
    'nano-mode': 'nano',
    'min': 'nano',
    'low-memory': 'low-memory',
    'low-memory-mode': 'low-memory',
    'lowmem': 'low-memory',
    'low': 'low-memory',
    'balanced': 'balanced',
    'default': 'balanced',
    'high-performance': 'high-performance',
    'high-performance-mode': 'high-performance',
    'high': 'high-performance',
    'performance': 'high-performance',
    'turbo': 'high-performance'
});

const profile = (name, dedupe, groupMetadataCache, config) => Object.freeze({
    name,
    dedupe: Object.freeze({ enabled: true, ttlMs: 30000, max: 2000, ...dedupe }),
    groupMetadataCache: Object.freeze({ ttlMs: 30000, staleMs: 300000, maxEntries: 1000, ...groupMetadataCache }),
    config: Object.freeze(config)
});

export const PERFORMANCE_PROFILES = Object.freeze({
    'nano': profile('nano',
        { ttlMs: 10000, max: 128 },
        { ttlMs: 60000, staleMs: 60000, maxEntries: 32 },
        {
            enableRecentMessageCache: false,
            linkPreviewImageThumbnailWidth: 0,
            maxEventListeners: 16
        }),
    'low-memory': profile('low-memory',
        { ttlMs: 15000, max: 500 },
        { ttlMs: 60000, staleMs: 120000, maxEntries: 200 },
        {
            enableRecentMessageCache: false,
            maxEventListeners: 32
        }),
    'balanced': profile('balanced',
        { ttlMs: 30000, max: 2000 },
        null,
        {
            maxEventListeners: 64
        }),
    'high-performance': profile('high-performance',
        { ttlMs: 60000, max: 8000 },
        { ttlMs: 120000, staleMs: 600000, maxEntries: 4000 },
        {
            maxEventListeners: 128
        })
});

const LOG_LEVEL_VALUES = Object.freeze({ trace: 10, debug: 20, info: 30, warn: 40, error: 50, fatal: 60, silent: Number.POSITIVE_INFINITY });

const positiveInt = (value, fallback) => {
    const parsed = Number(value);
    return Number.isFinite(parsed) && parsed > 0 ? Math.round(parsed) : fallback;
};

const nonNegativeInt = (value, fallback) => {
    const parsed = Number(value);
    return Number.isFinite(parsed) && parsed >= 0 ? Math.round(parsed) : fallback;
};

export const isLogEnabled = (logger, level) => {
    const current = LOG_LEVEL_VALUES[String(logger?.level ?? 'info')] ?? LOG_LEVEL_VALUES.info;
    const target = LOG_LEVEL_VALUES[String(level)] ?? LOG_LEVEL_VALUES.debug;
    return target >= current;
};

export const lazyLog = (logger, level, factory) => {
    if (!isLogEnabled(logger, level) || typeof factory !== 'function') {
        return;
    }
    try {
        const args = factory();
        if (args === undefined || args === null) {
            return;
        }
        const list = Array.isArray(args) ? args : [args];
        if (list.length) {
            logger?.[level]?.(...list);
        }
    }
    catch {
    }
};

export class MessageDeduplicator {
    #max;

    #ttlMs;

    #seen = new Map();

    #counters = { checked: 0, duplicates: 0, expirations: 0, evictions: 0 };

    constructor({ max = 2000, ttlMs = 30000 } = {}) {
        this.#max = positiveInt(max, 2000);
        this.#ttlMs = positiveInt(ttlMs, 30000);
    }

    static keyOf({ id, remoteJid, participant, timestamp, type } = {}) {
        if (!id || !remoteJid) {
            return undefined;
        }
        const parts = [String(id), String(remoteJid)];
        parts.push(participant === undefined || participant === null ? '' : String(participant));
        parts.push(timestamp === undefined || timestamp === null ? '' : String(timestamp));
        parts.push(type === undefined || type === null ? '' : String(type));
        return parts.join('\u0000');
    }

    isDuplicate(descriptor) {
        const key = typeof descriptor === 'string' ? descriptor : MessageDeduplicator.keyOf(descriptor);
        this.#counters.checked++;
        if (!key) {
            return false;
        }
        const now = Date.now();
        const expiresAt = this.#seen.get(key);
        if (expiresAt !== undefined) {
            if (expiresAt > now) {
                this.#counters.duplicates++;
                this.#seen.delete(key);
                this.#seen.set(key, expiresAt);
                return true;
            }
            this.#seen.delete(key);
            this.#counters.expirations++;
        }
        this.#enforceCapacity();
        this.#seen.set(key, now + this.#ttlMs);
        return false;
    }

    isSeen(descriptor) {
        const key = typeof descriptor === 'string' ? descriptor : MessageDeduplicator.keyOf(descriptor);
        if (!key) {
            return false;
        }
        const expiresAt = this.#seen.get(key);
        if (expiresAt === undefined) {
            return false;
        }
        if (expiresAt <= Date.now()) {
            this.#seen.delete(key);
            this.#counters.expirations++;
            return false;
        }
        return true;
    }

    markSeen(descriptor) {
        const key = typeof descriptor === 'string' ? descriptor : MessageDeduplicator.keyOf(descriptor);
        if (!key) {
            return false;
        }
        this.#enforceCapacity();
        this.#seen.set(key, Date.now() + this.#ttlMs);
        return true;
    }

    forget(descriptor) {
        const key = typeof descriptor === 'string' ? descriptor : MessageDeduplicator.keyOf(descriptor);
        return key ? this.#seen.delete(key) : false;
    }

    #enforceCapacity() {
        while (this.#seen.size >= this.#max) {
            const oldest = this.#seen.keys().next();
            if (oldest.done) {
                break;
            }
            this.#seen.delete(oldest.value);
            this.#counters.evictions++;
        }
    }

    sweep(now = Date.now()) {
        let removed = 0;
        for (const [key, expiresAt] of this.#seen) {
            if (expiresAt <= now) {
                this.#seen.delete(key);
                removed++;
            }
        }
        this.#counters.expirations += removed;
        return removed;
    }

    clear() {
        this.#seen.clear();
    }

    get size() {
        return this.#seen.size;
    }

    get limits() {
        return { max: this.#max, ttlMs: this.#ttlMs };
    }

    stats() {
        return { ...this.#counters, entries: this.#seen.size, ...this.limits };
    }
}

export class RequestCoalescer {
    #inflight = new Map();

    #counters = { calls: 0, coalesced: 0, completed: 0, failed: 0 };

    get(key, factory) {
        const entry = this.#inflight.get(key);
        if (entry) {
            this.#counters.coalesced++;
            return entry.promise;
        }
        this.#counters.calls++;
        const state = { promise: undefined };
        const promise = (async () => factory())()
            .then(value => {
                this.#counters.completed++;
                return value;
            }, error => {
                this.#counters.failed++;
                throw error;
            })
            .finally(() => {
                if (this.#inflight.get(key) === state) {
                    this.#inflight.delete(key);
                }
            });
        state.promise = promise;
        this.#inflight.set(key, state);
        return promise;
    }

    drop(key) {
        return this.#inflight.delete(key);
    }

    clear() {
        this.#inflight.clear();
    }

    get inFlight() {
        return this.#inflight.size;
    }

    stats() {
        return { ...this.#counters, inFlight: this.#inflight.size };
    }
}

export const memoizeAsync = (factory, { ttlMs = 60000, max = 1000 } = {}) => {
    const lifetime = positiveInt(ttlMs, 60000);
    const limit = positiveInt(max, 1000);
    const cache = new Map();
    const coalescer = new RequestCoalescer();
    const counters = { hits: 0, misses: 0, expirations: 0 };
    const memoized = key => {
        const cached = cache.get(key);
        if (cached) {
            if (cached.expiresAt > Date.now()) {
                counters.hits++;
                return Promise.resolve(cached.value);
            }
            cache.delete(key);
            counters.expirations++;
        }
        counters.misses++;
        return coalescer.get(key, async () => {
            const fresh = cache.get(key);
            if (fresh && fresh.expiresAt > Date.now()) {
                return fresh.value;
            }
            const value = await factory(key);
            if (cache.size >= limit) {
                const oldest = cache.keys().next();
                if (!oldest.done) {
                    cache.delete(oldest.value);
                }
            }
            cache.set(key, { value, expiresAt: Date.now() + lifetime });
            return value;
        });
    };
    memoized.clear = () => cache.clear();
    memoized.stats = () => ({ ...counters, entries: cache.size, inFlight: coalescer.inFlight, ttlMs: lifetime, max: limit });
    return memoized;
};

const normalizeDedupeSettings = (value, base) => {
    if (value === false) {
        return { ...base, enabled: false };
    }
    if (value && typeof value === 'object') {
        return {
            ...base,
            enabled: value.enabled !== false,
            ttlMs: positiveInt(value.ttlMs ?? value.ttl, base.ttlMs),
            max: positiveInt(value.max ?? value.maxKeys, base.max)
        };
    }
    return { ...base };
};

const normalizeGroupCacheSettings = (value, base) => {
    if (value === false || value === null) {
        return null;
    }
    if (value && typeof value === 'object') {
        return {
            ttlMs: nonNegativeInt(value.ttlMs, base.ttlMs),
            staleMs: nonNegativeInt(value.staleMs, base.staleMs),
            maxEntries: positiveInt(value.maxEntries ?? value.max, base.maxEntries)
        };
    }
    return { ...base };
};

export const normalizePerformanceProfile = (value, overrides = {}) => {
    const rawName = typeof value === 'string' ? value.trim().toLowerCase() : '';
    const name = PERFORMANCE_PROFILE_ALIASES[rawName] ?? (PERFORMANCE_PROFILES[rawName] ? rawName : 'balanced');
    const base = PERFORMANCE_PROFILES[name] ?? PERFORMANCE_PROFILES.balanced;
    const settings = {
        name: base.name,
        dedupe: normalizeDedupeSettings(overrides.dedupe ?? overrides.dedupeMessages ?? overrides.messageDeduplication, base.dedupe),
        groupMetadataCache: normalizeGroupCacheSettings(overrides.groupMetadataCache ?? overrides.groupMetadata, base.groupMetadataCache),
        coalescing: overrides.coalescing !== false,
        memoryMonitorMs: nonNegativeInt(overrides.memoryMonitorMs, 0)
    };
    return settings;
};

export const applyPerformanceProfileConfig = (config, rawConfig = {}, settings) => {
    const resolved = settings ?? normalizePerformanceProfile(config.performanceProfile ?? config.performance);
    const source = rawConfig && typeof rawConfig === 'object' ? rawConfig : {};
    for (const [key, value] of Object.entries(PERFORMANCE_PROFILES[resolved.name]?.config ?? {})) {
        if (source[key] === undefined) {
            config[key] = value;
        }
    }
    if (source.maxEventListeners === undefined) {
        const listeners = resolved.name === 'nano' ? 16 : resolved.name === 'low-memory' ? 32 : resolved.name === 'high-performance' ? 128 : 64;
        config.maxEventListeners = listeners;
    }
    return config;
};

export const createPerformanceManager = (options = {}) => {
    const { logger, profile: profileInput, ...overrides } = options;
    const settings = normalizePerformanceProfile(profileInput ?? options.profile ?? overrides.profile, overrides);
    const dedupe = settings.dedupe.enabled
        ? new MessageDeduplicator({ max: settings.dedupe.max, ttlMs: settings.dedupe.ttlMs })
        : null;
    const coalescer = new RequestCoalescer();
    let memoryTimer = null;
    let memory = null;
    if (settings.memoryMonitorMs > 0) {
        memory = { heapUsed: 0, heapTotal: 0, rss: 0, peakHeapUsed: 0, samples: 0 };
        const sample = () => {
            const usage = process.memoryUsage();
            memory.heapUsed = usage.heapUsed;
            memory.heapTotal = usage.heapTotal;
            memory.rss = usage.rss;
            memory.samples++;
            if (memory.heapUsed > memory.peakHeapUsed) {
                memory.peakHeapUsed = memory.heapUsed;
            }
        };
        sample();
        memoryTimer = setInterval(sample, settings.memoryMonitorMs);
        memoryTimer.unref?.();
    }
    const isDuplicateMessage = (message, type) => {
        if (!dedupe) {
            return false;
        }
        const key = message?.key;
        if (!key?.id || !key.remoteJid) {
            return false;
        }
        return dedupe.isDuplicate({
            id: key.id,
            remoteJid: key.remoteJid,
            participant: key.participant,
            timestamp: message.messageTimestamp,
            type
        });
    };
    const coalesce = (key, factory) => {
        if (!settings.coalescing || typeof factory !== 'function') {
            return typeof factory === 'function' ? factory() : Promise.resolve(undefined);
        }
        return coalescer.get(String(key), factory);
    };
    const destroy = () => {
        if (memoryTimer) {
            clearInterval(memoryTimer);
            memoryTimer = null;
        }
        dedupe?.clear();
        coalescer.clear();
    };
    return {
        profile: settings.name,
        settings,
        dedupe,
        coalesce,
        isDuplicateMessage,
        isLogEnabled: level => isLogEnabled(logger, level),
        lazyLog: (level, factory) => lazyLog(logger, level, factory),
        stats: () => ({
            profile: settings.name,
            dedupe: dedupe ? dedupe.stats() : { enabled: false },
            coalescing: { enabled: settings.coalescing, ...coalescer.stats() },
            memory: memory ? { ...memory } : null
        }),
        destroy
    };
};

export default createPerformanceManager;