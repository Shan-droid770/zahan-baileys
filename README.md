<div align="center">
  <h1>💫 zahan-baileys</h1>
  <p><em>A modern WhatsApp Multi-Device library for Node.js — with an integrated MessageBuilder, interactive messages, and channel support built in.</em></p>

  <img src="docs/assets/zahan-banner.svg" width="640" alt="Zahan Baileys Banner" />
  <br>
  <sub>Owner-provided artwork: <a href="https://h.uguu.se/zNSVikNH.jpg">zNSVikNH.jpg</a></sub>
  <br><br>

  <p>
    <a href="https://www.npmjs.com/package/zahan-baileys">
      <img src="https://img.shields.io/npm/v/zahan-baileys?color=blueviolet&label=version&logo=npm" alt="npm version" />
    </a>
    <a href="https://www.npmjs.com/package/zahan-baileys">
      <img src="https://img.shields.io/npm/dt/zahan-baileys?color=blueviolet&label=downloads&logo=npm" alt="npm downloads" />
    </a>
    <a href="LICENSE">
      <img src="https://img.shields.io/badge/license-MIT-success" alt="license" />
    </a>
    <img src="https://img.shields.io/badge/version-1.0.0-7F5AF0" alt="release" />
    <img src="https://img.shields.io/badge/Node.js-%3E%3D20-339933?logo=node.js&logoColor=white" alt="Node.js" />
    <img src="https://img.shields.io/badge/Module-ESM-F7DF1E?logo=javascript&logoColor=black" alt="ESM" />
    <img src="https://img.shields.io/badge/Made%20in-Sri%20Lanka-FFC72C" alt="Sri Lanka" />
  </p>

  <p>
    <strong>Package:</strong> <code>zahan-baileys</code> · <strong>Version:</strong> 1.0.0 · <strong>Owner / Developer:</strong> SAHAN OFC<br>
    <strong>Official website:</strong> <a href="https://www.sahanhost.qzz.io">www.sahanhost.qzz.io</a> · <strong>Country:</strong> Sri Lanka 🇱🇰
  </p>

  <p>
    <a href="https://www.sahanhost.qzz.io">
      <img src="https://img.shields.io/badge/Official-Website-7F5AF0?style=for-the-badge&logo=googlechrome&logoColor=white" alt="Official website" />
    </a>
    <a href="https://github.com/Shan-droid770/zahan-baileys">
      <img src="https://img.shields.io/badge/GitHub-Repository-181717?style=for-the-badge&logo=github" alt="GitHub" />
    </a>
    <a href="https://www.npmjs.com/package/zahan-baileys">
      <img src="https://img.shields.io/badge/npm-zahan--baileys-CB3837?style=for-the-badge&logo=npm" alt="npm" />
    </a>
  </p>
</div>

<div align="center">
  <img src="https://user-images.githubusercontent.com/74038190/212257468-1e9a91f1-b636-4676-a213-39d67b2d5d67.gif" width="100%">
</div>

## 🐞 Found a Bug?

For questions, collaboration, bug reports, or anything else, reach out through the channels below.

<p align="left">
  <a href="https://www.sahanhost.qzz.io">
    <img src="https://img.shields.io/badge/Website-Official%20Site-7F5AF0?style=for-the-badge&logo=googlechrome&logoColor=white" alt="Official website" />
  </a>
  <a href="https://github.com/Shan-droid770/zahan-baileys/issues">
    <img src="https://img.shields.io/badge/GitHub-Open%20an%20Issue-181717?style=for-the-badge&logo=github" alt="GitHub issues" />
  </a>
  <a href="mailto:hello@sahanhost.qzz.io">
    <img src="https://img.shields.io/badge/Email-Contact%20Us-D14836?style=for-the-badge&logo=gmail&logoColor=white" alt="Email" />
  </a>
</p>

---

> [!IMPORTANT]
> `zahan-baileys` is an unofficial WhatsApp Web API library. It is not affiliated with, authorized by, maintained by, sponsored by, or endorsed by WhatsApp or Meta.
>
> Use this project responsibly and comply with the WhatsApp Terms of Service and applicable laws.

> [!NOTE]
> Features reconstructed from the WhatsApp Web bundle, together with how far each one has been verified, are documented in [EXPERIMENTAL.md](EXPERIMENTAL.md).

> [!NOTE]
> This project is built on the Baileys ecosystem, with bug fixes, compatibility work, interactive message support, and a built-in MessageBuilder added on top.

---

## 📌 Overview

`zahan-baileys` is a modern, ESM-first WhatsApp Multi-Device library. It combines the socket layer, protocol utilities, LID-aware addressing, and a built-in MessageBuilder in one dependency. Buttons, native-flow messages, carousels, and AIRich layouts are available directly from the package — no separate builder dependency is needed.

### ✨ Highlights

| Feature | Description |
|---|---|
| 🔌 Multi-Device | Connects to WhatsApp using the Baileys Multi-Device protocol. |
| 🔐 Pairing code | Standard pairing codes plus custom 8-character codes. |
| 🖱️ Interactive buttons | Quick reply, URL, copy, call, list/select, location, and other native-flow buttons. |
| 🧱 Integrated MessageBuilder | `Button`, `ButtonV2`, `Carousel`, `AIRich`, and `Toolkit` all ship in the same package. |
| 🖼️ Albums | Send several images or videos as a single album message. |
| 🎭 Sticker reactions | React to chats and groups with static or animated WebP stickers, reuse stickers you already have, and receive additions/removals. |
| 📢 Channels | Create, follow, edit, react to, and read WhatsApp Channels. |
| 👥 Groups | Group creation, member management, metadata, descriptions, and more. |
| 🪪 LID / PN addressing | Supports the newer LID addressing while also exposing the PN/JID alternative WhatsApp provides. |
| 📷 Profile photos | Read, update, and remove profile pictures. |
| 🤖 AI Rich | Experimental rich-response builder for text, code, tables, media, suggestions, and other layouts. |
| 📞 Voice & video calls | Place audio, video, and screen-sharing calls on the bot's existing session, with playlists that drive the call. |
| 🗄️ Database sessions | Store sessions in SQLite, PostgreSQL, MySQL, MongoDB, Redis, or NekoDB instead of files. |
| 🩹 Instant Bad MAC recovery | Detects Signal MAC errors on the first retry, purges every related PN/LID/device session and resends with a fresh key bundle. |
| 🧵 Multi-session manager | Bounded connect concurrency, shared handlers, serialised credential saves and backoff reconnects for many accounts in one process. |
| 📦 ESM | ESM-first package requiring Node.js 20+; Node.js 22 or newer is recommended. |

### 🗺️ What Can I Do?

New here? This is the whole library in one view. Each row links to the section that shows the code.

