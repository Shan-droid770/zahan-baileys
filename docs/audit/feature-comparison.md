# Zahan Baileys — Source Code Audit & External Feature Comparison

Date: 2026-12-04
Scope audited: `Shan-droid770/zahan-baileys` @ `fe1d03d` (branch point from `main`),
plus the five external reference projects listed below. Every classification in this
document is based on source code that was actually read in this audit, never on README
marketing copy. Where a claim could not be verified, it is marked
**requires investigation**.

Classification labels:

- **Implemented** — present and wired into the public API.
- **Partially implemented** — present but incomplete, unwired, or missing safeguards.
- **Missing** — not present in Zahan Baileys.
- **Broken** — present but non-functional in the audited environment.
- **Incompatible** — cannot be adopted as-is (license, architecture, or protocol mismatch).
- **Requires investigation** — could not be fully verified from source alone.

---

## 1. Zahan Baileys baseline

| Item | Finding |
|---|---|
| Package | `zahan-baileys` v1.0.0, MIT, ESM-only, Node >= 20 |
| Entry | `src/index.js` → `makeWASocket`, `createSessionManager`, `MessageBuilder` family |
| Size | 304 source files, ~64,500 lines of JS (excl. tests) |
| WA Web revision pinned | `[2, 3000, 1051633384]` (`src/Defaults/index.js`) |
| Lineage | Independently maintained distribution; `NOTICE.md` records the ItsLia lineage as development base, MessageBuilder 4.7 derived from `@rexxhayanasi/elaina-baileys`, VoIP stack derived from ShellTear's `baileys-caller` |
| Runtime deps | `libsignal`, `pino`, `protobufjs`, `ws`, `lru-cache`, `p-queue`, `async-mutex`, `music-metadata`, `fflate`, `@hapi/boom`, `@adiwajshing/keyed-db`, `dotenv`, `@rexxhayanasi/wangcap-id-bridge` |
| Optional peers | `sharp`, `jimp`, `fluent-ffmpeg`, `audio-decode`, `better-sqlite3`, `mongodb`, `pg`, `mysql2`, `ioredis`, `@nekodb/client`, `link-preview-js`, `@napi-rs/image` |
| Tests | `node --test`, 19 test files, 184 cases — **183 pass, 1 skipped** in the audit environment (after installing optional peers `sharp` + `fluent-ffmpeg`; 3 further cases fail without them, by design of the optional-dependency tests) |
| Docs | `README.md` (~147 KB), `docs/en/*` (8 guides), `AGENTS.md`, `EXPERIMENTAL.md` |

### Architecture map (verified)

```
src/
  Socket/        connection lifecycle, websocket client, messages-send/recv,
                 groups, communities, newsletter, business, chats (+ upsertMessage funnel),
                 mex, VoIP wiring
  Utils/         ~60 modules: auth adapters + Auth Vault, session backup/recovery,
                 multi-session manager, event buffer, TTL cache, group metadata cache,
                 resource guard, send rate limiter, media cache, view-once, status,
                 html-app, html-multiplayer, native-flow, sound-sticker, ...
  MessageBuilder/ MessageBuilder 4.7: Button, ButtonV2, Carousel, AIRich, Toolkit,
                 extras (AI-rich sections, HTML app primitives), metaai sections,
                 bot-signature
  Signal/        libsignal repository, LID mapping store (LRU + persistent keys,
                 in-flight coalescing for PN<->LID lookups)
  Store/         in-memory store, ordered dictionary, object repository
  Types/ WABinary/ WAM/ WAUSync/ Defaults/  protocol + constants
  Voip/          WASM-based calling stack
WAProto/         generated protobuf definitions
script/          proto sync/verify, docs build, pairing test
test/            node:test suites
```

Key integration facts discovered during the audit:

- `upsertMessage` (`src/Socket/chats.js`) is the **single funnel** through which every
  received message passes before `messages.upsert` is emitted (realtime, history,
  offline-delivery and call stanzas all route through it).
- `makeEventBuffer` (`src/Utils/event-buffer.js`) buffers/coalesces event fan-out, but
  the inner `ev.on('event', ...)` dispatch loop calls `ev.emit(event, ...)` **without
  try/catch**: one throwing user listener can break dispatch for every other listener.
- `createSharedGroupMetadataCache` (`src/Utils/group-metadata-cache.js`) already
  implements in-flight request coalescing + stale-while-revalidate, but it is only
  wired through `makeMultiSessionManager` (invalidation on `groups.update`). A plain
  `makeWASocket` socket's `groupMetadata()` fires a fresh IQ on every call.
