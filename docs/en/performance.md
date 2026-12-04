# Performance configuration guide

Zahan Baileys ships a centralized **PerformanceManager** that every socket creates
automatically. It exposes message deduplication, request coalescing, lazy logging
guards and (optionally) memory sampling behind four named profiles.

```js
import makeWASocket from 'zahan-baileys';

const sock = makeWASocket({
    auth: state,
    performanceProfile: 'balanced'
});

console.log(sock.performance.stats());
```

## Profiles

| Profile | Dedupe window / cap | Group metadata cache | Recent message cache | Link-preview thumbnails | Max event listeners |
|---|---|---|---|---|---|
| `nano` | 10 s / 128 | 60 s fresh, 32 entries | off | off | 16 |
| `low-memory` | 15 s / 500 | 60 s fresh + 2 min stale, 200 entries | off | default | 32 |
| `balanced` (default) | 30 s / 2,000 | 30 s fresh + 5 min stale, 1,000 entries | default | default | 64 |
| `high-performance` | 60 s / 8,000 | 2 min fresh + 10 min stale, 4,000 entries | default | default | 128 |

Profiles only fill in settings you did not set explicitly — anything you pass to
`makeWASocket` always wins. Aliases are accepted (`'high'`, `'turbo'`, `'lowmem'`,
`'nano-mode'`, ...); unknown names fall back to `balanced`.

## Overriding individual knobs

```js
const sock = makeWASocket({
    auth: state,
    performanceProfile: 'high-performance',
    performance: {
        dedupe: { enabled: true, ttlMs: 45000, max: 5000 },
        groupMetadataCache: { ttlMs: 60000, staleMs: 300000, maxEntries: 2000 },
        coalescing: true,
        memoryMonitorMs: 30000
    }
});
```

- `dedupe: false` disables message deduplication entirely.
- `groupMetadataCache: false` restores the old always-fetch behaviour of
  `sock.groupMetadata()`.
- `memoryMonitorMs > 0` samples `process.memoryUsage()` on an unref'd timer and
  tracks the peak heap.

## Message deduplication

WhatsApp re-delivers stanzas after reconnects and during history sync. The
deduplicator drops a message only when **all** of these match a message seen within
the TTL window:

- `key.id`
- `key.remoteJid`
- `key.participant`
- `messageTimestamp`
- delivery `type` (`notify` vs `append`)

Messages without an id or remoteJid are never dropped, and the cache is a bounded
LRU (oldest entries evicted first), so it cannot grow without limit. Duplicates are
counted in `sock.performance.stats().dedupe.duplicates` — observability first: if
your workload shows unexpected drops, raise the cap or disable dedupe.

## Request coalescing

Concurrent identical in-flight requests share one execution:

```js
const meta = await sock.performance.coalesce(`profile:${jid}`, () => fetchSomething(jid));
```

`sock.groupMetadata()` uses this automatically: 50 concurrent calls for the same
group produce one IQ, and results are cached with stale-while-revalidate semantics.
`groups.update` events invalidate the cache entry immediately, and
`groupFetchAllParticipating()` refreshes the whole cache in one pass.

## Fault-isolated event dispatch

Listener exceptions no longer break the dispatch loop. Each listener invocation runs
inside its own guard; failures are counted (`sock.ev.stats().listenerErrors`) and
logged (rate-limited to the first 10 per event name). One broken listener can never
stop other listeners — or other sessions — from receiving events.

## Lazy logging

```js
import { isLogEnabled, lazyLog } from 'zahan-baileys';

if (isLogEnabled(sock.logger, 'debug')) {
    sock.logger.debug({ dump: buildExpensiveDump() }, 'state');
}

lazyLog(sock.logger, 'debug', () => [{ dump: buildExpensiveDump() }, 'state']);
```

The factory is never invoked when the level is disabled, and a throwing factory can
never crash the caller.

## Observability

```js
sock.performance.stats();
// {
//   profile: 'balanced',
//   dedupe: { checked, duplicates, expirations, evictions, entries, max, ttlMs },
//   coalescing: { enabled, calls, coalesced, completed, failed, inFlight },
//   memory: null | { heapUsed, heapTotal, rss, peakHeapUsed, samples }
// }

sock.groupMetadataCacheStats();
sock.ev.stats(); // { buffering, buffered, listenerErrors, maxListeners }
```

Everything is torn down automatically when the socket ends
(`registerSocketEndHandler`): timers are cleared and caches emptied.

## Benchmarks

`node --expose-gc script/benchmark.js` reproduces the numbers below. Measured on
Node v22.22.3, 2026-12-04, in this repository (single process, no WhatsApp
connection — these measure the library's own hot paths, not network latency):

### Event dispatch (200,000 events)

| Scenario | Total | Per event |
|---|---|---|
| Raw `EventEmitter`, 1 listener | 32 ms | 0.16 µs |
| Event-buffer fan-out, 1 listener | 119 ms | 0.59 µs |
| Event-buffer fan-out, 4 listeners + 1 that throws on every event | 1,295 ms | 6.48 µs |

The isolated-dispatch guard adds ~0.4 µs/event over raw emit. The throwing-listener
scenario is pathological (a `new Error()` stack capture per event); its purpose is to
prove that all 200,000 failures are contained and counted instead of crashing the
loop.

### Message deduplication (150,000-message reconnect storm, 130,000 true duplicates)

| Scenario | Downstream processings | Total | Per message |
|---|---|---|---|
| No dedupe | 150,000 | 16 ms | 0.11 µs |
| Dedupe on (cap 20,000) | 20,000 | 126 ms | 0.84 µs |

Deduplication costs ~0.8 µs per received message and removes 87% of downstream work
in a duplicate-heavy storm. In clean traffic the cost is a single bounded Map
lookup per message.

### Request coalescing (500 concurrent identical fetches, 5 ms simulated latency)

| Scenario | Fetches executed |
|---|---|
| Without coalescing | 500 |
| With coalescing | 1 |

### Memoization (10,000 sequential lookups of one key)

1 fetch executed; the remaining 9,999 calls are served from the bounded TTL cache
(5 ms total).

### Memory bound

500,000 `markSeen` insertions against a `max: 2000` dedupe cache: entries stay at
2,000 and the GC-stable heap delta is **0.25 MB** — the cache cannot grow without
bound, by construction.

### Plugin dispatch with fault isolation (100,000 events)

| Scenario | Total | Per event |
|---|---|---|
| 2 plugins, one throws on every event | 777 ms | 7.77 µs |

All 100,000 failures were contained and counted (`errors: 100000`), dispatch never
crashed, and the throwing listener cannot affect the other plugin or the socket.

### Message middleware chain (200,000 applies)

| Middlewares | Total | Per apply |
|---|---|---|
| 0 | 51 ms | 0.26 µs |
| 3 | 165 ms | 0.82 µs |
| 10 | 304 ms | 1.52 µs |

### Group metadata cache (100,000 gets over 400 groups, cap 500)

99,600 cache hits, 400 misses, 400 fetches executed (one per distinct group), 48 ms
total (0.48 µs/get) with 400 entries retained. Duplicate concurrent gets for the
same group are coalesced into a single fetch.

### Session auto backup (20 sealed backups)

20 sealed backups (scrypt key derivation + AES-256-GCM + atomic disk write):
**6.5 ms per backup** on average, read-back verified with intact pre-keys.

> These are micro-benchmarks of local code paths. They deliberately say nothing
> about end-to-end WhatsApp latency, which depends on the network and the server.