| I want to… | Use | Read |
|---|---|---|
| Log in and stay logged in | `useMultiFileAuthState`, `usePostgresAuthState`, … | [Session Storage](#-session-storage) |
| Log in without scanning a QR | pairing code | [Pairing Code](#-pairing-code) |
| React to incoming messages | `messages.upsert` | [Receiving Messages](#-receiving-messages), [Events](#-events) |
| Send text, images, video, files, location, polls | `sock.sendMessage` | [Sending Messages](#-sending-messages) |
| Send buttons, lists, carousels | `Button`, `ButtonV2`, `Carousel` | [Integrated MessageBuilder](#-integrated-messagebuilder) |
| Send AI-style cards | `AIRich`, A2UI | [AIRich](#-airich), [A2UI Cards](#-a2ui-cards) |
| Read rich messages sent by other bots | `readRichMessage` | [Reading Rich Messages Back](#reading-rich-messages-back) |
| Post several photos as one message | album message | [Album Messages](#-album-messages) |
| React with a sticker | `sock.sendStickerReaction`, `stickerReact` | [Sticker Reactions](#sticker-reactions) |
| Manage channels | channel helpers | [Newsletter / Channels](#-newsletter--channels) |
| Manage groups | `groupCreate`, `groupParticipantsUpdate`, … | [Group Management](#-group-management) |
| Manage communities | community helpers | [Communities](#-communities) |
| Block, unblock, report spam | `updateBlockStatus`, `reportSpam` | [Privacy Settings](#-privacy-settings) |
| Show typing, read receipts, presence | `sendPresenceUpdate`, `readMessages` | [Presence and Read Receipts](#-presence-and-read-receipts) |
| Pin, archive, mute, star chats | `chatModify` | [Chat State](#-chat-state) |
| Use business labels and catalogs | label and catalog helpers | [Labels](#-labels), [Business and Catalog](#-business-and-catalog) |
| Create call links, reject calls | `createCallLink`, `rejectCall` | [Calls](#-calls) |
| Call people and play audio | `makeVoipClient`, `voip.call` | [Placing a Voice Call](#placing-a-voice-call) |
| Play a queue of songs in a call | `playlist`, `enqueue`, `idle` | [Playing an Audio Queue](#playing-an-audio-queue) |
| Send video or share the screen in a call | `video: true`, `screenShare: true` | [Video Calls](#video-calls), [Screen Sharing](#screen-sharing) |
| Call a whole group at once | `voip.callGroup` | [Group Calls](#group-calls) |
| Download media, even after it expired | `sock.downloadMedia` | [Downloading Media](#-downloading-media) |
| Send without bursting into a ban | `sendRateLimit` | [Sending rate limit](#sending-rate-limit) |
| Move a paired session to another host | `exportSession`, `restoreSession` | [Moving a session to another host](#moving-a-session-to-another-host) |
| Check whether numbers exist, in bulk | `sock.checkNumbers` | [Checking numbers in bulk](#checking-numbers-in-bulk) |
| Read or change profile photos | profile photo helpers | [Profile Photos](#-profile-photos) |
| Schedule a message for later | scheduled messages | [Scheduled Messages](#-scheduled-messages) |
| Keep up with WhatsApp Web changes | `npm run wa:update` | [Updating the WhatsApp Web Version](#-updating-the-whatsapp-web-version) |
| Seal the session on disk | `createAuthVault`, `auditAccountSecurity` | [Account Security](#-account-security) |
| Know when my number is in trouble | account health signals | [Account Health Signals](#-account-health-signals) |
| Understand LID versus PN JIDs | addressing helpers | [LID / PN / JID Addressing](#-lid--pn--jid-addressing) |
| Understand why `conversation` is empty | `normalizeMessageContent` | [All Message Types](#-all-message-types) |
| Fix what is broken | — | [Troubleshooting](#-troubleshooting) |

---

## 📚 Table of Contents

- [Overview](#-overview)
  - [Highlights](#-highlights)
  - [What Can I Do?](#-what-can-i-do)
- [Requirements](#-requirements)
- [Installation](#-installation)
- [Imports](#-imports)
- [Basic Connection](#-basic-connection)
- [Session Storage](#-session-storage)
  - [Encrypted session](#encrypted-session-recommended-for-any-number-you-keep)
  - [Moving a session to another host](#moving-a-session-to-another-host)
- [Instant Bad MAC Recovery & Multi-Session Handling](#-instant-bad-mac-recovery--multi-session-handling)
- [Pairing Code](#-pairing-code)
- [Receiving Messages](#-receiving-messages)
- [Downloading Media](#-downloading-media)
- [TypeScript](#typescript)
- [Events](#-events)
- [LID / PN / JID Addressing](#-lid--pn--jid-addressing)
- [Sending Messages](#-sending-messages)
  - [Sending rate limit](#sending-rate-limit)
  - [Sticker Reactions](#sticker-reactions)
- [External Ad Reply](#-external-ad-reply)
- [Rich Link Cards](#-rich-link-cards)
- [Integrated MessageBuilder](#-integrated-messagebuilder)
  - [Payment requests & chat themes](docs/en/payments-and-themes.md)
  - [Plugins, middleware & diagnostics](docs/en/plugins-and-middleware.md)
- [Buttons, Lists, Carousels](#-buttons-lists-carousels)
- [AIRich](#-airich)
- [A2UI Cards](#-a2ui-cards)
- [HTML Mini Apps](#-html-mini-apps)
- [Album Messages](#-album-messages)
- [Status](#-status)
- [View Once](#-view-once)
- [Newsletter / Channels](#-newsletter--channels)
- [Username and Info](#-username-and-info)
- [Group Management](#-group-management)
- [Communities](#-communities)
- [Privacy Settings](#-privacy-settings)
- [All Message Types](#-all-message-types)
- [Presence and Read Receipts](#-presence-and-read-receipts)
  - [Checking numbers in bulk](#checking-numbers-in-bulk)
- [Chat State](#-chat-state)
- [Labels](#-labels)
- [Business and Catalog](#-business-and-catalog)
- [Calls](#-calls)
- [Profile Photos](#-profile-photos)
- [Low-Memory Mode (512 MB)](#-low-memory-mode-512-mb)
  - [Performance profiles](docs/en/performance.md)
- [Useful Exports](#-useful-exports)
- [Updating the WhatsApp Web Version](#-updating-the-whatsapp-web-version)
- [Scheduled Messages](#-scheduled-messages)
- [Modern WhatsApp Message APIs](#-modern-whatsapp-message-apis)
- [Account Security](#-account-security)
- [Account Health Signals](#-account-health-signals)
- [Plugins & Middleware](#-plugins--middleware)
- [Troubleshooting](#-troubleshooting)
- [Credits](#-credits)

---

## ⚙️ Requirements

- **Node.js 20 or newer** — declared in `package.json` and enforced by the `preinstall` check, so older versions are rejected at install time.
- **Node.js 22 or newer is recommended**, and **Node.js 24** for development and release workflows.
- npm.
- One WhatsApp account for pairing.

Check your Node.js version:

```bash
node -v
```

---

## 📦 Installation

Install directly from npm:

```bash
npm install zahan-baileys
```

### Recommended Setup

Use the package under its own name:

```json
{
  "type": "module",
  "dependencies": {
    "zahan-baileys": "latest"
  }
}
```

This package is ESM-first. `import` works on every supported Node.js (20+).
`require('zahan-baileys')` also works on Node.js ≥ 20.19 / ≥ 22.12 through
`require(esm)`; on older Node 20.x, load it with `await import('zahan-baileys')`
from CommonJS instead.

### Panel deployment and dotenv

The library declares `dotenv` as a runtime dependency. With a successful standard
npm install it may also be available to a bot through npm's dependency hoisting.
However, npm can install it inside the library instead, so a bot that imports
`dotenv` should declare it in its own `package.json` for reliable resolution:

```bash
npm install dotenv --save
```

Run the install from the bot's directory, update its lockfile, and make sure the
panel completes the install successfully before starting the bot. Use Node.js
20 or newer. If npm fails, check the **first** `npm error` lines or the npm
debug log; a later `Cannot find module 'dotenv'` can be a consequence of an
incomplete install. Remove any secrets before sharing logs.

Installing the library does not automatically load the bot's `.env` file.

### Optional Media Packages

The base install does not ship an image or video processing library. That keeps the install about 45 MB smaller and leaves the choice of `sharp` build to you, without conflicting with a version already pinned in your project.

```bash
npm i sharp            # thumbnail, resize, MessageBuilder Toolkit.resize
npm i fluent-ffmpeg    # frame preview video, MessageBuilder Toolkit.getMp4Preview
```

Media handling uses whichever image library it can find, in this order:

| Package | Used for |
|---|---|
| `sharp` | first choice, fastest |
| `@napi-rs/image` | fallback |
| `jimp` | pure-JS fallback, no native build |

Sending plain text, buttons, polls, channels, and AI Rich messages does not need any of them. Sending media without all three throws `No image processing library available`; calling `Toolkit.resize` or `Toolkit.getMp4Preview` without the relevant package throws a message telling you what to install.

Check at runtime before relying on one of them:

```js
import { hasOptionalMedia } from 'zahan-baileys'

await hasOptionalMedia('sharp')          // false when it is not installed
await hasOptionalMedia('fluent-ffmpeg')
```

---

## 📥 Imports

```js
import makeWASocket from 'zahan-baileys'
```

Importing additional utilities:

```js
import makeWASocket, {
  useMultiFileAuthState,
  DisconnectReason,
  Button,
  ButtonV2,
  Carousel,
  AIRich,
  Toolkit,
  MessageBuilder,
  MB
} from 'zahan-baileys'
```

> [!NOTE]
> MessageBuilder is integrated. You do not need to install `baileys-mbuilder` separately.

---

### TypeScript

The package ships hand-maintained declarations for the socket, the builders, and the message content. `AnyMessageContent`, `SendMessageOptions`, `ContactCheckResult`, `SendQueueStats`, and the session-backup options are real types now, so a typo such as `aiLabel` vs `ai_lable` is caught at build time:

```ts
import makeWASocket, { type AnyMessageContent, type SendMessageOptions } from 'zahan-baileys'

const content: AnyMessageContent = { text: 'hello', aiLabel: true }
const options: SendMessageOptions = { quoted: quotedMessage, skipRateLimit: true }

await sock.sendMessage(jid, content, options)
await sock.downloadMedia(msg, 'buffer', { startByte: 0 })
```

The declarations are tested with `npm run test:types` (`tsc --noEmit`), so keep that in CI next to `npm test`.

---

## 🚀 Basic Connection

```js
import makeWASocket, {
  useMultiFileAuthState,
  DisconnectReason
} from 'zahan-baileys'
import pino from 'pino'

async function startSock() {
  const { state, saveCreds } = await useMultiFileAuthState('./session')

  const sock = makeWASocket({
    auth: state,
    logger: pino({ level: 'silent' })
  })

  sock.ev.on('creds.update', saveCreds)

  sock.ev.on('connection.update', ({ connection, lastDisconnect }) => {
    if (connection === 'open') {
      console.log('WhatsApp connected')
    }

    if (connection === 'close') {
      const statusCode = lastDisconnect?.error?.output?.statusCode
      const shouldReconnect = statusCode !== DisconnectReason.loggedOut

      if (shouldReconnect) {
        startSock()
      } else {
        console.log('Session logged out')
      }
    }
  })

  return sock
}

startSock()
```

### Retry and Pairing Options

Pass `retryRequestDelayMs`, `maxMsgRetryCount`, and `connectTimeoutMs` to tune reconnects. Set `printQRInTerminal: true` when you want a QR code instead of a pairing code. `markOnlineOnConnect: false` keeps the socket from announcing presence as soon as it opens.

### Socket Options

Other useful options include `auth`, `logger`, `browser`, `version`, `getMessage`, `shouldSyncHistoryMessage`, `patchMessageBeforeSending`, `cachedGroupMetadata`, `userDevicesCache`, `sessionRecovery`, `linkPreviewImageThumbnailWidth`, and `generateHighQualityLinkPreview`.

### AnchorGuard (anti-crash / anti-ban)

The optional AnchorGuard package guards against crashes caused by malformed stanzas and helps avoid behaviour that gets accounts banned:

```bash
npm install @rexxhayanasi/elaina-anchorguard
```

```js
const sock = makeWASocket({
  auth: state,
  AnchorGuard: true,
  AnchorGuardConfig: {
    autoDelete: true,
    blockOnBug: true,
    revokeForEveryoneIfAdmin: true,
    kickOnBug: true,
    burstThreshold: 2,
    guardGroupAdds: true,
    metaAiNumbers: true,
    addWatchlist: []
  }
})
```

---

## 💾 Session Storage

Always persist credentials — without it you have to pair again on every restart:

```js
sock.ev.on('creds.update', saveCreds)
```

### Multi-file (default)

```js
import { useMultiFileAuthState } from 'zahan-baileys'

const { state, saveCreds } = await useMultiFileAuthState('./session')
```

### Single file

```js
import { useSingleFileAuthState } from 'zahan-baileys'

const { state, saveCreds } = await useSingleFileAuthState('./session.json')
```

### Encrypted session (recommended for any number you keep)

A session file is a password: anyone who reads `creds.json` can act as the account without a QR scan. Seal it at rest:

```js
import { createAuthVault, useMultiFileAuthState } from 'zahan-baileys'

const vault = await createAuthVault({ secret: process.env.SESSION_SECRET })
const { state, saveCreds } = await useMultiFileAuthState('./session', { vault })
```

Every record is encrypted with AES-256-GCM, the key is derived from the secret with scrypt, and the record name is authenticated as additional data — a stolen file cannot be moved into another key slot, and an edited byte is rejected instead of decrypted.

The same options work on every backend:

```js
await useSingleFileAuthState('./session.json', { secret: process.env.SESSION_SECRET })
await useSqliteAuthState({ dbPath: './session.db', secret: process.env.SESSION_SECRET })
await usePostgresAuthState({ connectionString: process.env.DATABASE_URL, secret: process.env.SESSION_SECRET })
await useMySQLAuthState({ uri: process.env.MYSQL_URL, secret: process.env.SESSION_SECRET })
await useMongoAuthState({ uri: process.env.MONGO_URL, secret: process.env.SESSION_SECRET })
await useRedisAuthState({ uri: process.env.REDIS_URL, secret: process.env.SESSION_SECRET })
```

Pass a passphrase of at least 16 characters, or a 32-byte `Buffer` from a secret manager. Keep it out of the repository and out of the session folder: lose it and you pair again, change it and you re-seal the session. Existing plaintext records are never accepted silently — see [Account Security](#-account-security) for the one-time migration.

### SQLite

```bash
npm i better-sqlite3
```

```js
import { useSqliteAuthState } from 'zahan-baileys'

const { state, saveCreds } = await useSqliteAuthState({ dbPath: './session.db' })
```

You can also pass an existing `better-sqlite3` database instance:

```js
import Database from 'better-sqlite3'

const database = new Database('./bot.db')
const { state, saveCreds } = await useSqliteAuthState({ database })
```

### PostgreSQL, MySQL, MongoDB, Redis

Install the driver for the database you want:

```bash
npm i pg        # PostgreSQL
npm i mysql2    # MySQL or MariaDB
npm i mongodb   # MongoDB
npm i ioredis   # Redis (node-redis works too)
```

Then build the auth state from a pool/client:

```js
import {
    usePostgresAuthState,
    useMySQLAuthState,
    useMongoAuthState,
    useRedisAuthState
} from 'zahan-baileys'

const { state, saveCreds } = await usePostgresAuthState({
    connectionString: 'postgres://user:pass@localhost:5432/bot'
})

const { state, saveCreds } = await useMySQLAuthState({
    uri: 'mysql://user:pass@localhost:3306/bot'
})

const { state, saveCreds } = await useMongoAuthState({
    uri: 'mongodb://localhost:27017',
    dbName: 'bot'
})

const { state, saveCreds } = await useRedisAuthState({
    uri: 'redis://localhost:6379'
})
```

With PostgreSQL, for example:

```js
import { Pool } from 'pg'

const pool = new Pool({ connectionString: process.env.DATABASE_URL })
const { state, saveCreds } = await usePostgresAuthState({ pool, session: 'sales-bot' })
```

### NekoDB

```js
import { useNekoDBAuth } from 'zahan-baileys'

const { state, saveCreds } = await useNekoDBAuth(db)
```

The first argument must be a connected NekoDB instance; the collection defaults to `baileys_zahan_auth`. Pass a second argument to keep several sessions in one database:

```js
const { state, saveCreds } = await useNekoDBAuth(db, 'my_sessions')
```

### Moving a session to another host

`exportSession` seals the credentials and every signal key into one string, and `restoreSession` writes it back into a fresh auth state, so a panel or a new server can come up without pairing again:

```js
import { useMultiFileAuthState, exportSession, restoreSession } from 'zahan-baileys'

const { state } = await useMultiFileAuthState('session')
const blob = await exportSession(state, { secret: process.env.SESSION_SECRET })
await writeFile('session.zsess', blob)

// on the other host
const fresh = await useMultiFileAuthState('session')
const result = await restoreSession(fresh.state, blob, { secret: process.env.SESSION_SECRET })
// { creds: true, types: ['pre-key', 'session', ...], keyCount: 214, missing: [] }
```

The blob starts with `zsess1.` and is sealed with the same AES-256-GCM + scrypt envelope as the session vault, so a leaked backup is useless without the secret. Key types the backend cannot enumerate are listed in `missing` instead of being dropped silently. `sessionBackupFingerprint(blob)` returns a 16-character id you can log to tell two backups apart.

### Caching Signal Keys

Every backend reads keys from disk or the database on each decryption. Wrapping the key store in a cache removes that round trip:

```js
import makeWASocket, { makeCacheableSignalKeyStore, useMultiFileAuthState } from 'zahan-baileys'
import pino from 'pino'

const logger = pino({ level: 'silent' })
const { state, saveCreds } = await useMultiFileAuthState('./session')

const sock = makeWASocket({
  auth: {
    creds: state.creds,
    keys: makeCacheableSignalKeyStore(state.keys, logger)
  },
  logger
})
```

### Storing Chats and Messages

`makeInMemoryStore` keeps chats, contacts, and messages in memory and binds itself to the socket event stream:

```js
import { makeInMemoryStore } from 'zahan-baileys'

const store = makeInMemoryStore({ logger })
store.readFromFile('./store.json')
setInterval(() => store.writeToFile('./store.json'), 10_000)

const sock = makeWASocket({
  auth: state,
  logger,
  getMessage: async (key) => (await store.loadMessage(key.remoteJid, key.id))?.message
})

store.bind(sock.ev)
```

---

## 🩹 Instant Bad MAC Recovery & Multi-Session Handling

### What "Bad MAC" means

A `Bad MAC` / `Invalid message` failure means the Signal session stored for a device no longer matches the session the other side is using. The usual symptom is a message that stays as an encrypted placeholder, or a `receipt type="retry"` with `error="7"` that keeps coming back. Retrying with the same (stale) session cannot fix it.

`zahan-baileys` now recovers **on the first occurrence**, without waiting for `maxMsgRetryCount`, the old `retryCount > 1` gate, or the one-hour session-recreation cooldown:

1. Classifies the failure from the retry receipt (`error` codes 2, 3, 4, 7, 8, 9) or from the decryption stub text (`Bad MAC`, `Invalid message`, `MAC verification failed`).
2. Purges **every** related Signal session in one key-store write: the exact device JID, the bare user JID, all devices from `device-list`, the PN ↔ LID counterpart, and any stored session address whose user matches. Group sender keys and `sender-key-memory` for that group are cleared too, so the next send redistributes the key.
3. Resets retry counters, cached recent messages, base-key checks, pending phone requests and the device cache for that user.
4. Fetches fresh key bundles with `assertSessions(..., true)` in **one** stanza for all affected devices, and includes our own pre-keys in the retry receipt so the peer can build a new session immediately.
5. Emits `session.recovery` and exposes counters through `sock.sessionRecoveryStats()`.

Concurrent recoveries for the same user are coalesced into one purge, and `recoverSessions()` batches several users into a single key-store write and a single bundle query. That is what keeps hundreds of sessions cheap.

### Configuration

```js
const sock = makeWASocket({
  auth: state,
  sessionRecovery: {
    enabled: true,              // set false to disable every automatic recovery
    autoRecoverMacErrors: true, // retry receipts and decryption stubs
    purgeRelatedSessions: true, // PN, LID, all known devices
    refreshSessions: true,      // fetch fresh key bundles after the purge
    purgeSenderKeys: true,      // clear group sender keys / sender-key-memory
    purgeIdentityKeys: false,   // opt in only if identity changes are also broken
    emitEvents: true,           // session.recovery
    cooldownMs: 1500,           // suppresses duplicate auto recoveries in a burst
    maxRefreshJids: 32          // cap devices per bundle query
  }
})
```

Partial objects are merged with the defaults, so `{ sessionRecovery: { purgeIdentityKeys: true } }` is enough. `sessionRecovery: false` disables automatic recovery; `force: true` on a manual call still works.

### Manual recovery and observability

```js
const result = await sock.recoverSession('94770000000:12@s.whatsapp.net', {
  reason: 'support ticket 481',
  refreshSessions: true,
  purgeSenderKeys: true,
  force: true
})
// result.purged.sessions -> all deleted Signal addresses
// result.refreshed       -> whether fresh bundles were fetched

const batch = await sock.recoverSessions(
  ['94770000000@s.whatsapp.net', '94771111111@s.whatsapp.net'],
  { reason: 'scheduled maintenance' }
)

sock.ev.on('session.recovery', ({ jids, code, reason, results, purgedSessions, refreshed }) => {
  console.log({ jids, code, reason, purgedSessions, refreshed, results })
})

console.log(sock.sessionRecoveryStats())
```

Lower-level helpers are exported too: `classifyRetryError`, `isMacErrorText`, `normalizeSessionRecovery`, `collectRecoveryTargets`, `makeSessionRecovery`, `MAC_ERROR_CODES`, and `SESSION_RECOVERY_CODES`.

### Running many accounts in one process

`createSessionManager` keeps each account's auth state, retry manager and per-account device cache isolated, while sharing one bounded connect queue, one event-fanout registration, one coalesced group-metadata cache, serialised credential saves and one exponential-backoff reconnect policy. The shared group cache is enabled by default: a command or group send in any session fetches metadata once, other sessions reuse it, stale entries are returned immediately while refreshed in the background, and `groups.update` / `group-participants.update` invalidate the affected JID. Set `groupMetadataCache: false` to opt out, or tune it with `{ ttlMs, staleMs, maxEntries }`.

```js
import { createSessionManager, useMultiFileAuthState } from 'zahan-baileys'

const manager = createSessionManager({
  concurrency: 4,                    // at most 4 sockets connecting at once
  autoSaveCreds: true,               // serialises saveCreds per account
  groupMetadataCache: { ttlMs: 30_000, staleMs: 300_000, maxEntries: 1000 },
  reconnect: {
    maxAttempts: 10,
    baseDelayMs: 1000,
    maxDelayMs: 60_000,
    jitter: 0.2
  },
  hooks: {
    onError: (id, err, phase) => console.error(id, phase, err),
    onRecovery: (id, payload) => console.log(id, 'recovered', payload.purgedSessions)
  }
})

const off = manager.on('messages.upsert', (id, payload) => {
  console.log(id, payload.messages.length) // one handler for current and future sessions
})

for (const id of ['sales', 'support', 'alerts']) {
  const { state, saveCreds } = await useMultiFileAuthState(`./sessions/${id}`)
  await manager.add(id, { auth: state, saveCreds })
}

console.log(manager.stats())
console.log(manager.stats().groupMetadataCache) // hits, misses, stale hits, entries
console.log(manager.list())                 // per-account state, attempts, user, socket
manager.invalidateGroupMetadata('120363...@g.us') // force a fresh lookup after a manual change
await manager.recoverAll(['94770000000@s.whatsapp.net'])
await manager.restart('sales')
await manager.remove('alerts')
off()                                      // stop the shared event handler
await manager.shutdown()                    // also clears every reconnect timer
```

`401` / `403` / `419` closes are treated as logged out and are never reconnected. A successful `open` resets the backoff counter. `stop()` bumps a generation counter and detaches only the manager's own listeners, so a late `close` from an old socket cannot schedule a reconnect or double-save credentials.

Per-account **pause/resume** and **health** round out the lifecycle:

```js
await manager.pause('sales')        // closes the socket, suppresses reconnects, keeps registration
await manager.health('sales')       // { state: 'paused', paused, errors, resources: null, ... }
await manager.resume('sales')       // reconnects with a fresh backoff counter
await manager.healthAll()           // health snapshots for every session
```

`pause(id)` returns `false` when already paused, `resume(id)` returns `false` when not paused. A paused session ignores `connection.update` closes and never schedules a reconnect until resumed. `health()` merges the descriptor with a defensive per-session resource snapshot (`getResourceUsage`, performance stats, plugin stats, auto-backup stats — each `null` when unavailable or throwing), and every session accumulates an `errors` count.

Standalone building blocks: `makeMultiSessionManager`, `createConcurrencyLimiter`, `createSharedGroupMetadataCache`, `normalizeReconnectOptions`, and `reconnectDelay`.

---

## 🔐 Pairing Code

Log in without scanning a QR code:

```js
const phoneNumber = '6281234567890'

if (!state.creds.registered) {
  const code = await sock.requestPairingCode(phoneNumber)
  console.log('Pairing code:', code)
}
```

The number is normalised before use, so local formatting also works:

```js
await sock.requestPairingCode('081234567890')
// Boom 400: phoneNumber must be in international format:
// country code then national number, digits only
```

### The Request Is Server-Confirmed

`requestPairingCode` resolves only after WhatsApp's server confirms the registration, so a returned code is a real, usable code:

```js
try {
  const code = await sock.requestPairingCode(phoneNumber)
  console.log('Pairing code:', code)
} catch (error) {
  console.log(error.message)   // e.g. rate-overlimit, not-allowed
  console.log(error.data)      // e.g. 429
}
```

### One Code at a Time

A second request while one is pending is refused. Wait for the first code to expire or cancel it:

```js
try {
  await sock.requestPairingCode(phoneNumber)
} catch (error) {
  if (error.output?.statusCode === 409) {
    console.log('still pending, seconds left:', error.data.secondsLeft)
  }
}
```

```js
sock.cancelPairingCode()
const code = await sock.requestPairingCode(phoneNumber)
```

### Custom Pairing Code

Custom codes must be exactly 8 alphanumeric characters:

```js
const code = await sock.requestPairingCode(
  '6281234567890',
  'ZAHAN01'
)

console.log(code)
```

### Checking Pairing Without Touching a Running Bot

The helper script runs a single pairing request against a throwaway session directory:

```bash
node script/testpairing.js 6281234567890 --check-only
```

Use `--check-only` when logs may be visible to others; the code is never printed in that mode.

---

## 📩 Receiving Messages

`messages.upsert` fires for both live messages and history sync:

```js
sock.ev.on('messages.upsert', async ({ messages, type }) => {
  if (type !== 'notify') return

  const message = messages[0]
  if (!message?.message) return

  console.log('From:', message.key.remoteJid)
  console.log('Message:', message.message)
})
```

A minimal echo bot:

```js
sock.ev.on('messages.upsert', async ({ messages }) => {
  const m = messages[0]
  if (!m?.message) return

  const text =
    m.message.conversation ||
    m.message.extendedTextMessage?.text ||
    m.message.imageMessage?.caption ||
    m.message.videoMessage?.caption ||
    ''

  console.log(text)
})
```

---

## 📡 Events

All updates flow through `sock.ev`. You can also process events serially:

```js
sock.ev.process(async (events) => {
  if (events['messages.upsert']) { /* ... */ }
  if (events['connection.update']) { /* ... */ }
})
```

Important event groups:

- **Connection and credentials:** `connection.update`, `creds.update`, `messaging-history.set`, `connection.newMessageCount`.
- **Messages:** `messages.upsert`, `messages.update`, `messages.delete`, `messages.reaction`, `messages.sticker-reaction`, `messages.media-update`, `message-receipt.update`.
- **View once:** `viewonce.unavailable` when WhatsApp withholds a live view-once payload from this companion; `viewonce.retrieved` and `viewonce.failed` when the retrieval listener opens or cannot open a view-once message.
- **Chats and contacts:** `chats.upsert`, `chats.update`, `chats.delete`, `contacts.upsert`, `contacts.update`, `presence.update`.
- **Groups and communities:** `groups.upsert`, `groups.update`, `group-participants.update`, `group.join-request`, `communities.update`.
- **Channels:** `newsletter.reaction`, `newsletter.view`, `newsletter-participants.update`, `newsletter-settings.update`.
- **Calls and voice:** `call`, `call.offer`, `call.accept`, `call.terminate`, `voip.state`.
- **Session recovery:** `session.recovery` fires once per recovery batch with the purged addresses, the error code, and whether fresh key bundles were fetched.
- **Other:** `labels.edit`, `labels.association`, `blocklist.set`, `blocklist.update`, `lid-mapping.update`, `username.info`.

---

## 🪪 LID / PN / JID Addressing

WhatsApp now uses two kinds of address for the same account:

```text
6281234567890@s.whatsapp.net
123456789012345@lid
120363xxxxxxxxxx@g.us
123456789@newsletter
```

Use the `remoteJidAlt` / `senderAlt` fields when present, and never guess a phone number by swapping `@lid` for `@s.whatsapp.net`:

```js
const key = message.key

console.log('remoteJid:', key.remoteJid)
console.log('remoteJidAlt:', key.remoteJidAlt)
console.log('participant:', key.participant)
console.log('participantAlt:', key.participantAlt)
```

Addressing helpers:

```js
import { jidDecode, jidEncode, jidNormalizedUser } from 'zahan-baileys'

const normalized = jidNormalizedUser(jid)
const decoded = jidDecode(jid)

console.log(normalized)
console.log(decoded)
```

---

## 💬 Sending Messages

Everything is sent through `sock.sendMessage(jid, content, options)`.

### Text

```js
await sock.sendMessage(jid, {
  text: 'Greetings from Zahan 💜'
})
```

View-once text uses the extension wrapper:

```js
{ viewOnceMessageV2Extension: { message: { extendedTextMessage: { text, viewOnce: true } } } }
```

### AI label (business bot)

WhatsApp shows a small **AI** chip on a message when the sender is a bot, so the other side knows no human typed it. It is **off by default** and has to be enabled per socket or per message:

```js
const sock = makeWASocket({ auth, aiLabel: true })     // label every private-chat message
await sock.sendMessage(jid, { text: 'Your order ships tomorrow.' })

await sock.sendMessage(jid, { text: 'an AI answer', aiLabel: true })   // or one message at a time
await sock.sendAiMessage(jid, { text: 'Your order ships tomorrow.' })  // always labelled
await sock.sendBizBotMessage(jid, { image, caption: 'Here is the photo' })

await sock.sendMessage(jid, { text: 'typed by a human' }, { aiLabel: false })  // opt out again
```

`aiLabel` adds a `<bot biz_bot="1"/>` node to the outgoing stanza and writes the AI support payload into `messageContextInfo` — exactly what WhatsApp Web sends for a business AI answer. The older `ai: true` spelling is still accepted, and a message that already carries the node never gets a second one.

> **Keep it off unless the number really is a WhatsApp Business AI/bot account.** The marker tells WhatsApp a business bot wrote the message; on a personal number the server can silently drop or hide labelled messages in private chats, which looks like the bot never replied even though `sendMessage` resolved. Groups are unaffected either way, so a group bot can keep working while private replies vanish — that is the symptom to watch for.

- **Private chats only** (PN or LID). Groups, status, and channels never carry the label, and asking for it there is a no-op, so a shared send helper that always sets `aiLabel: true` cannot break a group command. Use `supportsAiLabel(jid)` when you need to know, or `assertAiLabelSupported(jid)` if you would rather get the `400`.
- Works through `relayMessage` and the builders as well:

```js
await sock.relayMessage(jid, message, { messageId, aiLabel: true })
await new Button(sock).setBody('Pick one').addButton('Yes', 'yes').send(jid, { aiLabel: true })
```

- **Only label content a bot actually wrote.** The chip is a statement to the recipient; send human-typed replies with `aiLabel: false`, or disable it on the socket and enable it per message instead.
- The label is stanza metadata. It says the sender is a bot; it does not mark a photo or video as AI-generated. For that, set media provenance in the context info:

```js
await sock.sendMessage(jid, {
  image: { url: './generated.png' },
  caption: 'Made with an image model',
  contextInfo: {
    aiProvenance: {
      c2PaMetadata: { createdWithGenAi: true },
      iptcMetadata: { createdWithGenAi: true }
    }
  }
})
```

### Sending rate limit

Sending in bursts is what gets a fresh number banned fastest. Turn on the built-in per-chat queue and let it space the sends:

```js
const sock = makeWASocket({
  auth,
  sendRateLimit: {
    perChatMs: 1500,      // one more message per chat every 1.5s after the burst
    burst: 3,             // the first three go out immediately
    jitter: 250,          // up to 250ms of extra randomness
    maxQueue: 200,        // reject with 429 instead of growing forever
    simulateTyping: true  // 'composing' presence + a short pause before each send
  }
})

await sock.sendMessage(jid, { text: 'one' })
await sock.sendMessage(jid, { text: 'two' }, { skipRateLimit: true })   // urgent, bypass the queue

sock.sendQueueStats()      // { chats, queued, sent, delayed, rejected, perChatMs, ... }
await sock.flushSendQueue()   // flush the queue on shutdown
```

The queue is per chat, so a busy group never delays a private reply. `sendRateLimit: true` uses the defaults, and the limiter stays off unless you ask for it.

### Mentions (people and groups)

```js
await sock.sendMessage(jid, {
  text: 'Hello @628123456789',
  mentions: ['628123456789@s.whatsapp.net']
})
```

Group mentions are injected automatically for `@everyone`-style tokens:

```js
await sock.sendMessage(jid, {
  text: 'Check out this group',
  groupMentions: [{ groupJid: '120363XXXXXXXXXXXX@g.us', groupSubject: 'Group Name' }]
})
```

### Forwarded from a Channel

Add a `forwardedNewsletter` attribution so the message carries the channel card:

```js
await sock.sendMessage(jid, {
  text: 'Reposted from a channel',
  forwardedNewsletter: {
    newsletterJid: '120363XXXXXXXXXXXX@newsletter',
    serverMessageId: 42,
    newsletterName: 'Channel Name',
    contentType: 0
  }
})
```

### Image

```js
await sock.sendMessage(jid, {
  image: { url: 'https://example.com/image.jpg' },
  caption: 'Zahan Image'
})
```

### Video

```js
await sock.sendMessage(jid, {
  video: { url: 'https://example.com/video.mp4' },
  caption: 'Video Zahan'
})
```

### Document

```js
await sock.sendMessage(jid, {
  document: { url: 'https://example.com/file.pdf' },
  fileName: 'document.pdf',
  mimetype: 'application/pdf'
})
```

### Sound stickers

WhatsApp sound stickers contain both an animated or static WebP sticker and a short Ogg/Opus audio track in one native message. Send an existing pair with `sendSoundSticker`, or let the helper convert a video (with an audio track) into both assets. Video conversion requires FFmpeg on `PATH` and clips are limited to ten seconds and 1 MiB per media asset.

```js
// Convert video → animated WebP + mono Opus → one native sound sticker
await sock.sendVideoSoundSticker(jid, { url: './funny-clip.mp4' }, {
  accessibilityLabel: 'Funny sound sticker',
  emojis: ['😂', '🔊'],
  maxDuration: 10,
  fps: 15,
  quality: 55
})

// Or provide already-prepared WebP and Ogg/Opus media
await sock.sendSoundSticker(jid, {
  sticker: { url: './sticker.webp' },
  audio: { url: './sound.ogg' },
  isAnimated: true,
  seconds: 4,
  accessibilityLabel: 'Meow'
})

// Download the sound embedded in a received sound sticker
const audio = await sock.downloadSoundStickerAudio(msg) // Buffer
const stream = await sock.downloadSoundStickerAudio(msg, 'stream')
```

The native audio field is preserved when the message is normalized. For caller-supplied Ogg/Opus, pass `seconds` if you already know its duration; otherwise the library attempts metadata detection. `sendMessage(jid, { soundSticker: { video, ... } })` is also supported.

### Sticker Reactions

React to any message in a 1:1 chat or group with a static or animated WebP sticker. Wire format follows WA Web `2.3000.1057574009`: a normal `stickerMessage` carrying `messageContextInfo.messageAssociation` with `associationType: 11` (`STICKER_ANNOTATION`) and `parentMessageKey`. WhatsApp Web parses sticker reactions itself but does not originate them (mobile clients do), so live server delivery has **not** been verified — see [EXPERIMENTAL.md](EXPERIMENTAL.md).

```js
// Helper: Buffer, file path, { url }, or stream
const reaction = await sock.sendStickerReaction(jid, msg, { url: './laugh.webp' })

// Same via sendMessage — `remoteJid` on `key` defaults to `jid`
await sock.sendMessage(jid, {
  stickerReact: {
    key: msg.key,
    sticker: { url: './fire.webp' },
    isAnimated: false,
    emojis: ['🔥'],
    accessibilityLabel: 'Fire sticker'
  }
})

// `react` with sticker media also works; `react: { key, text: '🔥' }` still sends an emoji reaction
await sock.sendMessage(jid, {
  react: { key: msg.key, sticker: { url: './party.webp' } }
})

// Reuse an already-received or uploaded sticker without re-uploading
const existingSticker = msg.message?.stickerMessage // or an IStickerMessage with directPath + mediaKey + hashes
if (existingSticker) {
  await sock.sendStickerReaction(jid, targetMsg, existingSticker)
}
```

- **Receiving:** `isRealMessage()` returns `false` for sticker reactions, so they don't become chat previews or unread counts. `processMessage` normalizes `parentMessageKey` (LID/PN and 1:1 `fromMe`) and emits `messages.sticker-reaction`:

  ```js
  sock.ev.on('messages.sticker-reaction', (updates) => {
    for (const { key, stickerReaction } of updates) {
      // key = parent message key; stickerReaction.key = this tap's own message key
      if (stickerReaction.revoked) console.log('Removed sticker from', key.id)
      else console.log('Sticker added:', stickerReaction.stickerMessage?.directPath)
    }
  })
  ```

- **Multiple per sender:** unlike emoji reactions, one user can attach several stickers (including duplicates) to the same message. Bookkeeping is keyed by each sticker reaction's own `key.id`, not by sender.
- **Helpers & bookkeeping:** `getStickerReaction(msgOrContent)` and `isStickerReactionMessage(msgOrContent)` unwrap future-proof and `lottieStickerMessage` wrappers. `updateMessageWithStickerReaction(parentMsg, stickerReaction)` maintains `parentMsg.stickerReactions` (plain JS array on the in-memory message, folded automatically by the event buffer and `makeInMemoryStore`).
- **Removing your sticker reaction:** revoke the sticker reaction message's **own** key via `{ delete: reaction.key }`, matching `WAWebRevoke.js` (`fromMe` + `sender_revoke` allowed outside the revoke window for `STICKER_ANNOTATION`):

  ```js
  await sock.sendMessage(jid, { delete: reaction.key })
  ```

- **Limitations:** not supported in newsletters or `status@broadcast`. Sticker media is not re-encoded — supply a valid `.webp` (animated WebP supported).

### Location

```js
await sock.sendMessage(jid, {
  location: {
    degreesLatitude: 6.927079,
    degreesLongitude: 79.861243,
    name: 'Colombo',
    address: 'Colombo, Sri Lanka'
  }
})
```

### Poll

```js
await sock.sendMessage(jid, {
  poll: {
    name: 'Choose one',
    values: ['Option A', 'Option B', 'Option C'],
    selectableCount: 1
  }
})
```

Poll options and multiple-answer behaviour:

```js
 await conn.sendMessage(jid, {
  poll: {
    name: 'Which one do you like?',
    values: [
  { name: 'Curry Rice', image: { url: global.zahan } },
  { name: 'Fried Rice', image: { url: global.zahan } }
],
    selectableCount: 1,
    hideVoter: true,
    endDate: new Date(Date.now() + 24 * 60 * 60 * 1000)
  }
})
```

Photo polls are gated client-side; use the helper to check whether a receiver can render one:

```text
isPhotoPollReceiverEnabled(msg) =
  isNewsletterMsg({ from: msg.from, to: msg.to }) && isNewsletterPhotoPollsReceiverEnabled()
```

---

## 📰 External Ad Reply

A message can carry the card that WhatsApp shows when someone clicks a Click-to-WhatsApp ad:

```js
await sock.sendMessage(jid, {
  text: 'Zahan Baileys',
  contextInfo: {
    externalAdReply: {
      title: 'Zahan Baileys',
      body: 'Library WhatsApp Multi-Device modern',
      mediaType: 1,
      thumbnailUrl: 'https://example.com/zahan.jpg',
      sourceUrl: 'https://www.npmjs.com/package/zahan-baileys',
      renderLargerThumbnail: true,
      showAdAttribution: false
    }
  }
})
```

```js
await sock.sendMessage(jid, {
  text: 'Zahan Baileys',
  externalAdReply: {
    title: 'Zahan Baileys',
    body: 'Library WhatsApp Multi-Device modern',
    thumbnail: await fs.promises.readFile('./cover.jpg'),
    url: 'https://www.npmjs.com/package/zahan-baileys',
    largeThumbnail: true
  }
})
```

### Why the Card May Not Appear at All

The client only renders the card when the ad context resolves on the receiving side:

```js
if (!isSMB() && !getIsSentByMe(t) && r != null
    && getABPropConfigValue("ctwa_suppress_message_with_external_ad_reply_consumer_db_level_enabled"))
  throw new MessageValidationError("This is a spam message sent to consumer number with externalAdReply", INVALID_MESSAGE)
```

### Click-to-WhatsApp: the Shape Actually Sent When an Ad Is Clicked

```js
import { proto } from 'zahan-baileys'

await sock.sendMessage(jid, {
  text: 'Hello, I have a question about your promotion',
  contextInfo: {
    conversionSource: 'FB_Ads',
    conversionData: Buffer.from('120210000000000000'),
    conversionDelaySeconds: 3,
    externalAdReply: {
      sourceType: 'ad',
      sourceId: '120210000000000000',
      sourceUrl: 'https://fb.me/1a2b3c4d5e',
      sourceApp: 'facebook',
      ctwaClid: 'AbQ1kZ8xR2mNpL7vT0yUwE',
      title: '50% off every item',
      body: 'Valid until the end of the month',
      mediaType: proto.ContextInfo.ExternalAdReplyInfo.MediaType.IMAGE,
      thumbnailUrl: 'https://example.com/promo.jpg',
      renderLargerThumbnail: true,
      showAdAttribution: true,
      containsAutoReply: true,
      automatedGreetingMessageShown: true,
      greetingMessageBody: 'Hello, I have a question about your promotion',
      ctaPayload: 'promo_bulan_ini',
      adType: proto.ContextInfo.ExternalAdReplyInfo.AdType.CTWA,
      containsCtwaFlowsAutoLabel: true
    }
  }
})
```

### The Card and the "via ad" Label Are Two Different Things

```js
n.alwaysShowAdAttribution = contextInfo.alwaysShowAdAttribution
n.conversionSource        = contextInfo.conversionSource
n.conversionDelaySeconds  = contextInfo.conversionDelaySeconds
n.conversionData          = ctwaSignals != null && ctwaPayload != null ? ctwaPayload : conversionData
const d = contextInfo.externalAdReply
if (d != null) {
  n.sourceUrl = d.sourceUrl, n.title = d.title, n.description = d.body
  n.thumbnail = decodeBytes(d.thumbnail), n.thumbnailUrl = d.thumbnailUrl
  n.mediaType = d.mediaType, n.mediaUrl = d.mediaUrl
  n.isSuspiciousLink = findLink(d.sourceUrl).suspiciousCharacters.size > 0
  // then sourceApp, and greetingMessageBody / automatedGreetingMessageShown / ctaPayload
  // only when isWamoAGMIntegrationEnabled(d.sourceApp)
}
```

```js
if (ctwaContext == null
    || ctwaContext.sourceUrl == null
    || ctwaContext.mediaType === MediaType.NONE
    || (ctwaContext.adContextPreviewDismissed === true && isHideAdContextIfSoftDismissed()))
  return null
```

### Never Set `alwaysShowAdAttribution` from a Bot

```js
function D(msg) {
  const n = msg.ctwaContext?.alwaysShowAdAttribution
  if (!isSMB() && !isMeAccount(getSender(msg)) && n === true)
    throw new MessageValidationError("This is a spam message sent to consumer number with 'Message Via Ad' header", INVALID_MESSAGE)
}
```

---

## 🖼️ Rich Link Cards

A large link preview card can be attached to any text message, even when the body itself has no link:

```js
await sock.sendMessage(jid, {
  richLink: {
    text: 'listen to this',
    url: 'https://example.com/track',
    title: 'Song Title',
    description: 'Singer',
    image: { url: './cover.jpg' }
  }
})
```

The client decides whether a preview is large from the thumbnail it receives:

```js
var n = !!(e.thumbnailDirectPath || e.thumbnailHQ) && e.thumbnailHeight != null && e.thumbnailWidth != null;
if (!n) return false;
```

You can also pass a fully-built preview object:

```js
await sock.sendMessage(jid, {
  text: 'see https://example.com/a',
  linkPreview: {
    'matched-text': 'https://example.com/a',
    title: 'Title',
    description: 'Description',
    image: { url: './cover.jpg' }
  }
})
```

Or a small card, with the link omitted from the body:

```js
await sock.sendMessage(jid, {
  text: 'no link here',
  linkPreview: {
    'matched-text': 'https://example.com',
    title: 'Title',
    description: 'Description',
    image: { url: './cover.jpg' }
  }
})
```

The client decides whether a message carries a preview through `isUrlExtendedTextMessage` — that is, `!!matchedText || !!description || !!title`. The message body is never inspected. A large card needs an `upload` function (the socket provides one) and an image library to scale the thumbnail.

---

## 🧱 Integrated MessageBuilder

MessageBuilder ships inside `zahan-baileys`.

### One Import, the Entire Builder

The builder surface spans more than two hundred names across four modules. `MB` (long form: `MessageBuilder`) carries all of them — the builder classes, section and item factories, enums, native-flow checkers, and signature helpers:

```js
import { MB } from 'zahan-baileys'

await new MB.Button(sock)
  .setTitle('Zahan Menu')
  .addReply('Ping', 'ping')
  .send(jid)

const rich = new MB.AIRich(sock)
rich.addText('*Report*')
rich.addSection(MB.dividerSection())
rich.addSection(MB.taskSection({ taskId: 'job-1', title: 'Rendering', status: MB.TaskStatus.RUNNING }))
await rich.send(jid)

MB.checkNativeFlowButtons([{ name: 'single_select' }])
```

The long import list still works and nothing is deprecated:

```js
import {
  Button,
  ButtonV2,
  Carousel,
  AIRich,
  Toolkit,
  MessageBuilder,
  MB,
  MESSAGE_BUILDER_VERSION,
  AIRichError,
  ItemNotFoundError,
  DuplicateIdError,
  InvalidTargetError,
  ContentValidationError
} from 'zahan-baileys'
```

---

## 💸 Split Payment and Reminders

Both render as their own bubble on Android. Amounts are human numbers — the wire value is scaled by `offset` (default 1000), so passing a pre-scaled number produces a bill a thousand times too large.

```js
import { SplitPaymentStatus, ReminderFrequency } from 'zahan-baileys'

await sock.sendMessage(jid, {
  splitPayment: {
    splitId: 'dinner-01',
    total: 150000,
    currency: 'IDR',
    description: 'Dinner together',
    requesterJid: '628xxxx@s.whatsapp.net',
    participants: [
      { jid: '6281xxxx@s.whatsapp.net', amount: 50000 },
      { jid: '6282xxxx@s.whatsapp.net', amount: 100000, status: SplitPaymentStatus.PAID }
    ]
  }
})

await sock.sendMessage(jid, {
  splitPaymentUpdate: { splitId: 'dinner-01', participantJid: '6281xxxx@s.whatsapp.net' }
})

await sock.sendMessage(jid, {
  paymentReminder: {
    reminderId: 'rent-01',
    description: 'Monthly rent',
    amount: 500000,
    currency: 'IDR',
    frequency: ReminderFrequency.MONTHLY
  }
})
```

`splitId` is required and is referenced by update messages. Participants default to `PENDING`, and `createdAt` is stamped for you. Reminders default to `ACTIVE` and accept `WEEKLY`, `BI_WEEKLY`, `MONTHLY`, or `QUARTERLY`. Read them back with `readSplitPayment(msg)`, `readPaymentReminder(msg)`, `money(amount, code)`, and `readMoney(value)`.

These are ordinary messages sent by your own account. They do **not** move money and are not network-enforced payment requests — treat the split card as a note.

For real WhatsApp payment flow messages (request/pay/decline/cancel/invite with the required `messageSecret`), see [Payment messages and chat themes](docs/en/payments-and-themes.md):

```js
await sock.requestPayment(jid, { amount: 2500, currency: 'LKR', note: 'for the hosting bill' })
await sock.sendPayment(jid, { requestMessageKey, note: 'thanks' })
```

---

## 📊 Link Preview Style in Status

`statusLinkPreviewMetadata` sits next to the text at the top of the message and tells status which link preview style to draw:

```js
await sock.sendMessage('status@broadcast', {
  text: 'read this https://example.com/article',
  statusLinkPreview: { style: 1 }
})
```

The client does not publish names for these values, so the number is passed through as-is rather than inventing an enum. Negative or non-integer styles are rejected.

---

## 🎬 Reading Social Link Previews

When a Meta client sends a preview for a reel or post, it adds extra nodes next to the usual title and thumbnail. `readSocialPreview(msg)` pulls them back out:

```js
import { readSocialPreview } from 'zahan-baileys'

sock.ev.on('messages.upsert', ({ messages }) => {
  for (const msg of messages) {
    const social = readSocialPreview(msg)
    if (social) console.log(social.postType, social.videoUrl, social.endCards)
  }
})
```

There is deliberately **no sender-side recipe here**. `socialPreview` and `videoEndCard` still encode correctly, but no observed client renders them from a message you send, so documenting them as a way to build a card would be documenting an empty message. For a card that really renders, use [Rich Link Cards](#-rich-link-cards) or the `linkPreview` option on a plain text message.

---

## 🔘 Buttons, Lists, Carousels

### Quick Reply + URL + Copy

```js
import { MB } from 'zahan-baileys'

const message = new MB.Button(sock)
  .setTitle('Zahan Menu')
  .setBody('Choose one of the options below.')
  .setFooter('zahan-baileys')
  .addReply('Ping', 'ping')
  .addUrl('Open Website', 'https://example.com')
  .addCopy('Copy Code', 'ZAHAN2026')

await message.send(jid)
```

### Button with an Image

```js
const message = new MB.Button(sock)
  .setImage('https://example.com/zahan.jpg')
  .setTitle('Zahan')
  .setBody('Interactive message with an image header.')
  .setFooter('Powered by Zahan Baileys')
  .addReply('Menu', 'menu')
  .addUrl('Website', 'https://example.com')

await message.send(jid)
```

### Button Helper Reference

```js
.addReply(displayText, id)
.addUrl(displayText, url)
.addCopy(displayText, copyCode)
.addCall(displayText, id)
.addReminder(displayText, id)
.addCancelReminder(displayText, id)
.addAddress(displayText, id)
.addLocation(options)
.addSelection(title, options)
.addButton(name, params)
```

```js
.setTitle(text)
.setSubtitle(text)
.setBody(text)
.setFooter(text)
.setImage(urlOrBuffer)
.setVideo(urlOrBuffer)
.setDocument(urlOrBuffer)
.setMedia(object)
.setContextInfo(object)
.addPayload(object)
.clearButtons()
.setParams(object)
.build(jid)
.send(jid)
```

### Selection / List

```js
const list = new MB.Button(sock)
  .setTitle('Zahan Menu')
  .setBody('Choose one menu item.')
  .setFooter('Zahan Baileys')
  .addSelection('Open Menu')
  .makeSection('Main Menu')
  .makeRow('', 'Profile', 'Open the profile menu', 'profile')
  .makeRow('', 'Settings', 'Open the settings menu', 'settings')
  .makeSection('More')
  .makeRow('', 'About', 'About this bot', 'about')

await list.send(jid)
```

### Native Flow Support

```js
import { MB } from 'zahan-baileys'

MB.checkNativeFlowButtons([{ name: 'single_select' }])
// { ok: false, unsupported: ['single_select'], problems: ['"single_select" is not a native flow WhatsApp Web or iOS can render, only Android shows it'] }

MB.isWebSupportedButtonName('quick_reply')  // true
```

### ButtonV2

```js
import { MB } from 'zahan-baileys'

const message = new MB.ButtonV2(sock)
  .setTitle('Zahan')
  .setSubtitle('WhatsApp Bot')
  .setBody('Choose one action.')
  .setFooter('Zahan Baileys')
  .setThumbnail('https://example.com/zahan.jpg')
  .addButton('Menu', 'menu')
  .addButton('Ping', 'ping')

await message.send(jid)
```

### Carousel

```js
import { MB } from 'zahan-baileys'

const card1 = await new MB.Button(sock)
  .setImage('https://example.com/card1.jpg')
  .setBody('First card')
  .addReply('Choose', 'card_1')
  .toCard()

const card2 = await new MB.Button(sock)
  .setImage('https://example.com/card2.jpg')
  .setBody('Second card')
  .addUrl('Open', 'https://example.com')
  .toCard()

const carousel = new MB.Carousel(sock)
  .setBody('Choose one of the cards below.')
  .setFooter('Zahan Carousel')
  .addCard([card1, card2])

await carousel.send(jid)
```

---

## 🤖 AIRich

`AIRich` builds rich responses made of sections. Start with a title, add sections, then send:

```js
import { MB } from 'zahan-baileys'

const rich = new MB.AIRich(sock)
rich.addText('Hello')
await rich.send(jid)
```

### Text + Code + Table

```js
import { MB } from 'zahan-baileys'

const rich = new MB.AIRich(sock)
  .setTitle('Zahan AI')
  .setFooter('Made with AIRich')
  .addText('Hello! This is a rich response.')
  .addCode('javascript', `console.log('Hello Zahan')`)
  .addTable([
    ['Feature', 'Status'],
    ['Button', 'Available'],
    ['Carousel', 'Available'],
    ['AIRich', 'Experimental']
  ])
  .addSuggest(['View menu', 'Help me', 'About Zahan'])

await rich.send(jid)
```

### Why a Card May Not Appear at All

Rich responses are gated client-side:

```js
: n && o("WAWebBotBaseGating").isRichResponseForwardReceivingEnabled() ? n : u || null
```

### Why Only the Title Appears

```js
const msg = await rich.send(jid)                          // auto: proof omitted
msg.aiVerification   // 'omitted'   = no proof, status UNKNOWN (default)
                     // 'placeholder' = fake proof, status FAILED (opt-in)
                     // 'preserved'   = genuine Meta signature, status VALID
```

Section factories must produce a valid `__typename`; the builder stamps missing ones before sending:

```js
.addText(text)
.addCode(language, code)
.addTable(rows)
.addSource(sources)
.addReels(items)
.addImage(imageUrl, options)
.addVideo(videoUrl, options)
.addProduct(data)
.addPost(data)
.addTip(text)
.addSuggest(suggestion, options)
.addFOAText(text)
.addMetadata(text)
.addWidget(data, options)
.addFooterAction(data, options)
.addSection(section)
.addSubmessage(submessage)
```

### What Can Be Mixed With What

Top-level content keys are mutually exclusive:

```js
proto.Message.encode({ richResponseMessage, interactiveMessage }).finish()
// keys on the wire : interactiveMessage, richResponseMessage
// getContentType() : interactiveMessage        <- the rich response is ignored
```

Inside `interactiveMessage`, three slots participate and compete:

```js
InteractiveMessageType = { NATIVE_FLOW: 'nativeFlowMessage', SHOPS_STOREFRONT: 'shopStorefrontMessage', CAROUSEL: 'carouselMessage' }
getInteractiveMessageTypeForProto = f => members().find(t => fieldNameFor(t) in f)
```

```js
isSupportedInteractiveMessageVersion(type, payload) {
  const n = payload?.messageVersion
  if (n == null || type == null) return false
  switch (type) { case NATIVE_FLOW: return n <= 1; case SHOPS_STOREFRONT: return n <= 1; case CAROUSEL: return n <= 1 }
}
```

Button constraints decide which layout the client chooses:

```js
getBizNativeFlowName = ({ interactiveMessage: m }) => {
  const p = m?.nativeFlowMessage?.buttons
  if (p?.length > 0 && !buttonsViolateButtonImprovementsConstraints(p.map(b => ({ nativeFlowButton: b }))))
      return MB.getNativeFlowNameByButtonName(p[0].name)          // <- the only branch the bot reaches
  if (e.buttonsMessage?.buttons?.length === 1) return …          // legacy buttonsMessage
  const f = !(p?.length) && (body.text || header.title || footer.text || header.imageMessage) && !m?.shopStorefrontMessage
  if (f) return MIXED                                            // <- only when there is NO button
  // otherwise: undefined
}
```

```js
const QUICK_REPLY_LIMIT = 10, OTHER_LIMIT = 3
const SUPPORTED = [QUICK_REPLY, CTA_CALL, CTA_URL, CTA_CATALOG, CATALOG_MESSAGE, CTA_COPY_CODE, CTA_FLOW,
                   ORDER_STATUS, PAYMENT_REMINDER, BOOKING_CONFIRMATION, PAYMENT_REQUEST,
                   API_SIGNUP, INAPP_SIGNUP, CTA_APP, FORM_MESSAGE]

const isQuickReply = b => b.nativeFlowButton?.name === String(QUICK_REPLY)

buttonsViolateButtonImprovementsConstraints = e => {
  if (e.length === 0) return false
  const firstIsQR = isQuickReply(e[0])
  if (e.length > (firstIsQR ? QUICK_REPLY_LIMIT : OTHER_LIMIT)) return true
  return !e.slice(1).every(b => {
    const mapped = MB.getNativeFlowNameByButtonName(b.nativeFlowButton?.name)
    return (mapped != null ? SUPPORTED.includes(mapped) : true) && firstIsQR === isQuickReply(b)
  })
}
```

```js
isValidNativeFlowName = ({ bizInfo, msgContext, name }) => {
  if (msgContext !== 'relay' && name != null) return true
  const a = bizInfo?.nativeFlowName
  if (a == null || name == null) return false            // <- undefined name, before anything else
  return cast(a) === MIXED || … ? true : cast(a) === name
}
```

```xml
<biz actual_actors="2" host_storage="2" privacy_mode_ts="…">
  <interactive type="native_flow" v="1">
    <native_flow v="9" name="mixed"/>
  </interactive>
  <quality_control decision_id="…" source_type="third_party">…</quality_control>
</biz>
```

```js
const text = '✨ MENU ZAHAN\n\nChoose a category below.'

await sock.sendMessage(jid, {
  text: text,
  footer: 'Zahan - MultiDevice',
  nativeFlow: [
    { text: 'All Items', id: '.allmenu' },
    { text: 'Downloader', id: '.menu downloader' },
    { text: 'Sticker', id: '.menu sticker' }
  ],
  optionText: 'Choose Category',
  optionTitle: 'Category',
  bloksWidget: {
    type: 'im_a2ui',
    uuid: crypto.randomUUID(),
    fallback: text,
    data: JSON.stringify({ type: 'info_card', title: '✨ MENU ZAHAN', body: 'Choose a category below.' })
  }
})
```

```js
await sock.sendMessage(jid, {
  text: 'Every button type in one message',
  footer: 'Zahan - MultiDevice',
  nativeFlow: [
    { text: 'Reply', id: '.menu' },
    { text: 'Site', url: 'https://nixel.dev' },
    { text: 'Call', call: '+628000000000' },
    { name: 'send_location', buttonParamsJson: '' },
    { text: 'Choose', sections: [{ title: 'Category', rows: [{ title: 'Downloader', id: '.menu downloader' }] }] }
  ]
})
```

```js
await sock.sendMessage(jid, {
  text: 'Important link',
  nativeFlow: [
    { text: 'Site', url: 'https://nixel.dev' },
    { text: 'Channel', url: 'https://whatsapp.com/channel/xxxx' }
  ]
})
```

Inside `richResponseMessage`, everything can be mixed:

```js
import { MB } from 'zahan-baileys'

const rich = new MB.AIRich(sock).setTitle('Zahan AI')

rich.addText('*Statistics for today*')
rich.addSection(MB.bloksSection('im_a2ui', { type: 'info_card', title: 'Sales', body: 'Rp 1.250.000' }))

await rich.send(jid)
```

### Inline Entities Inside Text

```js
import { MB } from 'zahan-baileys'

const rich = new MB.AIRich(sock).setTitle('Zahan AI')

rich.addText('open [Settings](>whatsapp://settings), or see [the site](https://nixel.dev)')

await rich.send(jid)
```

```js
rich.addText(text, { deeplink: false })
rich.addText(text, { hyperlink: false, citation: false, latex: false })
rich.addText(text, { extract: false })
```

```js
import { MB } from 'zahan-baileys'

const info = MB.decodeAIRich(m.message)
const inline = info.sections.flatMap(s => s.view_model?.primitive?.inline_entities ?? [])
console.log(inline.map(e => e.metadata.__typename))
```

### Editing a Message That Is Already Displayed

```js
import { MB } from 'zahan-baileys'

const rich = new MB.AIRich(sock)
  .setTitle('Zahan AI')
  .addText('Working on it…', { id: 'intro' })

await rich.send(jid)

rich.addImage('', { status: 'GENERATING', update_text: 'Generating image…', insertAt: 'intro', id: 'pic' })
await rich.sendEdit()

rich.addImage('https://example.com/result.jpg', { replace: 'pic' })
await rich.sendEdit()
```

```js
rich.getIds()          // [ 'intro', 'pic' ]
rich.hasId('pic')      // true
rich.peek('pic')       // the node behind that id
rich.assignId(0, 'first')  // names an item that has no id yet
rich.delete('pic')
```

### Mixing Instances

```js
const cards = new MB.AIRich(sock)
  .addProduct({ title: 'Zahan', brand: 'Baileys', product_url: 'https://example.com' })
  .addPost({ username: 'zahan', caption: 'Hello', url: 'https://example.com' })
  .items

rich.addSection(MB.newLayout('HScroll', cards), { id: 'mixed' })
await rich.sendEdit()
```

### Reading Existing Messages

```js
const rich = new MB.AIRich(sock).loadFrom(m.message)
const button = new MB.Button(sock).loadFrom(m.message)
const carousel = new MB.Carousel(sock).loadFrom(m.message)
const buttonV2 = new MB.ButtonV2(sock).loadFrom(m.message)
```

### Primitives Without a Helper

Use `customSection` for anything not modelled by a factory:

```js
import { MB } from 'zahan-baileys'

const rich = new MB.AIRich(sock)
  .setTitle('Zahan AI')
  .setFooter('Made with AIRich')

rich.addText('*Render report*')
rich.addSection(MB.dividerSection(), { id: 'rule' })
rich.addSection(MB.spacerSection({ spacing: 3 }))
rich.addSection(MB.imageSection('https://example.com/photo.jpg'))
rich.addSection(MB.taskSection({ taskId: 'job-1', title: 'Rendering', subtitle: 'frame 12/60', status: MB.TaskStatus.RUNNING }))
rich.addSection(MB.latexSection('E = mc^2'))
rich.addSection(MB.thinkingSection('Searching the web…', { icon: MB.ThinkingIcon.WEB_SEARCH }))
rich.addSection(MB.progressSection('Almost done', { inProgress: false }))

await rich.send(jid)
```

### The Rest of the Meta AI Catalog

```js
await MB.sendAIRichMessage(sock, jid, {
    text: 'Hello from AIRichMessage',
    submessages: [
        MB.AIRichMessage.inlineImage({ previewUrl: 'https://x/y.jpg', highResUrl: 'https://x/y-hi.jpg' }),
        MB.AIRichMessage.table({ rows: [{ items: ['Price', '10'], isHeading: true }] })
    ]
})
```

Sub-nodes inside a primitive are built from submessages, not from sections:

```js
const info = MB.decodeAIRich(msg)

info.typenames      // only section-level primitives, as before
info.allTypenames   // every __typename in the whole tree, at any depth
```

```js
import { MB } from 'zahan-baileys'

const rich = new MB.AIRich(sock).setTitle('Zahan AI')

rich.addSection(MB.mapSection({
  staticMapUrl: 'https://example.com/static-map.png',
  motivation: 'Places to eat near you',
  items: [
    MB.placeItem({
      id: '1',
      name: 'Corner Cafe',
      rating: 4.6,
      latitude: -6.2,
      longitude: 106.8,
      categoryName: 'Restaurant'
    })
  ]
}))

rich.addSection(MB.sportsSection({
  gameId: 'g-1',
  league: MB.SportsLeague.EURO,
  status: MB.SportsGameStatus.LIVE,
  statusDetail: "72'",
  homeTeam: { name: 'Sri Lanka', abbreviation: 'LKA' },
  awayTeam: { name: 'India', abbreviation: 'IND' },
  homeScore: 2,
  awayScore: 1
}))

rich.addSection(MB.actionListSection([
  MB.actionListRow({ title: 'Open map', url: 'https://maps.example.com' }),
  MB.actionListRow({ title: 'Call', action: 'tel:+62800000000' })
]))

rich.addSection(MB.searchPlannerSection({
  queryUrl: 'https://search.example.com?q=weather',
  steps: [
    MB.plannerStep({ title: 'Search weather', status: MB.SearchPlannerStepStatus.COMPLETED }),
    MB.plannerStep({ title: 'Summarise results', status: MB.SearchPlannerStepStatus.IN_PROGRESS })
  ]
}))

await rich.send(jid)
```

```js
import { MB } from 'zahan-baileys'

const rich = new MB.AIRich(sock).setTitle('Zahan AI')

rich.addText('*Places to eat near you*')
rich.addMap([
  { latitude: -6.2088, longitude: 106.8456, title: 'Corner Cafe', body: 'Local restaurant' },
  { latitude: -6.2150, longitude: 106.8500, title: 'Uncle Burgers', body: 'Beef burgers' }
])

await rich.send(jid)
```

```js
import { MB } from 'zahan-baileys'

const rich = new MB.AIRich(sock).setTitle('Zahan AI')

rich.addSection(MB.mediaGridSection([
  MB.mediaItem({ previewUrl: 'https://example.com/1-small.jpg', fullUrl: 'https://example.com/1.jpg' }),
  MB.mediaItem({ previewUrl: 'https://example.com/2-small.jpg', fullUrl: 'https://example.com/2.jpg' })
]))

rich.addSection(MB.contextualSourcesSection([
  { url: 'https://example.com/a', title: 'Source A', favicon: 'https://example.com/a.ico' }
]))

await rich.send(jid)
```

The subscription-offer card has a verified wire shape:

```js
import { MB } from 'zahan-baileys'

const rich = new MB.AIRich(sock).setTitle('Zahan AI')

rich.addSection(MB.quotaUpsellSection({
  title: 'Meta AI Plus',
  body: 'Your image quota is used up',
  bodyLine1: 'Upgrade for 100 more images',
  bodyLine2: 'Cancel any time',
  meterUsageType: 'META_AI_IMAGINE',
  benefitType: 'IMAGINE_QUOTA',
  buttons: [MB.quotaUpsellButton({ label: 'Upgrade', action: 'UPGRADE', deeplink: 'https://meta.ai/plus' })]
}))

await rich.send(jid)
```

Two primitives have no readable field names yet, so there is no factory for them:

```js
import { MB } from 'zahan-baileys'

const rich = new MB.AIRich(sock).setTitle('Zahan AI')

rich.addSection(MB.customSection('GenAISourcedItem', { sourced_item_type: 'THREADS_POST' }))
rich.addSection(MB.customSection('GenAITopicLinkItem', { title: 'Bali' }, { layout: 'HScroll' }))

await rich.send(jid)
```

### Relaying a Genuine Meta AI Answer

The client verifies forwarded bot messages against its own root certificate (`CN=Meta WA Feature Root CA`, ECDSA P-256, exported as `BOT_SIGNATURE_ROOT_CERTIFICATE`). The signed payload is short — `version ("1") || fbid bot || byte unified response` — so relaying those three values unchanged preserves the proof:

```
version ("1")  ||  fbid bot  ||  byte unified response
```

```js
import { MB } from 'zahan-baileys'

sock.ev.on('messages.upsert', async ({ messages }) => {
  for (const msg of messages) {
    if (MB.verifyRichResponseSignature(msg).status !== 'passed') continue
    await MB.forwardRichResponse(sock, '120363xxxx@g.us', msg, { quoted: msg })
  }
})
```

`contextInfo` is not part of the signed payload, so quotes and mentions are free to change; the unified response bytes, the proof, and `forwardedAiBotMessageInfo.botJid` are not. **Any edit invalidates the signature** — after `addText`, `addSection`, `delete`, `setResponseId`, and friends, the build falls back to freshly serialised JSON with placeholder metadata. Relay, or load-and-resend, if you need the proof to survive.

### Reading Rich Messages Back

```js
import { MB } from 'zahan-baileys'

sock.ev.on('messages.upsert', ({ messages }) => {
    for (const msg of messages) {
        const rich = MB.readRichMessage(msg)
        if (!rich) continue
        console.log(rich.kind, rich.text)
    }
})
```

### Inspecting a Received AI Rich Message

```js
import { MB } from 'zahan-baileys'

const info = MB.decodeAIRich(m.message)
console.log(info.layouts)     // [ 'Single', 'HScroll' ]
console.log(info.typenames)   // [ 'GenAIMarkdownTextUXPrimitive', 'GenAIProductItemCardPrimitive' ]
console.log(info.sections)
```

---

## 🃏 A2UI Cards

A2UI cards are built as a surface with a component tree:

```js
await MB.sendA2UIBloks(sock, jid, [
    MB.a2uiColumn('root', ['img', 't1']),
    MB.a2uiImage('img', 'https://example.com/media.jpg'),
    MB.a2uiText('t1', 'Zahan Bot')
], { uuid: crypto.randomUUID() })
```

```js
await MB.sendA2UI(sock, jid, [], {
    type: 'im_a2ui',
    uuid: crypto.randomUUID(),
    fallback: '✨ MENU ZAHAN\nChoose a category below.',
    data: MB.a2uiInfoCard({ title: '✨ MENU ZAHAN', body: 'Choose a category below.' })
})
```

```js
import { MB } from 'zahan-baileys'

await MB.sendA2UI(sock, jid, [
    MB.a2uiColumn('root', ['card_image', 'card_title', 'card_body']),
    MB.a2uiImage('card_image', 'https://example.com/header.jpg'),
    MB.a2uiText('card_title', 'Welcome!', { variant: 'h1' }),
    MB.a2uiText('card_body', 'Glad you are here.')
], {
    buttons: [{
        name: 'cta_url',
        buttonParamsJson: JSON.stringify({ display_text: 'Join Group', url: 'https://chat.whatsapp.com/…' })
    }]
})
```

```js
{
  version: 'v0.9',
  createSurface: {
    surfaceId: 'card-<uuid>',
    root: 'root',
    components: [ … ]
  }
}
```

---

## 🌐 HTML Mini Apps

### `HtmlApp` builder

```js
import { HtmlApp } from 'zahan-baileys'

const app = new HtmlApp()
  .setTitle('ZAHAN APP')
  .setHeight(300)
  .setHtml('<h1>Hello World</h1>')
  .addStyle('h1 { color: #25D366; font-family: sans-serif; }')
  .addScript('console.log("running inside WhatsApp")')

const report = app.check()          // byte budget + WebView compatibility report
await app.send(sock, jid)           // sends as an HTML mini app
await app.sendAsDocument(sock, jid, { fileName: 'app.html' }) // or as a plain .html document
```

Every setter returns the instance, `setHtml` replaces the document while `addHtml`,
`addStyle` and `addScript` append fragments in order, `setAutoHeight(true)` lets the
page report its own height through the Android bridge, and `htmlPageTemplate()`
produces a full standalone document. The builder is a thin, typed wrapper over the
`sendHtmlApp` pipeline below — same guards, same byte budget, same rendering.

### `sendHtmlApp`

```js
import { MB } from 'zahan-baileys'

const rich = new MB.AIRich(sock).setTitle('Dashboard')

rich.addSection(MB.htmlSection(html, { typename: MB.AI_RICH_HTML_PRIMITIVE_CLASS }))

await rich.send(jid)
```

```js
import { MB } from 'zahan-baileys'
import { readFileSync } from 'node:fs'

await MB.sendHtmlApp(sock, m.chat, readFileSync('./dino.html', 'utf8'), {
  title: 'NIXEL DINO',
  label: 'Dino Runner',
  trustedSources: ['nixel.dev']
})
```

```
MB.sendHtmlApp(sock, jid, html, options?) => Promise<WAMessage>
```

Runnable game examples are in [`examples/html-games/`](./examples/html-games/): Tic Tac Toe (versus AI), Memory Match, Reflex Tap, Connect Four, Snake, Quick Math, Mini Racing, 2048, and Space Shooter. Send one as a WhatsApp-rendered mini app:

```js
import { readFile } from 'node:fs/promises'
import { MB } from 'zahan-baileys'

const game = await readFile(new URL('./examples/html-games/memory-match.html', import.meta.url), 'utf8')
await MB.sendHtmlApp(sock, jid, game, { title: 'Memory Match', label: 'Play', height: 350, guard: true })
```

Build an offline audio player with artwork, seek, elapsed time, and volume controls. Audio and thumbnail must be embedded bytes (or base64 data URIs); remote URLs do not work inside WhatsApp's opaque-origin WebView. The rendered HTML is checked against the mini-app byte budget, so keep the audio short/compressed.

```js
import { readFile } from 'node:fs/promises'
import { MB } from 'zahan-baileys'

const html = MB.audioPlayerHtml({
  audio: await readFile('./short-preview.ogg'),
  thumbnail: await readFile('./cover.jpg'),
  mimetype: 'audio/ogg; codecs=opus',
  title: 'Midnight City',
  artist: 'Example Artist',
  accent: '#fa315a'
})
await MB.sendHtmlApp(sock, jid, html, { title: 'Now Playing', height: 300, guard: true })
```

```js
contextInfo: {
  forwardingScore: 1,
  isForwarded: true,
  forwardedAiBotMessageInfo: { botJid: '867051314767696@bot' },
  forwardOrigin: 4
}
```

### `htmlSection`

```js
import { MB } from 'zahan-baileys'

const rich = new MB.AIRich(sock)
rich.setTitle('Dashboard')
rich.addText('Sales today')
rich.addSection(MB.dividerSection())
rich.addSection(MB.htmlSection(chartHtml, { trustedSources: ['nixel.dev'] }), { id: 'chart' })
await rich.send(m.chat)
```

```
MB.htmlSection(html, { trustedSources?, height? }) => section
```

### What the WebView Actually Provides

```
localStorage   THROW SecurityError
sessionStorage THROW SecurityError
cookie         THROW SecurityError
indexedDB.open THROW SecurityError
caches         undefined
```

### Writing HTML That Behaves in the WebView

```js
await MB.sendHtmlApp(sock, m.chat, html, { height: 300 })
```

```js
window.AndroidBridge.updateSize(520)
```

```css
#wrap { width: 100%; height: 300px; overflow: hidden }
#game { width: 312px; height: 106px }
```

```js
let rafId = null, running = true
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    running = false
    if (rafId) cancelAnimationFrame(rafId)
    rafId = null
  } else if (!running) {
    running = true
    last = 0
    rafId = requestAnimationFrame(loop)
  }
})
```

```js
rq.onsuccess = () => {
  const db = rq.result
  const tx = db.transaction('kv', 'readwrite')
  tx.objectStore('kv').put(value, 'best')
  tx.oncomplete = () => db.close()
  tx.onerror = () => db.close()
}
```

```js
const W = 560, H = 190
const dpr = Math.min(devicePixelRatio || 1, 3)
canvas.width = W * dpr
canvas.height = H * dpr
ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
```

```js
canvas.addEventListener('pointerdown', e => { e.preventDefault(); jump() })
document.addEventListener('keydown', e => { if (e.code === 'Space') { e.preventDefault(); jump() } })
```

### Reading a Mini App Back

```js
const rich = MB.decodeAIRich(msg)
const section = rich?.sections.find(s => s.view_model?.primitive?.__typename === MB.AI_RICH_HTML_PRIMITIVE)
if (section) {
  const html = section.view_model.primitive.payload
}
```

```js
import { MB } from 'zahan-baileys'
```

---

## 🖥️ Embedded Screens

A complete example:

```js
import { MB } from 'zahan-baileys'

const gameHtml = `
<body style="margin:0;background:transparent;color:#eee;font-family:Arial">
  <canvas id="game" width="560" height="190" style="width:100%;height:auto"></canvas>
  <script>
    const x = document.getElementById('game').getContext('2d')
    x.fillStyle = '#6c5ce7'
    x.fillRect(20, 120, 27, 30)
  <\/script>
</body>`

const scoreHtml = '<body style="margin:0;color:#eee;font-family:Arial"><h3>Best: 00000</h3></body>'

const rich = new MB.AIRich(sock)
  .addSection(MB.htmlSection('<b>Dino Runner</b> — tap to play'))

rich.addEmbeddedScreen(MB.embeddedScreen({
  title: 'Preview',
  tabs: [
    MB.embeddedTab({ id: 'tab_0', tabHeader: 'Dino Runner', sections: [MB.htmlSection(gameHtml)] }),
    MB.embeddedTab({ id: 'tab_1', tabHeader: 'Score', sections: [MB.htmlSection(scoreHtml)] })
  ]
}))

await rich.send(m.chat)
```

```js
rich.addEmbeddedScreen(MB.embeddedScreen({
  title: 'Details',
  content: [MB.htmlSection(detailHtml)]
}))
```

What is actually sent on the wire:

```jsonc
{
  "response_id": "183d0aee-fb35-4349-8bc5-7793b11859db",
  "sections": [
    {
      "__typename": "GenAIUnifiedResponseSection",
      "view_model": {
        "__typename": "GenAISingleLayoutViewModel",
        "primitive": {
          "__typename": "GenAIaeacdsnwHtmlPrimitive",
          "payload": "<b>Dino Runner</b> — tap to play",
          "trusted_sources": []
        }
      }
    }
  ],
  "embedded_screens": [
    {
      "id": "0f2c…",
      "title": "Preview",
      "content": [
        {
          "__typename": "FOAEmbeddedScreenContentTabbed",
          "tabs": [
            {
              "id": "tab_0",
              "tab_header": "Dino Runner",
              "sections": [
                {
                  "__typename": "GenAIUnifiedResponseSection",
                  "view_model": {
                    "__typename": "GenAISingleLayoutViewModel",
                    "primitive": { "__typename": "GenAIaeacdsnwHtmlPrimitive", "payload": "<body…>" }
                  }
                }
              ]
            },
            { "id": "tab_1", "tab_header": "Score", "sections": [ /* … */ ] }
          ]
        }
      ]
    }
  ]
}
```

The same thing without a builder:

```js
import { MB } from 'zahan-baileys'

await sock.relayMessage(m.chat, {
  messageContextInfo: {
    deviceListMetadata: {},
    deviceListMetadataVersion: 2,
    botMetadata: {
      messageDisclaimerText: '',
      botResponseId: 'f090cd0f-bad1-4a4a-b0c3-b8f8e852c197',
      verificationMetadata: MB.generateVerificationMetadata()
    }
  },
  botForwardedMessage: {
    message: {
      richResponseMessage: {
        messageType: 1,
        submessages: [{ messageType: 2, messageText: '> Dino Runner' }],
        unifiedResponse: {
          data: Buffer.from(JSON.stringify({
            response_id: '183d0aee-fb35-4349-8bc5-7793b11859db',
            sections: [
              {
                __typename: 'GenAIUnifiedResponseSection',
                view_model: {
                  __typename: 'GenAISingleLayoutViewModel',
                  primitive: { __typename: 'GenAIMarkdownTextUXPrimitive', text: '> Dino Runner' }
                }
              }
            ],
            embedded_screens: [
              {
                title: 'Preview',
                content: [
                  {
                    __typename: 'FOAEmbeddedScreenContentTabbed',
                    tabs: [
                      {
                        id: 'tab_0',
                        tab_header: 'Dino Runner',
                        sections: [
                          {
                            __typename: 'GenAIUnifiedResponseSection',
                            view_model: {
                              __typename: 'GenAISingleLayoutViewModel',
                              primitive: {
                                __typename: 'GenAIaeacdsnwHtmlPrimitive',
                                payload: gameHtml,
                                trusted_sources: ['nixel.dev']
                              }
                            }
                          }
                        ]
                      }
                    ]
                  }
                ]
              }
            ]
          })).toString('base64')
        },
        contextInfo: {
          forwardingScore: 1,
          isForwarded: true,
          forwardedAiBotMessageInfo: { botJid: '867051314767696@bot' },
          forwardOrigin: 4
        }
      }
    }
  }
}, {})
```

The typenames involved:

```js
import { MB } from 'zahan-baileys'

MB.embeddedScreen({ typename: MB.EMBEDDED_SCREEN_TYPENAME, tabs: [tab] })
MB.embeddedTab({ typename: MB.EMBEDDED_SCREEN_TAB_TYPENAME, sections: [...] })

// for builds that expect a different container name
MB.embeddedScreen({ tabs: [tab], tabsTypename: 'FOAIDButtonSheets' })
```

Reading an embedded screen back:

```js
import { MB } from 'zahan-baileys'

const info = MB.decodeAIRich(m.message)

info.embeddedScreens   // the raw screens, exactly as received
info.embeddedTabs      // all tabs, flattened, from either nesting shape
info.embeddedSections  // all sections inside those screens

// or per screen
MB.readEmbeddedTabs(info.embeddedScreens[0])
MB.readEmbeddedSections(info.embeddedScreens[0])

// get the HTML carried by a tab
const html = MB.readEmbeddedSections(info.embeddedScreens[0])
  .map(section => section.view_model?.primitive?.payload)
  .filter(Boolean)
```

---

## 🖼️ Album Messages

Send several images and videos as one album message:

```js
await sock.sendMessage(jid, {
  album: [
    {
      image: { url: 'https://example.com/1.jpg' },
      caption: 'Image 1'
    },
    {
      image: { url: 'https://example.com/2.jpg' },
      caption: 'Image 2'
    },
    {
      video: { url: 'https://example.com/3.mp4' },
      caption: 'Video 3'
    }
  ],
  caption: 'Caption for the whole album'
})
```

---

## 🎞️ Paired Photo + Video (imgvid)

```js
await sock.sendMessage(jid, {
  image: { url: 'https://example.com/media.jpeg' },
  video: { url: 'https://example.com/media.mp4' },
  caption: 'Photo you can play'
})
```

---

## 📸 Status

Status messages go to `status@broadcast`:

```js
await sock.sendMessage('status@broadcast', {
  text: 'Hello everyone'
}, {
  statusJidList: ['628xxxx@s.whatsapp.net', '628yyyy@s.whatsapp.net']
})
```

### Background, Text Colour, and Font

```js
import { StatusFont } from 'zahan-baileys'

await sock.sendMessage('status@broadcast', { text: 'Hello everyone' }, {
  statusJidList,
  backgroundColor: '#7C3AED',
  textColor: '#FFFFFF',
  font: StatusFont.CALISTOGA_REGULAR
})
```

Available fonts:

```js
import { StatusFont } from 'zahan-baileys'

await sock.sendMessage('status@broadcast', {
  text: 'ANNOUNCEMENT'
}, { statusJidList, backgroundColor: '#7C3AED', textColor: '#FFFFFF', font: StatusFont.EXO2_EXTRABOLD })
```

### Image, Video, and Voice Status

```js
await sock.sendMessage('status@broadcast', {
  image: { url: './foto.jpg' },
  caption: 'Hello everyone'
}, { statusJidList })

await sock.sendMessage('status@broadcast', {
  video: { url: './clip.mp4' },
  caption: 'Hello everyone'
}, { statusJidList })
```

```js
await sock.sendMessage('status@broadcast', {
  audio: { url: './sound.ogg' },
  mimetype: 'audio/ogg; codecs=opus',
  ptt: true
}, {
  statusJidList,
  backgroundColor: '#7C3AED'
})
```

### Status Stickers

```js
import {
  locationSticker,
  channelSticker,
  linkSticker,
  musicSticker,
  StatusLinkType
} from 'zahan-baileys'

await sock.sendMessage('status@broadcast', {
  image: { url: './holiday.jpg' },
  caption: 'Weekend',
  statusStickers: [
    locationSticker({
      latitude: -6.2088,
      longitude: 106.8456,
      name: 'Colombo',
      area: { x: 0.1, y: 0.72, width: 0.5, height: 0.1 }
    }),
    linkSticker({
      url: 'https://example.com/blog',
      title: 'Read the story',
      linkType: StatusLinkType.RASTERIZED_LINK_FULL_URL,
      area: { x: 0.1, y: 0.06, width: 0.8, height: 0.09 }
    })
  ]
})
```

```js
import { readStickers } from 'zahan-baileys'

for (const sticker of readStickers(msg.message)) {
  if (sticker.kind === 'location') console.log(sticker.location.degreesLatitude)
  if (sticker.kind === 'music') console.log(sticker.music.title)
}
```

### Sending a Song

```js
await sock.sendMessage(jid, {
  song: {
    audio: { url: './song.mp3' },
    artwork: { url: './cover.jpg' },
    title: 'Song Title',
    author: 'Singer',
    url: 'https://example.com/track'
  }
})
```

```js
await sock.sendMessage(jid, {
  song: {
    audio: { url: './message.opus' },
    mimetype: 'audio/ogg; codecs=opus',
    ptt: true,
    artwork: { url: './cover.jpg' },
    title: 'Title'
  }
})
```

> Music statuses only accept audio hosted on Meta's own CDN; other hosts are rejected locally.

### Group Status

```js
await sock.sendMessage(groupJid, {
  text: 'hello group',
  groupStatus: true
})
```

```js
import { StatusFont } from 'zahan-baileys'

await sock.sendMessage(groupJid, {
  text: 'hello group',
  groupStatus: true,
  statusAudience: { listName: 'Besties', listEmoji: '💜' }
}, {
  backgroundColor: '#7C3AED',
  textColor: '#FFEE58',
  font: StatusFont.EXO2_EXTRABOLD
})
```

```jsonc
{
  "groupStatusMessageV2": {
    "message": {
      "extendedTextMessage": {
        "text": "hello group",
        "backgroundArgb": 4286331629,
        "textArgb": 4294962776,
        "font": 9,
        "contextInfo": {
          "statusAudienceMetadata": { "audienceType": 1, "listName": "Besties", "listEmoji": "💜" },
          "isGroupStatus": true
        }
      }
    }
  }
}
```

Fonts available for group status:

```
SYSTEM                 value= 0 | font=0  | bg=0xff7c3aed | isGroupStatus=true
SYSTEM_TEXT            value= 1 | font=1  | bg=0xff7c3aed | isGroupStatus=true
FB_SCRIPT              value= 2 | font=2  | bg=0xff7c3aed | isGroupStatus=true
SYSTEM_BOLD            value= 6 | font=6  | bg=0xff7c3aed | isGroupStatus=true
MORNINGBREEZE_REGULAR  value= 7 | font=7  | bg=0xff7c3aed | isGroupStatus=true
CALISTOGA_REGULAR      value= 8 | font=8  | bg=0xff7c3aed | isGroupStatus=true
EXO2_EXTRABOLD         value= 9 | font=9  | bg=0xff7c3aed | isGroupStatus=true
COURIERPRIME_BOLD      value=10 | font=10 | bg=0xff7c3aed | isGroupStatus=true
```

```js
await sock.sendMessage(groupJid, {
  audio: { url: './sound.ogg' },
  mimetype: 'audio/ogg; codecs=opus',
  ptt: true,
  groupStatus: true
}, { backgroundColor: '#7C3AED' })
```

Only a subset of status fields can actually be styled — the client ignores the rest.

---

### Full-Quality Status

`sendStatus` publishes the file you hand it. With the default `quality: 'original'` the bytes are
uploaded untouched — no resize, no re-encode, no JPEG quality drop — and the real width and height
are written into the message so the client does not upscale it.

```js
await sock.sendStatus(['9477xxxxxxx@s.whatsapp.net', '9471xxxxxxx@s.whatsapp.net'], {
  image: { url: './poster.jpg' },
  caption: 'Original resolution'
})
```

```js
// keep the source resolution but stay under a byte budget
await sock.sendStatus(statusJidList, { image: { url: './poster.jpg' } }, {
  quality: 'high',
  maxBytes: 1_000_000
})
```

| `quality` | What happens |
| --- | --- |
| `'original'` (default) | bytes are passed through exactly as given |
| `'high'` | keeps the source resolution, re-encodes only when over `maxBytes` |
| `'medium'` | JPEG quality 80 at the source resolution, re-encodes only when needed |
| `1..100` | JPEG quality to use when a re-encode is needed |

If even the minimum quality cannot reach `maxBytes`, the source resolution is kept anyway — set `maxEdge`
when bytes matter more than pixels.

`maxEdge` is the only option that can reduce resolution, and it is off by default. WhatsApp still
applies its own server-side cap to status media; this helper makes sure the library never shrinks it
further. Pass a `@newsletter` jid instead of a recipient list and `sendStatus` publishes a channel
status.

---

## ⏬ Downloading Media

`sock.downloadMedia` is the socket-level shorthand for `downloadMediaMessage`. It wires the media-retry hook for you, so a media URL WhatsApp has already expired (`404`/`410`) is requested again from the sender's device once and then downloaded a second time:

```js
const buffer = await sock.downloadMedia(msg)                 // Buffer
const stream = await sock.downloadMedia(msg, 'stream')       // Readable, nothing kept in RAM
const ranged = await sock.downloadMedia(msg, 'buffer', { startByte: 0, endByte: 65535 })

await sock.downloadMedia(msg, 'buffer', {}, { recover: false })  // fail on the first error
await sock.downloadMedia(msg, 'buffer', {}, { cache: false })    // skip the buffer cache
```

Recent buffers are kept in a bounded cache (16 entries / 32 MB / 10 minutes by default) so a thumbnail, a re-render, and a retry do not fetch the same file three times:

```js
makeWASocket({ auth, mediaDownloadCache: { ttlMs: 60_000, max: 8, maxBytes: 16 * 1024 * 1024 } })
makeWASocket({ auth, mediaDownloadCache: false })   // disable it

sock.mediaCacheStats()   // { entries, bytes, ttlMs, max, maxBytes, maxEntryBytes }
sock.clearMediaCache()
```

Ask the sender for a fresh copy explicitly:

```js
const refreshed = await sock.requestMediaReupload(msg)   // same as sock.updateMediaMessage(msg)
```

> A bot only receives the re-upload answer from the **sender's** device. If your bot sent the file and WhatsApp has expired it, nothing can re-upload it from the bot side — keep your own copy (or upload it again) when the file matters.

---

## 👁️ View Once

View-once media can be retrieved when WhatsApp delivers its message payload and media key; the
feature stores that payload when someone reacts with **any emoji** or replies to it. It is on by
default (`viewOnceRetrieval: true`) and uses a bounded, 24-hour cache, so it does not grow with
traffic.

**WhatsApp companion restriction (current protocol):** WhatsApp now withholds new incoming view-once
payloads from Web-class companions. Instead of `<enc>` with the media and `mediaKey`, the stanza
carries `<unavailable type="view_once"/>`. WhatsApp Web itself renders *"You received a view once
photo/video/voice message. For added privacy, you can only open it on your phone."*
(`WAWebViewOnceSunset.react`), skips placeholder-resend for `view_once_unavailable_fanout`
(`WAWebNonMessageDataRequestPlaceholderMessageResendUtils.js`), and `WACompanionReg.pb` has no
pairing capability flag for it. **No version bump, browser spoof, media retry, or re-upload request
can recover a withheld view-once payload.** Retrieval still works whenever the payload and `mediaKey`
were actually delivered (for example, already-cached messages or own-device payloads), and sending
`viewOnce: true` is unaffected.

When `<unavailable type="view_once"/>` arrives, zahan-baileys acks it positively without sending
Signal retry receipts, placeholder resends, or NACKs (matching `WAWebHandleMsgV2`), marks
`key.isViewOnce = true` and `unavailableType = 'view_once'`, delivers the stub through
`messages.upsert`, and emits `viewonce.unavailable` once for live (`notify`) messages.
`downloadViewOnce` rejects with status `422` and `error.data.reason === 'view-once-payload-unavailable'`,
and reacting/replying to a remembered withheld stub emits `viewonce.failed` with that same error
instead of failing silently. Use `isUnavailableViewOnceMessage(msg)` to detect these stubs directly.

```js
const socket = makeWASocket({
  auth: state,
  viewOnceRetrieval: {
    emojis: null,          // default: any emoji; pass ['🔓', '📥'] to restrict
    react: true,
    reply: true,
    scope: 'all',          // 'all' | 'dm' | 'group' | 'self'
    asDocument: false,      // true keeps the original file, not a re-encoded image
    ackEmoji: '✅',         // null disables the confirmation reaction
    maxBytes: 64 * 1024 * 1024,
    captionPrefix: '👁️',
    singleUse: false,
    recover: true,         // re-request media WhatsApp has already expired
    downloadOptions: {},   // passed to the downloader untouched
    onRetrieved: ({ key, type, mimetype }) => console.log('opened', key.id, type),
    onUnavailable: ({ key, chat }) => console.log('withheld by WhatsApp companion policy', chat, key.id)
  }
})
```

```js
// disable the react/reply auto-resend listener entirely (viewonce.unavailable still fires)
makeWASocket({ auth: state, viewOnceRetrieval: false })
```

Listen for events instead of using callbacks:

```js
socket.ev.on('viewonce.retrieved', ({ key, chat, type }) => console.log(chat, key.id, type))
socket.ev.on('viewonce.failed', ({ key, error }) => console.log('could not open', key.id, error.message))

// Typical bot response under the current companion policy: ask for a normal resend or alert the owner
socket.ev.on('viewonce.unavailable', async ({ key, chat }) => {
  if (key.fromMe) return
  await socket.sendMessage(chat, {
    text: 'WhatsApp only delivers view-once media to phones now. Please resend it as a normal photo/video.'
  })
})
```

Open media yourself:

```js
const media = await socket.downloadViewOnce({ key, message: msg.message })
// { type: 'image', buffer, mimetype, caption, ... }

const streaming = await socket.openViewOnce({ key, message: msg.message })
// { type: 'video', stream, mimetype, ... } — the stream is sent without loading the file in RAM
```

Helpers:

```js
import { isViewOnceMessage, unwrapViewOnce, getViewOnceMediaType, describeViewOnce } from 'zahan-baileys'

isViewOnceMessage(msg.message)       // true
unwrapViewOnce(msg.message)          // { imageMessage: { ... } }
getViewOnceMediaType(msg.message)    // 'image' | 'video' | 'audio'
describeViewOnce(msg.message)        // { type, mimetype, caption, fileLength, ... }
```

View-once files are the first thing WhatsApp deletes, so by the time someone reacts the media URL often answers `404` or `410`. With `recover: true` (the default) the download asks the sender's device to re-upload the file once through the media-retry stanza and then fetches it again; the recovered `directPath` is applied to the message so `messages.update` listeners see the fresh URL. Set `recover: false` to fail on the first error instead. `downloadOptions` (`startByte`, `endByte`, `options.headers`, …) is forwarded to the downloader as-is, which is what you want for range requests or a proxy.

`DEFAULT_VIEW_ONCE_TRIGGER_EMOJIS` (`['🔓', '📥']`) is still exported for the old,
unlock-emoji-only behaviour.

Ephemeral, edited, and future-proof wrappers around a view-once message are unwrapped too. The
retrieval listener answers to any emoji reaction by default; restrict it with
`emojis: ['🔓', '📥']` (or `'*'`/`null` for any, which is the default). It never answers for status
broadcasts, and it skips your own messages unless `allowFromMe: true`.

---

## 📢 Newsletter / Channels

> A channel message address is a `server_id`, not the `key.id` used in chats. Read it from an incoming channel message.

### Creating a Channel

```js
const newsletter = await sock.newsletterCreate(
  'Zahan Updates',
  'Official channel update'
)

console.log(newsletter)
```

### Changing the Name

```js
await sock.newsletterUpdateName(
  '123456789@newsletter',
  'Zahan News'
)
```

### Changing the Description

```js
await sock.newsletterUpdateDescription(
  '123456789@newsletter',
  'Latest news from Zahan'
)
```

### Changing the Picture

```js
await sock.newsletterUpdatePicture(
  '123456789@newsletter',
  { url: 'https://example.com/channel.jpg' }
)
```

### Reaction Settings

```js
await sock.newsletterUpdateReactions('123456789@newsletter', 'BASIC')
```

### Follow / Unfollow

```js
await sock.newsletterFollow('123456789@newsletter')
await sock.newsletterUnfollow('123456789@newsletter')
```

### Mute / Unmute

```js
await sock.newsletterMute('123456789@newsletter')
await sock.newsletterUnmute('123456789@newsletter')
```

### Muting Admin or Follower Activity

```js
await sock.newsletterUpdateUserSetting('123456789@newsletter', 'ADMIN_NOTIFICATIONS', true)
await sock.newsletterUpdateUserSetting('123456789@newsletter', 'FOLLOWER_NOTIFICATIONS', false)
```

### Listing Followed Channels

```js
const newsletters = await sock.newsletterSubscribed()

const lengkap = await sock.newsletterSubscribed({
  fetchStatusMetadata: true,
  fetchWamoSub: true
})
```

### Reading Channel Metadata

```js
const metadata = await sock.newsletterMetadata(
  'jid',
  '123456789@newsletter'
)

console.log(metadata.thread_metadata.handle)          // the channel's @username
console.log(metadata.thread_metadata.subscribers_count)
console.log(metadata.thread_metadata.settings.reaction_codes.value)
```

```js
const metadata = await sock.newsletterMetadata('jid', '123456789@newsletter', {
  fetchPinnedMessages: true,
  fetchStatusMetadata: true,
  fetchWamoSub: true
})

metadata.thread_metadata.pinned_messages   // [ { message_id, expiry_ts } ]
metadata.thread_metadata.wamo_sub          // { plan_id }
metadata.status_metadata                   // { last_status_server_id, last_status_sent_time }
```

### Incremental Message Updates

```js
const { messages } = await sock.newsletterFetchMessageUpdates('123456789@newsletter', {
  count: 50,
  since: 1770000000
})
```

### Followers

```js
const followers = await sock.newsletterFollowers('123456789@newsletter', { count: 100 })
```

### Insights

```js
const insights = await sock.newsletterInsights('123456789@newsletter', {
  metrics: ['NET_FOLLOWS', 'UNFOLLOWS']
})
// { result: [{ id, values }], last_update_time, metrics_status }
```

### Your Own Reactions and Votes

```js
const groups = await sock.newsletterMyAddOns({ limit: 100 })
const oneChannel = await sock.newsletterMyAddOns({ limit: 50, jid: '123456789@newsletter' })
const onStatuses = await sock.newsletterStatusMyAddOns({ limit: 50 })

for (const group of groups) {
  for (const m of group.messages) {
    console.log(group.jid, m.serverId, m.reaction?.code, m.pollVote?.hashes)
  }
}
```

### Reacting to a Channel Message

```js
await sock.newsletterReactMessage(
  '123456789@newsletter',
  '175',
  '🔥'
)
```

```js
await sock.newsletterReactMessage(
  '123456789@newsletter',
  '175',
  ''
)
```

### Pin / Unpin Messages

```js
await sock.newsletterPinMessages('123456789@newsletter', [175])
await sock.newsletterUnpinMessages('123456789@newsletter', 175)
```

### Content Labels

```js
await sock.newsletterLabelAiContent('123456789@newsletter', 175)
await sock.newsletterLabelPaidPartnership('123456789@newsletter', 175)
```

### Voting in a Channel Poll

```js
await sock.newsletterSendPollVote('123456789@newsletter', pollServerId, ['Colombo'])
```

### Poll Voters

```js
const voters = await sock.newsletterPollVoters('123456789@newsletter', 175, {
  limit: 100,
  voteHash: undefined
})
```

### Reaction Senders

```js
const senders = await sock.newsletterReactionSenders('123456789@newsletter', 175)
```

### Posting Channel Status

```js
await sock.sendNewsletterStatus('123456789@newsletter', {
  image: { url: './poster.jpg' },
  caption: 'New release today'
})

await sock.sendNewsletterStatus('123456789@newsletter', {
  text: 'Thanks for 10 thousand followers'
})
```

The channel-status helpers have channel-named aliases, and `sendStatus` routes any `@newsletter`
target to the same code path:

```js
await sock.sendChannelStatus('123456789@newsletter', { image: { url: './poster.jpg' }, caption: 'New release' })
await sock.sendStatus('123456789@newsletter', { text: 'Thanks for 10 thousand followers' })

await sock.reactChannelStatus('123456789@newsletter', 175, '🔥')
await sock.revokeChannelStatus('123456789@newsletter', statusId)
const statuses = await sock.getChannelStatuses('123456789@newsletter', { count: 20 })
const updates = await sock.getChannelStatusUpdates('123456789@newsletter', { count: 20 })
```

```js
await sock.sendNewsletterStatusReaction('123456789@newsletter', 175, '🔥')
await sock.sendNewsletterStatusReaction('123456789@newsletter', 175, undefined)
```

```js
await sock.revokeNewsletterStatus('123456789@newsletter', statusId)
```

Where the server id comes from:

```js
const posted = await sock.sendNewsletterStatus('123456789@newsletter', {
  image: { url: 'https://example.com/drop.jpg' },
  caption: 'New release today'
})

posted.newsletterStatusServerId   // 175 — from the echo, not from the ack
posted.newsletterStatusAck        // its own ack, which never carries that id
posted.newsletterStatusDelivered  // the raw <status> node the id came from

await sock.sendNewsletterStatusReaction('123456789@newsletter', posted.newsletterStatusServerId, '🔥')
```

Check whether a channel may post before trying:

```js
const { canPost, canPostMusic, capabilities } = await sock.newsletterCanPostStatus('123456789@newsletter')
```

> Posting requires the `channel_status_creation` feature, admin or owner rights, and `CHANNEL_STATUS_PRODUCER` in the channel capabilities. Check `newsletterAdminCapabilities` first — without it the server acknowledges and discards the status.

### Status Questions

```js
await sock.sendNewsletterStatus('123456789@newsletter', {
  image: { url: './bg.jpg' },
  question: { text: 'Ask me anything' }
})
```

### Reading Channel Status

```js
const list = await sock.getNewsletterStatuses('123456789@newsletter', { count: 20 })

for (const status of list.statuses) {
  console.log(status.serverId, status.type, status.viewsCount, status.responsesCount)
  console.log(status.adminProfile?.name)
  console.log(status.reactionCounts) // [ { code: '👍', count: 12 } ]
}
```

```js
const updates = await sock.getNewsletterStatusUpdates('123456789@newsletter', {
  count: 20,
  since: 1770000000
})
```

### Channel Status Attribution

```js
await sock.sendMessage('status@broadcast', {
  image: { url: 'https://example.com/status.jpg' },
  caption: 'Shared from Zahan Updates',
  newsletterStatus: {
    newsletterJid: '123456789@newsletter',
    messageId: 42,
    duration: 24,
    hasMultipleReshares: false
  }
}, {
  statusJidList: audienceJids
})
```

```js
const attribution = makeNewsletterStatusAttribution({
  newsletterJid: '123456789@newsletter',
  messageId: 42
})

await sock.sendMessage('status@broadcast', {
  text: 'Channel status',
  contextInfo: {
    statusAttributions: [attribution]
  }
}, {
  statusJidList: audienceJids
})
```

### Who Sent a Channel Message

```js
sock.ev.on('messages.upsert', ({ messages }) => {
  for (const msg of messages) {
    if (!msg.newsletterMeta) continue
    console.log(msg.newsletterMeta.adminProfile.name)               // 'Sahan Hayanasi'
    console.log(msg.newsletterMeta.adminProfile.pictureDirectPath)
    console.log(msg.newsletterMeta.paidPartnership)                 // sponsored post
    console.log(msg.newsletterMeta.aiContent)                       // self-declared AI content
    console.log(msg.newsletterMeta.editTimestamp)
  }
})
```

### Question Answers

```js
const { responses } = await sock.newsletterQuestionResponses('123456789@newsletter', 175, {
  count: 50,
  filter: 'starred',
  searchText: 'price'
})

for (const r of responses) {
  console.log(r.sender.notifyName, r.sender.lid)
  console.log(r.message?.conversation)
  console.log(r.starred, r.replied)
}
```

### Hiding Question Answers

```js
await sock.newsletterQuestionResponseState('123456789@newsletter', questionServerId, responseServerId, 'HIDDEN')
await sock.newsletterQuestionResponseState('123456789@newsletter', questionServerId, responseServerId, 'VISIBLE')
```

### Admin Capabilities

```js
const capabilities = await sock.newsletterAdminCapabilities('123456789@newsletter')
console.log(capabilities)
// [ 'INSIGHTS', 'ADMIN_NOTIFICATIONS', 'PHOTO_POLLS', 'QUESTIONS', 'QUIZ', 'THREAD_MENU' ]
```

### Admin Profile

```js
const info = await sock.newsletterAdminInfo('123456789@newsletter')
// {
//   id: '123456789@newsletter',
//   adminCount: 3,
//   adminProfile: { id, name, picture: { id, directPath } },
//   adminProfilesEnabled: true
// }

const caps = await sock.newsletterAdminCapabilities('123456789@newsletter')
caps.includes('ADMIN_PROFILE')   // whether WhatsApp has enabled this feature for the channel
```

```js
sock.ev.on('newsletter-admin-profile.update', ({ id, adminProfile }) => {
  console.log(id, adminProfile)
  // { id, name, pictureId, pictureDirectPath } — or null if an admin removed theirs
})
```

### Admin Invitations

```js
await sock.newsletterCreateAdminInvite('123456789@newsletter', '6281234567890@s.whatsapp.net')
await sock.newsletterRevokeAdminInvite('123456789@newsletter', '6281234567890@s.whatsapp.net')
await sock.newsletterAcceptAdminInvite('123456789@newsletter')
```

### Pending Admin Invitations

```js
const pending = await sock.newsletterPendingAdminInvites('123456789@newsletter')
// [ { id: '628xxxxxxxxx@s.whatsapp.net', phoneNumber: '628xxxxxxxxx' } ]
```

### Discovery

```js
const recommended = await sock.newsletterRecommended({ limit: 20, countryCodes: ['ID'] })
const similar = await sock.newsletterSimilar('123456789@newsletter', { limit: 20 })
```

### Directory

```js
const list = await sock.newsletterDirectoryList({
  view: 'RECOMMENDED',        // RECOMMENDED | NEW | POPULAR | FEATURED | TRENDING
  categories: ['NEWS'],
  countryCodes: ['ID'],
  limit: 20
})

const found = await sock.newsletterDirectorySearch('zahan', { limit: 20 })
const preview = await sock.newsletterDirectoryCategories({ categories: ['NEWS'], countryCode: 'ID' })
```

### Enforcement and Appeals

```js
const enf = await sock.newsletterEnforcements('123456789@newsletter')

console.log(enf.suspensions)
console.log(enf.adminProfiles)            // enforcement targeting the admin profile feature
console.log(enf.profilePictureDeletions)
console.log(enf.violatingMessages)
console.log(enf.geoSuspensions)
```

```js
{
  enforcementId: '...',
  createdAt: 1770000000,
  violationCategory: 'GENERIC_VIOLATION',
  source: '...',
  appealState: '...',
  appealCreatedAt: undefined,
  appealReasonOptions: [ { reason: 'RM_COPS', label: 'I own the rights' } ],
  appealFormUrl: 'https://...',
  policy: { headline, subtitle, overview, explanation, adminDisclaimer }
}
```

```js
const reports = await sock.newsletterReports()
await sock.newsletterAppealReport(reports[0].report_id, 'RESPONSE_VIOLATES_GUIDELINES')
```

---

## 🪪 Username and Info

### Username

```js
const current = await sock.getUsername()
console.log(current) // { username: 'zahan', state: 'ACTIVE', pin: '1234' }

await sock.setUsername('zahan')
await sock.setUsernamePin('1234')
await sock.removeUsernamePin()
await sock.removeUsername()
```

```js
const { available, suggestions } = await sock.checkUsernameAvailability('zahan')
```

Username rules:

```js
import { validateUsername, isUsernamePin, displayUsername } from 'zahan-baileys'

validateUsername('zahan.user')  // { isValid: true }
validateUsername('sahan.com')       // { isValid: false, errorType: 'INVALID_DOMAIN_SUFFIX' }
isUsernamePin('1234')              // true
displayUsername('sahan')            // '@sahan'
```

### Info / Text Status

```js
await sock.updateTextStatus('Building a bot', { emoji: '🤖', ephemeralDurationSec: 0 })

const mine = await sock.fetchTextStatus(['6281234567890@s.whatsapp.net'])
const about = await sock.fetchAbout('6281234567890@s.whatsapp.net')
console.log(about.status)
```

### Terms of Service Notifications

```js
const notices = await sock.fetchUserNotices()
// [ { id: '20601216', stage: '2', t: '...', version: '...', type: '...' } ]

await sock.updateUserNoticeStage('20601216', 5)
```

### Marketing Opt-Out List

```js
const list = await sock.fetchOptOutList({ category: 'marketing' })

await sock.updateOptOut({
  jid: '6281234567890@s.whatsapp.net',
  category: 'marketing',
  action: 'add',
  reason: 'user_request'
})
```

### Push Settings

```js
const settings = await sock.fetchPushSettings()
```

### Server-Side Link Preview

```js
const preview = await sock.fetchServerLinkPreview('https://example.com')
// { direct_path, hash, title, description, preview_type, thumb_data, width, height }
```

---

## 👥 Group Management

### Creating a Group

```js
const group = await sock.groupCreate(
  'Zahan Community',
  [
    '6281234567890@s.whatsapp.net',
    '6289876543210@s.whatsapp.net'
  ]
)

console.log(group.id)
```

### Adding Members

```js
await sock.groupParticipantsUpdate(
  groupJid,
  ['6281234567890@s.whatsapp.net'],
  'add'
)
```

### Removing Members

```js
await sock.groupParticipantsUpdate(
  groupJid,
  ['6281234567890@s.whatsapp.net'],
  'remove'
)
```

### Promote / Demote

```js
await sock.groupParticipantsUpdate(groupJid, [userJid], 'promote')
await sock.groupParticipantsUpdate(groupJid, [userJid], 'demote')
```

### Changing the Group Description

```js
await sock.groupUpdateDescription(
  groupJid,
  'Welcome to Zahan Community 💜'
)
```

### Subject and Settings

```js
await sock.groupUpdateSubject(groupJid, 'New name')
await sock.groupSettingUpdate(groupJid, 'announcement')
```

### Who May Join and Who May Add

```js
await sock.groupMemberAddMode(groupJid, 'admin_add')
await sock.groupJoinApprovalMode(groupJid, 'on')
```

### Group History Toggle

```js
import { GroupHistoryToggleMode } from 'zahan-baileys'
// GroupHistoryToggleMode = { DEFAULT: 0, ON: 1, OFF: 2 }

sock.ev.on('groups.update', ([update]) => {
  if (update.groupHistoryToggleMode !== undefined) {
    console.log(update.id, GroupHistoryToggleMode[update.groupHistoryToggleMode])
  }
})
```

### Membership Request Queue

```js
const pending = await sock.groupRequestParticipantsList(groupJid)
await sock.groupRequestParticipantsUpdate(groupJid, [userJid], 'approve')
await sock.groupRequestParticipantsUpdate(groupJid, [userJid], 'reject')
```

### Invite Links

```js
const code = await sock.groupInviteCode(groupJid)
console.log('https://chat.whatsapp.com/' + code)

const fresh = await sock.groupRevokeInvite(groupJid)

const preview = await sock.groupGetInviteInfo(code)
await sock.groupAcceptInvite(code)
```

### Disappearing Messages

```js
await sock.groupToggleEphemeral(groupJid, 7 * 24 * 60 * 60)
await sock.groupToggleEphemeral(groupJid, 0)
```

### Reading Groups

```js
const metadata = await sock.groupMetadata(groupJid)
const all = await sock.groupFetchAllParticipating()

await sock.groupLeave(groupJid)
```

---

## 🏘️ Communities

### Creating and Linking

```js
const community = await sock.communityCreate('Zahan Community', 'What this community is for')

const group = await sock.communityCreateGroup('Announcement', [userJid], community.id)

await sock.communityLinkGroup(existingGroupJid, community.id)
await sock.communityUnlinkGroup(existingGroupJid, community.id)

const linked = await sock.communityFetchLinkedGroups(community.id)
```

### Members and Settings

```js
await sock.communityParticipantsUpdate(communityJid, [userJid], 'promote')
await sock.communityUpdateSubject(communityJid, 'New name')
await sock.communityUpdateDescription(communityJid, 'New description')
await sock.communitySettingUpdate(communityJid, 'announcement')
await sock.communityMemberAddMode(communityJid, 'admin_add')
await sock.communityJoinApprovalMode(communityJid, 'on')
await sock.communityToggleEphemeral(communityJid, 7 * 24 * 60 * 60)
```

### Invites and Reading

```js
const code = await sock.communityInviteCode(communityJid)
await sock.communityRevokeInvite(communityJid)
await sock.communityAcceptInvite(code)
const preview = await sock.communityGetInviteInfo(code)

const metadata = await sock.communityMetadata(communityJid)
const all = await sock.communityFetchAllParticipating()
await sock.communityLeave(communityJid)
```

---

## 🔒 Privacy Settings

```js
const settings = await sock.fetchPrivacySettings(true)
```

```js
await sock.updateLastSeenPrivacy('contacts')
await sock.updateOnlinePrivacy('match_last_seen')
await sock.updateDisableLinkPreviewsPrivacy(true)
```

### Default Disappearing Messages

```js
await sock.updateDefaultDisappearingMode(7 * 24 * 60 * 60)
const durations = await sock.fetchDisappearingDuration(jidA, jidB)
```

### Blocking

```js
await sock.updateBlockStatus(jid, 'block')
await sock.updateBlockStatus(jid, 'unblock')
const blocked = await sock.fetchBlocklist()
```

### Reporting Spam

```js
import { SPAM_FLOWS } from 'zahan-baileys'

const report = await sock.reportSpam(jid)
// { jid: '628xxxx@s.whatsapp.net', flow: 'overflow_menu_report', reported: true, node }

await sock.reportSpam(groupJid, {
    flow: SPAM_FLOWS.GroupInfoReport,
    source: senderJid
})
```

---

## 📨 All Message Types

### Why `conversation` Is Sometimes Empty

A message body lives in different fields depending on its type. Always normalise first:

```js
const m = messages[0]
console.log(m.message.conversation)          // undefined
console.log(Object.keys(m.message))          // [ 'groupStatusMessageV2' ]
```

```js
import { normalizeMessageContent, getContentType } from 'zahan-baileys'

const content = normalizeMessageContent(m.message)
const type = getContentType(content)        // 'imageMessage'
const text = content?.conversation || content?.extendedTextMessage?.text
```

The remaining message types are handled the same way: unwrap `viewOnceMessage`, `ephemeralMessage`, `documentWithCaptionMessage`, `editedMessage`, and `viewOnceMessageV2Extension` before reading the content. `getContentType(msg)` returns the name of the populated field.

### Reading Rich Messages

`readRichMessage(msg)` returns a normalised description of interactive, AIRich, and Bloks content, or `null` for a plain message.

---

## 👀 Presence and Read Receipts

```js
await sock.presenceSubscribe(jid)

await sock.sendPresenceUpdate('composing', jid)
await sock.sendPresenceUpdate('recording', jid)
await sock.sendPresenceUpdate('paused', jid)

await sock.sendPresenceUpdate('available')
await sock.sendPresenceUpdate('unavailable')
```

### Marking as Read

```js
await sock.readMessages([msg.key])

await sock.sendReceipt(jid, participant, [messageId], 'read')
await sock.sendReceipts([msg.key], 'read')
```

### Checking Numbers

```js
const results = await sock.onWhatsApp('6281234567890', '6289876543210')
for (const entry of results) {
  console.log(entry.jid, entry.exists)
}
```

#### Checking numbers in bulk

`checkNumbers` checks a list in chunks, caches the answer for five minutes, and remembers missing numbers too, so a bot that validates a contact list does not ask the server the same question twice:

```js
const results = await sock.checkNumbers(['6281234567890', '+6289876543210', 'not a number'], {
  chunkSize: 100,
  concurrency: 3,
  delayMs: 250   // pause between chunks
})
// [{ jid: '6281234567890@s.whatsapp.net', exists: true, cached: false }, ...]

sock.contactCheckStats()   // { hits, misses, keys, ttlMs, max }
sock.clearContactCache()
```

```js
makeWASocket({ auth, contactCheckCache: { ttlMs: 15 * 60 * 1000, max: 10_000 } })
makeWASocket({ auth, contactCheckCache: false })   // always ask the server
```

`onWhatsApp` uses the same cache, so consecutive calls for the same numbers are free.

Looking up a JID by username:

```js
const found = await sock.onWhatsAppUsername('@zahan', 'alternate')
for (const entry of found) {
  console.log(entry.jid, entry.exists)
}

const withPin = await sock.onWhatsAppUsername({ username: 'zahan', pin: '1234' })
```

```js
const names = await sock.getUsernames('628123@s.whatsapp.net', '234256710246613@lid')
for (const entry of names) {
  console.log(entry.jid, entry.username)
}
```

---

## 🗂️ Chat State

`chatModify` handles pin, archive, mute, star, mark-as-unread, delete, and clear:

```js
await sock.chatModify({ archive: true, lastMessages: [msg] }, jid)
await sock.chatModify({ pin: true }, jid)
await sock.chatModify({ mute: 8 * 60 * 60 * 1000 }, jid)
await sock.chatModify({ mute: null }, jid)
await sock.chatModify({ markRead: false, lastMessages: [msg] }, jid)
await sock.chatModify({ star: { messages: [{ id: msg.key.id, fromMe: msg.key.fromMe }], star: true } }, jid)
await sock.chatModify({ clear: true, lastMessages: [msg] }, jid)
await sock.chatModify({ delete: true, lastMessages: [msg] }, jid)
await sock.chatModify({ contact: { fullName: 'Zahan' } }, jid)
```

### History and Resync

```js
await sock.fetchMessageHistory(50, oldestMsgKey, oldestMsgTimestamp)
await sock.requestPlaceholderResend(messageKey)
await sock.resyncAppState(['regular_high'], false)
```

---

## 🏷️ Labels

```js
await sock.addLabel(jid, { id: '1', name: 'Customer', color: 0, deleted: false })

await sock.addChatLabel(jid, labelId)
await sock.removeChatLabel(jid, labelId)

await sock.addMessageLabel(jid, messageId, labelId)
await sock.removeMessageLabel(jid, messageId, labelId)
```

---

## 🛍️ Business and Catalog

```js
const profile = await sock.getBusinessProfile(jid)
await sock.updateBusinessProfile({ description: 'Zahan Shop', address: 'Colombo', email: 'hello@example.com' })

const catalog = await sock.getCatalog({ jid, limit: 10 })
const collections = await sock.getCollections(jid, 51)
const order = await sock.getOrderDetails(orderId, tokenBase64)
```

### Managing Products

```js
const created = await sock.productCreate({
  name: 'Zahan Sticker Pack',
  description: 'A pack of stickers',
  price: 15000,
  currency: 'IDR',
  isHidden: false,
  images: [{ url: 'https://example.com/product.jpg' }]
})

await sock.productUpdate(created.id, { price: 20000 })
await sock.productDelete([created.id])
```

### Profile and Quick Replies

```js
await sock.updateProfileName('Zahan')
await sock.updateCoverPhoto(buffer)
await sock.addOrEditQuickReply({ shortcut: 'hi', message: 'Hello!', keywords: ['hello'] })

await sock.addOrEditContact(jid, { fullName: 'Zahan' })
await sock.removeContact(jid)
```

### Re-fetching Expired Media

```js
const refreshed = await sock.updateMediaMessage(msg)
```

### Group Member Labels

```js
await sock.updateMemberLabel(groupJid, 'Treasurer')
// { jid: '12345-67890@g.us', label: 'Treasurer', messageId: '3EB0...' }

await sock.removeMemberLabel(groupJid)
```

```js
sock.ev.on('group.member-tag.update', ({ groupId, participant, label }) => {
  console.log(participant, 'in', groupId, 'is now', label)
})
```

---

## 📞 Calls

```js
import { CALL_AUDIO_PREFIX, CALL_VIDEO_PREFIX } from 'zahan-baileys'

const token = await sock.createCallLink('video')
console.log(CALL_VIDEO_PREFIX + token)

const scheduled = await sock.createCallLink('audio', { startTime: Math.floor(Date.now() / 1000) + 3600 })
console.log(CALL_AUDIO_PREFIX + scheduled)

await sock.rejectCall(callId, callFrom)
```

### Placing a Voice Call

```js
import { makeVoipClient } from 'zahan-baileys'

sock.ev.on('connection.update', async ({ connection }) => {
    if (connection !== 'open') {
        return
    }

    const voip = await makeVoipClient(sock)
    const call = await voip.call('628123456789', {
        durationMs: 60000,
        audioSource: './hello.mp3'
    })

    call.on('ringing', () => console.log('ringing'))
    call.on('connected', () => console.log('answered'))
    call.on('ended', reason => console.log('ends:', reason))

    await call.waitForEnd()
})
```

```js
const voip = await makeVoipClient(sock)

sock.ev.on('connection.update', async ({ connection }) => {
    if (connection === 'open') {
        await voip.attach(sock)
    }
})
```

### Playing an Audio Queue

```js
const call = await voip.call('628123456789', {
    playlist: ['one.mp3'],
    durationMs: 0
})
```

```js
const call = await voip.call('628123456789', {
    playlist: [await findTrack('first song')],
    idleGraceMs: 30000,
    durationMs: 0
})

call.on('track', track => console.log('memutar', track))
call.on('trackend', track => console.log('finished', track))

call.on('idle', async () => {
    const next = await findTrack(queue.shift())
    if (next) {
        call.enqueue(next)
    }
})

await call.waitForEnd()
```

### Video Calls

```js
const call = await voip.call('628123456789', {
    video: true,
    videoPlaylist: ['clip.mp4'],
    playlist: ['song.mp3'],
    durationMs: 0
})

call.on('videotrack', track => console.log('now showing', track))
```

```js
const call = await voip.callGroup('12345-67890@g.us', {
    video: true,
    videoPlaylist: ['clip.mp4']
})
```

```js
await voip.call('628123456789', { video: true, videoSource: './poster.jpg', playlist: ['song.mp3'] })
```

### Screen Sharing

```js
const call = await voip.call('628123456789', {
    screenShare: true,
    videoPlaylist: ['slide.png'],
    playlist: ['narration.mp3']
})
```

### Group Calls

```js
const call = await voip.callGroup('12345-67890@g.us', {
    playlist: ['one.mp3', 'two.mp3'],
    idleGraceMs: 30000,
    durationMs: 0
})
```

```js
const call = await voip.joinGroupCall({
    callId,
    callCreatorJid,
    groupJid,
    playlist: ['one.mp3']
})
```

### Logging Out

```js
await sock.logout()
```

---

## 📷 Profile Photos

### Reading a Profile Photo URL

```js
const url = await sock.profilePictureUrl(jid, 'image')
console.log(url)
```

### Changing a Profile Photo

```js
await sock.updateProfilePicture(jid, {
  url: 'https://example.com/profile.jpg'
})
```

### A Vertical Photo Without a Square Crop

By default the photo is cropped to a square. Pass `crop: false` to keep the whole frame: the image is
fitted by its longest side and the empty sides are filled with a blurred copy of the photo, so nothing
is cut off.

```js
await sock.updateProfilePicture(jid, { url: './portrait.jpg' }, { width: 720, height: 720 }, {
  crop: false,          // same as fit: 'contain'
  background: 'blur',   // or any css color such as '#101010'
  quality: 90
})
```

```js
// send the photo at its own aspect ratio and let the client decide
await sock.updateProfilePicture(jid, { url: './portrait.jpg' }, undefined, { fit: 'none' })

// your own profile photo
await sock.setProfilePicture({ url: './portrait.jpg' }, undefined, { crop: false })
```

| `fit` | Result |
| --- | --- |
| `'cover'` (default) | square crop, the original behaviour |
| `'contain'` | the entire frame is visible, padded with a blurred background |
| `'none'` | the photo is sent at its own aspect ratio |

`crop: false` and `square: false` are shorthand for `fit: 'contain'`. Generating the padded layout
needs `sharp`; without it the library refuses instead of silently cropping your photo.

### Removing a Profile Photo

```js
await sock.removeProfilePicture(jid)
```

---

## 🧰 Useful Exports

```js
import {
  makeWASocket,
  useMultiFileAuthState,
  useSingleFileAuthState,
  useSqliteAuthState,
  usePostgresAuthState,
  useMySQLAuthState,
  useMongoAuthState,
  useRedisAuthState,
  useNekoDBAuth,
  makeCacheableSignalKeyStore,
  makeInMemoryStore,
  DisconnectReason,
  jidDecode,
  jidEncode,
  jidNormalizedUser,
  generateWAMessageFromContent,
  prepareWAMessageMedia,
  Button,
  ButtonV2,
  Carousel,
  AIRich,
  Toolkit,
  MessageBuilder,
  MB,
  MESSAGE_BUILDER_VERSION,
  TTLCache,
  createSessionManager,
  makeMultiSessionManager,
  createConcurrencyLimiter,
  createSharedGroupMetadataCache,
  classifyRetryError,
  makeSessionRecovery,
  SESSION_RECOVERY_DEFAULTS
} from 'zahan-baileys'
```

The builder version is exported as a constant:

```js
console.log(MESSAGE_BUILDER_VERSION)
console.log(MessageBuilder.VERSION)
```

### Internal Caches

```js
const userDevicesCache = config.userDevicesCache || new TTLCache({ stdTTL: 300 })
```

### When to Import `TTLCache`

```js
import makeWASocket, { TTLCache } from 'zahan-baileys'

const sock = makeWASocket({
  auth,
  userDevicesCache: new TTLCache({ stdTTL: 600, maxKeys: 50000 })
})
```

---

## 🔄 Updating the WhatsApp Web Version

The whole update chain is one command:

```bash
npm run wa:update
```

It reads the pinned revision, samples the live revision, downloads the bundle, parses the protobuf specs, compares snapshots, and runs a round-trip encoder over the fields. Reports are written to `.wa-bundle/report.md` and `.wa-bundle/report.json`.

Apply a safe bump:

```bash
npm run wa:update -- --apply
```

Supporting commands:

| Command | Purpose |
|---|---|
| `npm run wa:diff -- <old> <new>` | Diff two snapshots only |
| `npm run check:proto` | Check for protobuf gaps only |
| `npm run sync:proto` | Add missing protobuf fields to `WAProto` |
| `npm run verify:proto` | Round-trip encoder only |
| `npm run verify:mex` | Match each `w:mex` query against persisted bundle queries |
| `npm run fetch:bundle -- <dir>` | Download the raw bundle to a directory |
| `npm run audit:apk -- <dir>` | Compare `WAProto` with the classes in an Android APK |

```bash
npm run verify:mex
PROTO_BUNDLE_DIR=.wa-bundle/1047416414 npm run verify:mex
```

```
npm run audit:apk -- /path/to/extracted-apk
```

```
npm run audit:apk -- /path/to/extracted-apk /dev/null --json gaps.json
npm run sync:proto -- --gaps gaps.json
npm run verify:proto
```

Android-only fields are reported before they are added:

```
ANDROID ONLY Message.AlbumMessage.caption — safe to decode, send only when intentional
```

Keep generated snapshots out of Git:

```gitignore
node_modules/
npm-debug.log*
```

> **Rollout note.** `sw.js` and the chunk CDN can disagree while a release is being rolled out. The report distinguishes the advertised live revision from the revision actually analysed, and every conclusion — including `--apply` — uses the analysed one.

---

## ⏰ Scheduled Messages

```js
import {
  encodeScheduledMessage,
  decodeScheduledMessage,
  buildScheduledMsgMetaNode,
  buildUnscheduleProtocolMessage,
  isScheduledTimeValid,
  SCHEDULED_MSG_WINDOW
} from 'zahan-baileys'

const at = Math.floor(Date.now() / 1000) + 3600
if (!isScheduledTimeValid(at)) throw new Error('outside the allowed window')

const scheduled = encodeScheduledMessage({ conversation: 'sent later' })
// { revealKey, revealKeyId, encIv, encPayload, message: { conditionalRevealMessage } }

const meta = buildScheduledMsgMetaNode({
  scheduledTimestampS: at,
  revealKeyId: scheduled.revealKeyId,
  revealKey: scheduled.revealKey
})
// <meta type="scheduled_message" st="…"><key rkid="…">{32 byte}</key></meta>

await sock.relayMessage(jid, scheduled.message, {
  messageId: sock.generateMessageTag(),
  additionalNodes: [meta]
})
```

Decode a scheduled message when it arrives:

```js
const message = decodeScheduledMessage(msg.message, revealKey)
```

Unschedule or send it early:

```js
await sock.relayMessage(jid, buildUnscheduleProtocolMessage(scheduledKey), { messageId })
```

---

## 🧪 Modern WhatsApp Message APIs

These helpers cover the message shapes introduced in newer WhatsApp Web releases:

```js
import {
  makeNewsletterStatusAttribution,
  LOCATION_BROADCAST_JID,
  isJidLocationBroadcast
} from 'zahan-baileys'
```

### Message Key

```js
{
  remoteJid: 'status@broadcast',        // the chat it belongs to
  fromMe: false,                        // whether this account sent it
  id: '3EB03AC13066A48D44FF59',         // its message id
  participant: '628000@s.whatsapp.net'  // who sent it, in a group or in status
}
```

### Messages You Send

```js
const myStatus = await sock.sendMessage('status@broadcast', {
  image: { url: './foto.jpg' },
  caption: 'hello everyone'
}, { statusJidList })

console.log(myStatus.key)
// { remoteJid: 'status@broadcast', fromMe: true, id: '3EB03AC13066A48D44FF59' }
```

```js
const myGroupStatus = await sock.sendMessage(groupJid, { text: 'hello group', groupStatus: true })
// key: { remoteJid: '120363000000000000@g.us', fromMe: true, id: '…' }
```

### Messages You Receive

```js
sock.ev.on('messages.upsert', async ({ messages }) => {
  for (const m of messages) {
    if (m.key.remoteJid !== 'status@broadcast') continue

    console.log(m.key)
    // { remoteJid: 'status@broadcast', fromMe: false, id: '…', participant: '628000@s.whatsapp.net' }
  }
})
```

```js
const prompts = new Map()

sock.ev.on('messages.upsert', ({ messages }) => {
  for (const m of messages) {
    if (m.key.remoteJid === 'status@broadcast' && !m.key.fromMe) {
      prompts.set(m.key.id, m.key)
    }
  }
})

// …later
await sock.sendMessage('status@broadcast', {
  text: 'join in!',
  addYours: prompts.get(chosenId)
}, { statusJidList })
```

### Messages People Reply To

```js
const context = m.message?.extendedTextMessage?.contextInfo
const quotedKey = context && {
  remoteJid: m.key.remoteJid,
  fromMe: context.participant === sock.user.id,
  id: context.stanzaId,
  participant: context.participant
}
```

### Photo Polls

```js
await sock.sendMessage(jid, {
  poll: {
    name: 'Which cover?',
    values: [
      { name: 'Colombo', image: { url: './colombo.jpg' } },
      { name: 'Kandy', image: { url: './kandy.jpg' } }
    ],
    selectableCount: 1
  }
})
```

### Question Messages

```js
await sock.sendMessage(jid, {
  question: {
    text: 'Which feature should be added next?'
  }
})
```

```js
await sock.sendMessage('123456789@newsletter', {
  question: {
    text: 'Which update do you want next?'
  }
})
```

The question stanza:

```xml
<message to="123456789@newsletter" id="MESSAGE_ID" type="text">
  <meta questiontype="question"/>
  <plaintext>PROTO_MESSAGE</plaintext>
</message>
```

### Incoming Question Answers

```js
await sock.sendMessage(jid, {
  questionResponse: {
    key: questionMessage.key,
    text: 'MessageBuilder'
  }
})
```

### Question Replies

```js
await sock.sendMessage('123456789@newsletter', {
  questionReply: {
    text: 'Good choice, this is what we build next',
    serverQuestionId: 175,
    quotedQuestion: questionMessage.message,   // opsional
    quotedResponse: responseMessage.message    // opsional
  }
})
```

### Question Answers in Status

```js
await sock.sendMessage(jid, {
  statusQuestionAnswer: {
    key: statusQuestion.key,
    text: 'Zahan Baileys'
  }
})
```

### Status Quote Messages

```js
await sock.sendMessage(jid, {
  statusQuoted: {
    originalStatusId: statusMessage.key,
    type: 'QUESTION_ANSWER',
    text: 'Quoted status reply'
  }
})
```

### Status Sticker Interaction

```js
await sock.sendMessage(jid, {
  statusStickerInteraction: {
    key: statusMessage.key,
    stickerKey: 'heart',
    type: 'REACTION'
  }
})
```

### Status Notifications

```js
await sock.sendMessage(jid, {
  statusNotification: {
    responseMessageKey: responseMessage.key,
    originalMessageKey: statusMessage.key,
    type: 'STATUS_RESHARE'
  }
})
```

### Channel Admin Invitations

```js
await sock.sendMessage(userJid, {
  newsletterAdminInvite: {
    newsletterJid: '123456789@newsletter',
    newsletterName: 'Zahan Updates',
    caption: 'Join as an admin',
    inviteExpiration: Math.floor(Date.now() / 1000) + 86400
  }
})
```

### Channel Follower Invitations V2

```js
await sock.sendMessage(userJid, {
  newsletterFollowerInvite: {
    newsletterJid: '123456789@newsletter',
    newsletterName: 'Zahan Updates',
    caption: 'Follow this channel'
  }
})
```

### Custom Status Audience (Close Friends)

```js
await sock.sendMessage('status@broadcast', {
  text: 'Hello besties 💜',
  statusAudience: {
    listName: 'Besties',
    listEmoji: '💜'
  }
}, {
  statusJidList: bestiesJids
})
```

```js
await sock.sendMessage('status@broadcast', {
  image: { url: './foto.jpg' },
  caption: 'just for you',
  statusAudience: 'Besties'
}, { statusJidList: bestiesJids })
```

```js
await sock.sendMessage('status@broadcast', { text: 'hello', statusAudience: {} }, { statusJidList })
// → { audienceType: 1, listName: 'Close friends', listEmoji: '⭐' }
```

Group status audience:

```js
await sock.sendMessage(groupJid, {
  text: 'hello group',
  groupStatus: true
})
```

```js
await sock.sendMessage(groupJid, {
  text: 'hello group',
  groupStatus: true,
  statusAudience: { listName: 'Besties', listEmoji: '💜' }
})
```

```jsonc
{
  "groupStatusMessageV2": {
    "message": {
      "extendedTextMessage": {
        "text": "hello group",
        "contextInfo": {
          "statusAudienceMetadata": {
            "audienceType": 1,
            "listName": "Besties",
            "listEmoji": "💜"
          },
          "isGroupStatus": true
        }
      }
    }
  }
}
```

The fields:

```js
import { makeStatusAudienceMetadata, proto } from 'zahan-baileys'

makeStatusAudienceMetadata({ listName: 'Work', listEmoji: '💼', audienceType: 'CLOSE_FRIENDS' })
makeStatusAudienceMetadata({ listName: 'Work', audienceType: proto.ContextInfo.StatusAudienceMetadata.AudienceType.CLOSE_FRIENDS })
```

```js
await sock.sendMessage('status@broadcast', {
  text: 'Hello besties',
  contextInfo: {
    statusAudienceMetadata: makeStatusAudienceMetadata({ listName: 'Besties', listEmoji: '💜' })
  }
}, { statusJidList: bestiesJids })
```

Reading what you receive:

```js
import { normalizeMessageContent, getContentType } from 'zahan-baileys'

const content = normalizeMessageContent(m.message)
const audience = content?.[getContentType(content)]?.contextInfo?.statusAudienceMetadata

if (audience) {
  console.log(audience.listEmoji, audience.listName)   // 💜 Besties
}
```

Keeping the "Close friends" name:

```js
const sent = await sock.sendMessage('status@broadcast', {
  text: 'Hello besties',
  statusAudience: { listName: 'Besties', listEmoji: '💜' }
}, { statusJidList })

console.log(sent.message.extendedTextMessage.contextInfo.statusAudienceMetadata)
// StatusAudienceMetadata { audienceType: 1, listName: 'Besties', listEmoji: '💜' }
```

### Add Yours

```js
await sock.sendMessage('status@broadcast', {
  text: 'join in!',
  addYours: promptStatus.key
}, { statusJidList })
```

```jsonc
{
  "messageContextInfo": {
    "messageAssociation": {
      "associationType": 8,
      "parentMessageKey": { "remoteJid": "status@broadcast", "id": "ABC123", "participant": "628000@s.whatsapp.net" }
    }
  },
  "extendedTextMessage": { "text": "join in!" }
}
```

```js
await sock.sendMessage('status@broadcast', {
  image: { url: './answer.jpg' },
  caption: 'join in!',
  addYours: promptStatus.key
}, { statusJidList })
```

```js
await sock.sendMessage('status@broadcast', {
  text: 'join in!',
  addYours: { key: promptStatus.key, type: 'STATUS_ADD_YOURS_AI_IMAGINE' }
}, { statusJidList })
```

### Other Associations

```js
import { AssociationType } from 'zahan-baileys'

await sock.sendMessage('status@broadcast', {
  text: 'answer',
  messageAssociation: {
    type: AssociationType.STATUS_QUESTION,
    parentMessageKey: questionStatus.key,
    messageIndex: 0
  }
}, { statusJidList })
```

### Notifying the Original Poster

```js
await sock.sendMessage(promptAuthorJid, {
  statusNotification: {
    responseMessageKey: myStatus.key,
    originalMessageKey: promptStatus.key,
    type: 'STATUS_ADD_YOURS'
  }
})
```

### Mentions in Status

```js
await sock.sendMessage(
  ['628000@s.whatsapp.net', '120363000000000000@g.us'],
  { image: { url: './foto.jpg' }, caption: 'hello everyone' },
  { delayMs: 1500 }
)
```

```js
const myStatus = await sock.sendMessage('status@broadcast', { text: 'hello everyone' }, { statusJidList })

await sock.sendMessage(userJid, { statusMention: { key: myStatus.key } })
await sock.sendMessage(groupJid, { statusMention: { key: myStatus.key, group: true } })
```

```js
import { makeStatusMentionMessage } from 'zahan-baileys'

const content = makeStatusMentionMessage({ key: myStatus.key, group: false })
// { statusMentionMessage: { message: { protocolMessage: { key, type: 25 } } } }
```

### Group Status Reactions

```js
await sock.sendMessage(groupJid, {
  groupStatusReaction: {
    key: groupStatusMessage.key,
    text: '❤️'
  }
})
```

### Adding Poll Options

```js
await sock.sendMessage(jid, {
  pollAddOption: {
    pollCreationMessageKey: pollMessage.key,
    option: 'New option'
  }
})
```

### Comment Messages

```js
await sock.sendMessage(jid, {
  comment: {
    targetMessageKey: targetMessage.key,
    content: {
      text: 'Comment on this message'
    }
  }
})
```

### Event Invitation Messages

```js
await sock.sendMessage(jid, {
  eventInvite: {
    eventId: 'zahan-event-001',
    eventTitle: 'Zahan Community Event',
    startTime: new Date(Date.now() + 3600000),
    endTime: new Date(Date.now() + 7200000),
    caption: 'See you there'
  }
})
```

### Scheduled Calls

```js
const created = await sock.sendMessage(jid, {
  scheduledCall: {
    scheduledTimestampMs: new Date(Date.now() + 3600000),
    callType: 'VIDEO',
    title: 'Zahan Call'
  }
})
```

```js
await sock.sendMessage(jid, {
  scheduledCallEdit: {
    key: created.key,
    editType: 'CANCEL'
  }
})
```

### Live Location Broadcast Marker

```js
console.log(LOCATION_BROADCAST_JID)
console.log(isJidLocationBroadcast('location@broadcast'))
```

### Low-Level Builder

```js
import {
  makeQuestionMessage,
  makeQuestionResponseMessage,
  makeStatusQuestionAnswerMessage,
  makeStatusQuotedMessage,
  makeStatusStickerInteractionMessage,
  makeStatusNotificationMessage,
  makeNewsletterAdminInviteMessage,
  makeNewsletterFollowerInviteMessage,
  makePollAddOptionMessage,
  makeCommentMessage,
  makeEventInviteMessage,
  makeScheduledCallCreationMessage,
  makeScheduledCallEditMessage,
  makeGroupStatusReactionMessage,
  makeNewsletterStatusAttribution,
  makeGroupStatusAttribution,
  makeStatusAudienceMetadata
} from 'zahan-baileys'
```

---

## 🔐 Account Security

A WhatsApp session is bearer credentials. The phone number stays yours, but whoever holds `creds.json` (or the database row) can send, read, and link devices as you until you log out every linked device. This section keeps that file from being a free pass.

### Seal the session

```js
import { createAuthVault } from 'zahan-baileys'

const vault = await createAuthVault({ secret: process.env.SESSION_SECRET })
console.log(vault.fingerprint) // log this; never log the secret
```

`createAuthVault` derives a 256-bit key with scrypt (`N = 2^15`, `r = 8`, `p = 1` by default) and returns an object with `seal(record, plaintext)`, `open(record, envelope)`, `isSealed(value)`, `fingerprint`, and `rotate(nextSecret)`. The envelope is `zvault1.<salt>.<iv>.<tag>.<ciphertext>` in base64url, so it survives files, JSON columns, Redis hashes, and message queues unchanged.

What makes it stronger than a plain AES call:

- **Authenticated**: GCM authenticates the ciphertext, so a modified record fails with `AUTH_VAULT_DAMAGED` instead of decrypting to garbage.
- **Bound to the record name**: `creds:creds` and `session:947…` are part of the additional data. Copying a valid sealed value over another key breaks the tag.
- **Per-install salt**: every vault starts with a random 16-byte salt, stored inside each envelope, so two bots with the same passphrase still derive different keys.
- **Fresh IV per write**: a 12-byte random IV, never reused.
- **Explicit failures**: plaintext records raise `AUTH_VAULT_PLAINTEXT`; a short secret raises `AUTH_VAULT_INVALID_SECRET` unless `allowWeakSecret: true`.

The factories accept either `vault` or `secret` — with `secret` they build the vault for you and return it in the result, which is what the audit below wants:

```js
const { state, saveCreds, vault } = await useMultiFileAuthState('./session', { secret: process.env.SESSION_SECRET })
```

### Migrate and rotate an existing session

Plaintext records are refused on purpose; reading them silently would make the vault decorative. Convert once with a helper that reads each file, seals it, verifies the round trip, and replaces it atomically:

```js
import { createAuthVault, migrateMultiFileSession } from 'zahan-baileys'

const vault = await createAuthVault({ secret: process.env.SESSION_SECRET })
const result = await migrateMultiFileSession('./session', { vault })
console.log(result) // { total, migrated, rotated, skipped, failed, fingerprint }
```

Rotating the passphrase is the same call with the old vault supplied:

```js
const next = await vault.rotate(newSecret)
await migrateMultiFileSession('./session', { vault: next, from: vault })
```

For SQL, Mongo, and Redis there is no folder to walk; pass `allowPlaintext: true` once, then call `saveCreds()` — the next write seals the record. `encryptAuthStore(store, vault)` wraps any store with the `read`/`readMany`/`write`/`apply` interface if you built your own.

### Audit before you deploy

```js
import { auditAccountSecurity, formatAccountSecurityReport } from 'zahan-baileys'

const report = await auditAccountSecurity({
  authState: state,
  vault,
  sessionPath: './session',
  preKeyCount: 20
})

console.log(formatAccountSecurityReport(report))
if (!report.safe) throw new Error('session is not safe to deploy')
```

The report carries `score` (0–100), `grade` (`A`–`F`), `safe`, per-severity counts, and one entry per finding with a copy-pasteable `fix`. Checks:

| Check | Severity | Meaning |
|---|---|---|
| `session-plaintext` | critical | A stored record still contains readable Signal keys |
| `creds-keys-missing` | critical | Noise key, signed identity key, signed pre-key, or adv secret is absent |
| `session-vault-missing` | high | The session is not sealed |
| `session-permissions` / `session-file-permissions` | high | Group or world readable on POSIX |
| `creds-me-missing` | high | Registered but no account id |
| `pairing-incomplete` | high | A pairing code was requested and never finished |
| `prekey-low` | medium | Fewer than 5 pre-keys remain |
| `session-path-missing` | medium | The folder or file does not exist |
| `session-not-paired` | info | Expected before the first QR scan |
| `session-vault` | info | Vault enabled, with the key fingerprint |

Throwing variant:

```js
import { assertAccountSecurity } from 'zahan-baileys'

await assertAccountSecurity({ authState: state, vault, sessionPath: './session' })
```

It throws `AccountSecurityError` with `code: 'ACCOUNT_SECURITY_UNSAFE'` and the full `report`, so a bot can refuse to start instead of running with a world-readable session.

### Tighten the file modes

The file backends now create sessions with `0600` files and a `0700` folder. Sessions that predate that, or a shared host where another user could read the old folder, need one pass:

```js
import { restrictSessionPermissions } from 'zahan-baileys'

await restrictSessionPermissions('./session') // files 0600, folder 0700
```

### What this protects, and what it does not

It stops a stolen backup, a copy of the database, a leaked object-storage key, a session folder pushed to GitHub, or another local user reading the keys. It does not stop a rollback to an older, still valid sealed copy of the session, a host that is already compromised while the bot runs — the secret has to be in memory to decrypt — and it does not change anything on WhatsApp's side: two-step verification, passkeys, and approving linked devices still happen on your phone. Treat the secret like a password, keep it in the environment or a secret manager, and log the fingerprint, never the secret.

---

## 🛡️ Account Health Signals

### New-Chat Message Quota

```js
const cap = await sock.fetchNewChatMessageCap()
```

### Reachout Timelock

```js
const lock = await sock.fetchAccountReachoutTimelock()
```

```js
sock.ev.on('connection.update', ({ reachoutTimeLock }) => {
  if (reachoutTimeLock?.isActive) stopSending()
})
```

### Using It as a Safety Guard

```js
const guard = async () => {
  const lock = await sock.fetchAccountReachoutTimelock()
  if (lock.isActive) return { send: false, reason: 'reachout timelock until ' + lock.timeEnforcementEnds }

  const cap = await sock.fetchNewChatMessageCap()
  if (cap.capped) return { send: false, reason: 'new-chat quota used up until ' + new Date(cap.cycleEnd * 1000) }
  if (cap.warned) return { send: false, reason: 'WhatsApp has already warned this account: ' + cap.status }
  if (cap.remaining !== undefined && cap.remaining < 10) return { send: false, reason: 'only ' + cap.remaining + ' left in this cycle' }

  return { send: true, remaining: cap.remaining }
}
```

---

## 🧩 Plugins & Middleware

Extend the socket without forking it. Plugins have a `start`/`stop` lifecycle and subscribe to socket events with full fault isolation — a throwing listener never breaks dispatch and is counted per plugin. Middleware is a transform pipeline for outgoing message content. `sock.diagnose()` returns one JSON-safe operational snapshot.

```js
const sock = makeWASocket({
  auth,
  logger,
  plugins: [{
    name: 'anti-link',
    events: ['messages.upsert'],
    onEvent(event, { messages }) {
      for (const message of messages ?? []) {
        if (message.key?.fromMe === false && /https?:\/\//i.test(message.message?.conversation ?? '')) {
          console.log('link detected from', message.pushName)
        }
      }
    }
  }]
})

sock.plugins.list()          // [{ name, started, events, errors }]
console.log(JSON.stringify(await sock.diagnose(), null, 2))
```

```js
import { createMessageMiddlewareChain } from 'zahan-baileys'

const chain = createMessageMiddlewareChain({ logger })
chain.use(content => ({ ...content, linkPreview: false }))

const send = async (jid, content, options) => {
  const final = await chain.apply(jid, content)
  return final === false ? null : sock.sendMessage(jid, final, options)
}
```

Full guide: [Plugins, middleware & diagnostics](docs/en/plugins-and-middleware.md).

---

## 🐞 Troubleshooting
## 🪶 Low-Memory Mode (512 MB)

The socket ships with a resource guard and bounded caches so a bot can run on a 512 MB panel. Defaults
already apply; the options below let you tighten them further.

For the full performance toolkit — named profiles (`nano`, `low-memory`, `balanced`, `high-performance`),
message deduplication, request coalescing, lazy logging, and `sock.performance.stats()` — see the
[Performance configuration guide](docs/en/performance.md). Quick version:

```js
const sock = makeWASocket({ auth: state, performanceProfile: 'nano' })
// or tune individual knobs:
const sock2 = makeWASocket({
  auth: state,
  performanceProfile: 'high-performance',
  performance: { dedupe: { ttlMs: 45000, max: 5000 }, memoryMonitorMs: 30000 }
})
```

```js
const socket = makeWASocket({
  auth: state,
  syncFullHistory: false,          // the default; history sync is the largest startup memory spike
  resourceGuard: {
    intervalMs: 5 * 60 * 1000,     // how often stale temp media is swept
    staleTempFileMs: 60 * 60 * 1000,
    heapUsageRatio: 0.85,          // trim caches when the heap passes this share of the limit
    cleanTempFiles: true,
    trimCaches: true
  }
})
```

```js
await socket.getResourceUsage()
// { memory: { rssMb, heapUsedMb, heapLimitMb, ... },
//   storage: { tempDir, tempFiles, tempBytes, freeMb, ... },
//   caches: { userDevicesCache, outboundResendCache, ... } }

await socket.trimMemory()
// { clearedCaches, removedTempFiles, freedTempBytes, garbageCollected, ... }

await socket.getResourceUsage()
```

Helpers:

```js
import { getMemoryUsage, getStorageUsage, cleanupTempMedia, trimSocketCaches, getTempMediaDirectory } from 'zahan-baileys'

getMemoryUsage()                       // process.memoryUsage() in MB plus the V8 heap limit
await getStorageUsage()                // temp media size and free disk space
await cleanupTempMedia({ maxAgeMs: 10 * 60 * 1000 })
trimSocketCaches(socket)
```

What the library does for you:

- Media temp files live in `<os tmpdir>/zahan-baileys` (override with `ZAHAN_TMP_DIR`), so the sweep can
  never touch another process's files. Files are deleted after every upload and stale leftovers are
  removed by the guard.
- View-once media, media downloads, and uploads are streamed by default instead of being buffered.
- Signal key, device, retry, and sent-message caches have explicit entry limits instead of the old
  20 000-entry default.
- `makeInMemoryStore({ maxMessagesPerChat: 100 })` caps the store so long-running bots do not grow
  without bound.
- The guard's timer is `unref`'d and cleans up when the socket closes.

Recommended start command for a 512 MB container:

```bash
node --max-old-space-size=384 index.js
```

---


### `Cannot read properties of undefined (reading 'undefined')` when replying

```
TypeError: Cannot read properties of undefined (reading 'undefined')
    at generateWAMessageFromContent (.../lib/Utils/messages.js:1443:64)
    at generateWAMessage (.../lib/Utils/messages.js:1507:12)
    at async Object.sendMessage (.../lib/Socket/messages-send.js:1300:33)
    at async Object.before (.../plugins/system/_firstchat.js:18:9)
```

The library logs a warning and sends without the quote:

```
WARN  nothing quotable here, sending without the quote
      jid: "120363000000000000@g.us"  quotedId: "3EB0…"  quotedContentType: undefined
```

Normalise the quoted message before building a reply:

```js
import { normalizeMessageContent, getContentType } from 'zahan-baileys'

const quotable = !!getContentType(normalizeMessageContent(m.message))
await sock.sendMessage(m.key.remoteJid, { text: 'hello' }, quotable ? { quoted: m } : {})
```

### The bot answers in every group except one

```
WARN  sender key did not reach every device, leaving them unmarked so the next send retries
      jid: "120363000000000000@g.us"
      skipped: [ "628000:12@s.whatsapp.net" ]
```

Reset that group's sender key distribution session:

```js
const reset = await sock.resetGroupSenderKey('120363000000000000@g.us')
console.log(reset)
// { jid: '120363000000000000@g.us', cleared: 4, devices: [ '628000:12@s.whatsapp.net', … ] }

await sock.sendMessage('120363000000000000@g.us', { text: 'hello' })
```

### The pairing code must be exactly 8 characters

```js
await sock.requestPairingCode(phone, 'ZAHAN01')
```

Use letters and digits only, with no separators.

### The pairing code appears but the phone never shows a prompt

Open WhatsApp → Linked Devices → Link with phone number and type the code manually. If the code is accepted, registration succeeded and only the push notification failed.

### The pairing request is rejected with 409

You have tried too often. Wait a few hours before trying again.

### `Socket is required`

Builders need a socket instance:

```js
const button = new MB.Button(sock)
```

### Buttons or AIRich render differently

Rendering is client-side and gated by feature flags. Use `Button`, `ButtonV2`, or `Carousel` for cards that must always render.

### I get an LID instead of a phone-number JID

WhatsApp now uses `@lid` addresses. Use `remoteJidAlt` / `senderAlt` when present and consult the LID/PN mapping helpers.

### The session was logged out

Delete the session folder and pair again. Never reconnect in a tight loop when the disconnect reason is `loggedOut`.

---

## 🙏 Credits

### Project Maintainer

**SAHAN OFC** — owner and developer of `zahan-baileys`. 🇱🇰 Sri Lanka · [www.sahanhost.qzz.io](https://www.sahanhost.qzz.io)

### Baileys / Upstream

This distribution builds on the Baileys ecosystem. The original upstream copyright and permission notice are preserved in [LICENSE](LICENSE), with additional provenance in [NOTICE.md](NOTICE.md).

### Fork Contributions / Sources

The integrated MessageBuilder keeps its original author watermark in `src/MessageBuilder/index.js`. The VoIP calling stack in `src/Voip/` derives from ShellTear's `baileys-caller` work, ported to ESM and adapted to run on the caller's existing socket.

### Open Source Contributors

Thanks to everyone who reported bugs, sent patches, and documented WhatsApp Web behaviour. Contributions are welcome through GitHub issues and pull requests.

---

<div align="center">
  <p><strong>zahan-baileys</strong> · v1.0.0 · MIT License · Made with 💜 in Sri Lanka</p>
  <p><a href="https://www.sahanhost.qzz.io">Official website</a> · <a href="https://github.com/Shan-droid770/zahan-baileys">GitHub</a> · <a href="https://www.npmjs.com/package/zahan-baileys">npm</a></p>
</div>