- `LIDMappingStore` (`src/Signal/lid-mapping.js`) has bidirectional LRU caching with
  persistent key storage and in-flight dedup of concurrent lookups.
- Message content helpers in `src/Utils/messages.js` already cover react, delete
  (REVOKE), forward, pin (`pinInChatMessage`), unpin, keep (`keepInChatMessage`),
  edit (`protocolMessage.editedMessage`), stickers, group invite, flows, disappearing
  messages, contacts, locations, polls, etc.
- Media pipeline (`src/Utils/messages-media.js`) supports optional `sharp` → `jimp`
  fallback, ffmpeg via spawn, thumbnails, and stream-based downloads.
- Auth: multi-file, single-file, SQLite, MongoDB, PostgreSQL, MySQL, Redis, NekoDB
  adapters + `AuthVault` (AES-256-GCM, scrypt KDF, AAD-bound records, `rotate()`,
  fingerprints) + `migrateMultiFileSession` + `session-backup` (export/import/restore,
  fingerprint integrity check).
- `WAProto` already contains `ChatThemeSetting` (+ `ProtocolMessage.Type.CHAT_THEME_SETTING = 34`),
  `IRequestPaymentMessage`, `sendPaymentMessage`, `declinePaymentRequestMessage`,
  `cancelPaymentRequestMessage`, `paymentInviteMessage` — the protocol surface exists
  but no sender API is wired for any of them.

---

## 2. External repositories — verified findings

### 2.1 `@dnuzi/baileys` v0.1.8 (npm, MIT, zero runtime deps except chalk)

Inspected: full published tarball (112 files), especially `src/foundation/performance.js`,
`src/foundation/cache.js`, `src/foundation/concurrency.js`, `src/foundation/command-engine.js`,
`src/socket/messages-recv.js`, `src/utils/auth-state-storage.js`.

| Feature | Verified in @dnuzi | In Zahan? | Classification for Zahan |
|---|---|---|---|
| Performance mode presets (`balanced`/`high`/`low-memory`/`nano`) merging into socket config | Yes — `PERFORMANCE_MODE_DEFAULTS`, `applyPerformanceMode` | No | **Missing** (concept portable; implementation must be original) |
| Message deduplication on receive path | Yes — `MessageDeduplicator` (TTL + bounded Map), applied in `messages-recv` before upsert | No | **Missing** |
| Generic request coalescing | Yes — `RequestCoalescer` (in-flight promise reuse), `memoizeAsync` | Partial — coalescing exists only inside group metadata cache + LID mapping | **Partially implemented** |
| Lazy logging guard | Yes — `isLogEnabled`/`lazyLog` | No | **Missing** |
| TTL cache with adaptive sweep, `unref`'d timer | Yes — `foundation/cache.js` | Yes — `TTLCache` on `lru-cache` (no sweeper timer at all; lru-cache purges lazily) | **Implemented** (equivalent) |
| Keyed mutex / serial queues | Yes | Yes — `make-mutex.js` (async-mutex based) + `messageMutex`/`receiptMutex`/`notificationMutex` | **Implemented** |
| Command engine / plugin loading (`sock.loadPlugins`, `onCommand`) | Yes — 1,036-line engine | No | **Missing** (bot-framework oriented; evaluate fit) |
| Auth adapters (multi-file/single-file/SQLite/Mongo/keyv) | Yes | Yes — plus Postgres/MySQL/Redis/NekoDB + vault | **Implemented** (Zahan superset) |
| Live WA Web revision sync / pairing hardening | Yes (README + code refs) | Partial — pinned revision + `wa:update` toolchain | **Requires investigation** |

### 2.2 `Yudzxml/Baileys` (`@yydz/baileys` v7.7.0, MIT)

Inspected: full repo tarball; `lib/MessageBuilder/{index,extras}.js` (compiled TS).

- MessageBuilder is the **same 4.7 lineage** as Zahan's (its extras.js header says it was
  ported from `@rexxhayanasi/elaina-baileys`). A method-by-method comparison of
  `Button`, `ButtonV2`, `Carousel`, `AIRich`, `Toolkit` shows **identical API surfaces**;
  Zahan's `index.js` is a strict superset (adds `addMap`, `wrapRichResponse`,
  `normalizeSection`, signature-preservation helpers, submessage/table/embedded-screen
  support) and its extras.js adds 37 exports Yudz lacks (embedded screens, submessages,
  audio player HTML, `sendAIRichMessage`, typenames catalog).
- Only Yudz-only constants found: `AI_RICH_HTML_PRIMITIVE_ANDROID_CLASS`
  (`'FOAHtmlPrimitive'` — Zahan already exports the same value as
  `AI_RICH_HTML_PRIMITIVE_CLASS`) and `AI_RICH_PRIMITIVES_ANDROID_ONLY` (a one-element
  catalog). Cosmetic; nothing functional to port.

**Classification: Already implemented (Zahan is a superset). No action required.**

### 2.3 `raoltech/baileys` v1.1.0 (GitHub, **GPL-3.0**)

Inspected: full repo tarball; `package.json`, `src/Builders/index.js` (1,037 lines).

- Fork of WhiskeySockets `v7.0.0-rc13` with MessageBuilder **4.5** — one minor version
  *older* than Zahan's 4.7, same lineage.
- Adds `whatsapp-rust-bridge` (native Rust bridge) as a hard dependency.
- **License: GPL-3.0.** Zahan is MIT. No code from this repository may be copied into
  this codebase; anything inspired by it would require relicensing.

**Classification: Incompatible (license + older builder + native bridge). Excluded from
all implementation work. Documented for completeness only.**

### 2.4 `xhclintohn/Baileys` — `toxic-baileys` v1.9.3 (GitHub, MIT)

Inspected: full repo tarball (TS sources under `src/`), especially `aigroups.ts`,
`interop.ts`, `groupStatus.ts`, `payment.ts`, `stickerPack.ts`, `report.ts`,
`channelStatus.ts`, `messages-send.ts` (chat theme section), `socket.ts` (pairing).

| Feature | Verified in toxic-baileys | In Zahan? | Classification for Zahan |
|---|---|---|---|
| Chat themes / wallpapers (`chatThemeSetting` protocol message: color scheme, solid color, stock image, custom image wallpaper) | Yes — `setChatTheme`, `setChatThemeColor`, `clearChatTheme`, `setChatWallpaper` | No (proto fields exist, no sender) | **Missing** — protocol surface verified present in Zahan's WAProto |
| Payment requests (`requestPaymentMessage`), send/decline/cancel payment, payment invite | Yes — `payment.ts` with messageSecret handling | Partial — only split-payment *builders* (`Utils/payment-messages.js`); no request/send/decline/cancel senders | **Partially implemented** — proto verified present |
| AI groups (metadata + management IQs) | Yes — `aigroups.ts` (269 lines) | No | **Missing** — requires investigation of IQ tags before adoption |
| Interop / third-party integrators (BirdyChat, Haiket TOS, opt-in/out, user resolution, reachability, interop block) | Yes — `interop.ts` (279 lines) | No | **Missing** — niche; requires investigation |
| Group status messages | Yes — `groupStatus.ts` (769 lines) | Partial — Zahan has story/channel status senders (`status-send.js`, `newsletter-status.js`) | **Requires investigation** (overlap unclear) |
| Sticker pack creation/send | Yes — `stickerPack.ts` (encrypted zip upload) | Partial — `prepareStickerPackMessage` exists in `Utils/messages.js` content pipeline | **Partially implemented** |
| Report suite (spam flows) | Yes | Yes — `reportSpam` + `SPAM_FLOWS` in `Socket/chats.js` | **Implemented** |
| Pairing handler (`startPairing`, code kept valid across reconnects) | Yes | Partial — `requestPairingCode` + pairing QR flow | **Partially implemented** |
| View-once send + recovery | Yes | Yes — richer (`Utils/view-once.js`, 1,170 lines, retrieval store) | **Implemented** (Zahan superset) |
| Sound stickers | Yes | Yes — `Utils/sound-sticker.js` + socket helpers | **Implemented** |
| Username management | Yes | Yes — `Utils/username.js` + chats socket APIs | **Implemented** |
| SQLite auth with pruning + migration | Yes | Yes — `use-sqlite-auth-state.js` + `migrateMultiFileSession` | **Implemented** |
| Newer WA revision `[2, 3000, 1054660005]` + 812-key prekey upload | Yes (Defaults) | Zahan pins `[2, 3000, 1051633384]`, already uses `INITIAL_PREKEY_COUNT = 812` | **Requires investigation** (revision bump is a `wa:update` toolchain task, out of scope here) |
| WS `perMessageDeflate: false`, 100 MB max payload | Yes | Zahan's websocket client uses defaults | **Requires investigation** (verify against live bundle before changing) |

### 2.5 `WhiskeySockets/Baileys` v7.0.1 (GitHub, MIT) — upstream of the whole lineage

Inspected: repo tarball for structure comparison only.

- Zahan tracks a **newer** WA Web revision than upstream master and contains a large
  feature delta (MessageBuilder, VoIP, view-once, auth vault, multi-session, HTML app,
  newsletters, payments builders, etc.).
- Per this repository's `AGENTS.md`, upstream and other forks are explicitly **not** a
  source of code to copy; the live WhatsApp Web bundle is the source of truth for
  protocol changes. No code was taken from here.

**Classification: n/a — reference only. Nothing to port in this project.**

---

## 3. Gap analysis against the 12-phase brief

### Phase 2 — Performance engine (largest real gap)

| Brief item | Status in Zahan |
|---|---|
| Centralized PerformanceManager | **Missing** |
| Configurable profiles (nano / low-memory / balanced / high-performance) | **Missing** |
| Message deduplication | **Missing** |
| Request coalescing | **Partially implemented** (group metadata cache, LID mapping only) |
| Group metadata cache | **Implemented** (`group-metadata-cache.js`, but not wired into single-socket `groupMetadata()`) |
| LID mapping cache | **Implemented** |
| Cache expiration | **Implemented** (TTLCache, lru-cache TTLs) |
| Lazy logging | **Missing** |
| Event listener fault isolation | **Partially implemented** (event buffer exists; dispatch loop has no try/catch; multi-session listener forwarding likewise) |
| Memory monitoring | **Implemented** (`resource-guard.js`: `getMemoryUsage`, `trimMemory`, temp-file cleanup) |
| Resource cleanup | **Implemented** (`ev.destroy()`, `registerSocketEndHandler`, resource guard) |
| Efficient event dispatching | **Implemented** (event buffer consolidation) |
| Connection resource management | **Implemented** |

### Phase 3 — Authentication engine

| Brief item | Status |
|---|---|
| Multi-file / single-file / MongoDB / SQLite / custom adapters | **Implemented** (+ Postgres, MySQL, Redis, NekoDB) |
| Encrypted session storage | **Implemented** (Auth Vault, AES-256-GCM + scrypt, AAD-bound) |
| Automatic session backups | **Implemented** (`createSessionAutoBackup` scheduler + `sock.sessionAutoBackup`) |
| Session restoration / migration | **Implemented** (`restoreSession`, `migrateMultiFileSession`) |
| Backup integrity verification | **Implemented** (`sessionBackupFingerprint`, vault record binding) |
| Atomic credential writes | **Implemented** (rename-based writes in file adapters; verify per adapter during implementation) |
| Encryption key rotation | **Implemented** (`vault.rotate()`) |
| Session corruption detection | **Implemented** (vault `damaged`/`plaintext` error codes) |
| Session export/import | **Implemented** |
| Automatic backup cleanup / rotation | **Implemented** (bounded `keep`, oldest-first rotation) |

### Phase 4 — Multi-session manager

**Implemented**: `makeMultiSessionManager` / `createSessionManager` with registry,
per-session state, concurrency limiter, reconnect backoff with jitter, shared group
metadata cache with invalidation, error hooks, stats, event fan-out with subscription
teardown. **Closed since the audit**: per-session `pause()`/`resume()` (paused sessions
suppress reconnects), `health()`/`healthAll()` (descriptor + defensive per-session
resource snapshot from `getResourceUsage`/performance/plugins/auto-backup stats), and
per-session `errors` counters. Listener fault isolation landed with the Phase 2
performance engine.

### Phase 5 — Message builder / AI rich

**Implemented and superset** of Yudzxml and Raoltech (see §2.2, §2.3). Verified present:
rich text/Markdown extraction, code blocks, tables, image/video/product/social/reel/
source cards, follow-up suggestions, progress indicators, custom layouts, GenAI
primitives, MetaAI section catalog, native flows, buttons/ButtonV2, lists, carousels,
polls, event messages, and message operations (edit, delete/revoke, forward, react,
pin/unpin, keep) through the content pipeline. No action required beyond docs.

### Phase 6 — HTML app engine

**Implemented**: `sendHtmlApp` with byte budget (960 KB), `checkHtmlApp` validation,
AndroidBridge primitive, embedded media via data URIs (`htmlMedia`), auto-height and
scroll-control helpers, `sendHtmlDocument`/`sendHtmlArtifact` fallbacks, multiplayer
prelude, HTML games examples. **Closed since the audit**: chainable `HtmlApp` /
`HtmlMiniApp` builder (`src/Utils/html-app-builder.js`) over the tested `sendHtmlApp`
pipeline, with `htmlPageTemplate` and a `check()` report.

### Phase 7 — WhatsApp API expansion

Verified present: groups (metadata, participants, approval requests, settings, invite
management), communities, newsletters (metadata/follow/media via `newsletter.js` +
`newsletter-status.js`), business (profiles, catalogs, collections, orders), privacy
settings + blocklist, labels, usernames, contact check, payments *builders*, statuses,
polls, event messages, view-once, sound stickers, VoIP.

**Missing (protocol-verified against toxic-baileys + Zahan's own WAProto):**
chat theme/wallpaper setters; payment request/send/decline/cancel/invite senders.
**Resolved since the audit:** sticker-pack sender parity — Zahan already builds and
sends `stickerPackMessage` in its core pipeline (`prepareStickerPackMessage` in
`src/Utils/messages.js`): 1–60 sticker validation, cover→WebP via sharp/jimp, tray
icon, 252×252 thumbnail, animated/emoji/accessibility support, encrypted
`sticker-pack` upload and media caching. It is a superset of the toxic-baileys
`sendStickerPack` reference, so nothing was ported and no code changed.

**Requires investigation before adoption (deliberately deferred — no verified live
protocol source, per the "don't invent protocol methods" rule):** AI groups IQs,
interop API, group status V2 overlap, WS option changes.

### Phase 8 — Media engine

**Implemented**: optional sharp/jimp with graceful fallback, ffmpeg integration,
thumbnails, MIME detection, stream downloads, media download cache, sound stickers,
status media prep. Gap audit for waveform generation and validation hardening to be
done during implementation; core is present.

### Phase 9 — Developer experience

**Implemented**: full `.d.ts` coverage, `node:test` suite, typed errors in builder
(`AIRichError` family), resource/queue/cache stats, docs site tooling.
**Closed since the audit**: plugin manager with fault isolation, message middleware
chain, and `sock.diagnose()` connection diagnostics bundle (`src/Utils/plugins.js`).

### Phases 10–12

Architecture is already modular under `src/` (no reshuffle needed; new code follows
existing conventions). Testing must be extended for everything added here. Docs must
cover the new surfaces.

---

## 4. Implementation plan derived from this audit

> **Progress:** items 1–5 are implemented, tested and committed; item 6 (tests +
> benchmarks) and item 7 (docs) are tracked per-feature and extended in this branch.

Priority order (correctness and compatibility first):

1. **Performance engine** — new `src/Utils/performance.js` (profiles, dedupe, generic
   coalescer, lazy logging, stats), wired into the socket factory and the
   `upsertMessage` funnel; fault-isolated event dispatch; group metadata coalescing for
   single sockets. Original implementation; concepts studied from @dnuzi, no code copied.
2. **WhatsApp API additions** — chat theme/wallpaper setters and payment
   request/send/decline/cancel/invite senders, using Zahan's existing `relayMessage`
   pipeline; protocol fields verified present in `WAProto`.
3. **HtmlApp chainable wrapper** over the existing, tested `sendHtmlApp`.
4. **Auth/session gap-fill** — automatic backup scheduling with rotation + cleanup.
5. **Plugin/middleware layer** — minimal, isolated, tested.
6. **Tests + benchmarks** for every addition; benchmark script under `script/`.
7. **Docs** — `docs/en/performance.md`, payment/theme guides, README updates.

Deliberately **not** doing: any code from `raoltech/baileys` (GPL-3.0), any copying
from WhiskeySockets or other forks (repo policy + user rule #4), blind protocol
endpoints that cannot be verified (AI groups/interop/group-status deferred to
"requires investigation" until the live bundle or a verified source confirms them).

## 5. Attribution notes

- Concepts for performance profiles/dedupe/coalescing were studied from
  `@dnuzi/baileys` (MIT). Implementations in this repo are written from scratch
  against Zahan's architecture; no @dnuzi source is copied.
- Chat theme and payment sender semantics were studied from `toxic-baileys` (MIT) and
  re-implemented against Zahan's `WAProto` + `relayMessage` pipeline; the protocol
  message shapes themselves come from Zahan's own generated protobuf definitions.
- `raoltech/baileys` (GPL-3.0) was inspected for the audit only; nothing from it was
  or will be incorporated.