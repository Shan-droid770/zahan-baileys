# Session storage

Auth state holds your credentials and Signal keys. Lose it and you pair again; leak it and someone else can use your account. The package ships several backends, and every one returns the same `{ state, saveCreds }` shape.

Whichever you pick, wire `saveCreds` to the `creds.update` event. Without it, nothing is persisted:

```js
sock.ev.on('creds.update', saveCreds)
```

## Multi-file (default)

One folder, one file per key. Simple, dependency-free, and the right call for a single bot on a single machine.

```js
import { useMultiFileAuthState } from 'zahan-baileys'

const { state, saveCreds } = await useMultiFileAuthState('./session')
```

It writes many small files — a busy account produces thousands of pre-key files. That is normal; deleting them mid-session breaks the session.

## Single file

Everything in one JSON file. Easier to back up or move between hosts, but it slows down as the key set grows because the whole file is rewritten on every change.

```js
import { useSingleFileAuthState } from 'zahan-baileys'

const { state, saveCreds } = await useSingleFileAuthState('./session.json')
```

## Encrypting the session

A session file is bearer credentials: anyone who can read it can use the account without scanning a QR code. Seal it at rest with a vault, and every record is encrypted with AES-256-GCM under a key derived from your secret with scrypt. The record name is authenticated as additional data, so a sealed value cannot be moved to another key and an edited record is rejected instead of decrypted.

```js
import { createAuthVault, useMultiFileAuthState } from 'zahan-baileys'

const vault = await createAuthVault({ secret: process.env.SESSION_SECRET })
const { state, saveCreds } = await useMultiFileAuthState('./session', { vault })
```

Every backend takes the same pair of options, `vault` or `secret`:

```js
await useSingleFileAuthState('./session.json', { secret: process.env.SESSION_SECRET })
await useSqliteAuthState({ dbPath: './session.db', secret: process.env.SESSION_SECRET })
await usePostgresAuthState({ connectionString: process.env.DATABASE_URL, secret: process.env.SESSION_SECRET })
```

Plaintext records are never read silently once a vault is configured; they raise `AUTH_VAULT_PLAINTEXT`. Migrate an existing folder once:

```js
import { migrateMultiFileSession } from 'zahan-baileys'

const result = await migrateMultiFileSession('./session', { vault })
```

Rotate the passphrase with the old vault in hand:

```js
const next = await vault.rotate(newSecret)
await migrateMultiFileSession('./session', { vault: next, from: vault })
```

For a database, pass `allowPlaintext: true` for one run and call `saveCreds()`; the next write seals the row. Keep the secret in the environment or a secret manager, never beside the session. Losing it means pairing again.

## Moving a session to another host

`exportSession` seals the credentials and every signal key into one string; `restoreSession` writes that string into a fresh auth state, so a new panel or server comes up without pairing again:

```js
import { useMultiFileAuthState, exportSession, restoreSession } from 'zahan-baileys'

const { state } = await useMultiFileAuthState('session')
const blob = await exportSession(state, { secret: process.env.SESSION_SECRET })
await writeFile('session.zsess', blob)

const fresh = await useMultiFileAuthState('session')
const result = await restoreSession(fresh.state, blob, { secret: process.env.SESSION_SECRET })
// { creds: true, types: [...], keyCount: 214, missing: [] }
```

Key types the backend cannot list end up in `missing`; `sessionBackupFingerprint(blob)` gives you a 16-character id for logs.

## Auditing the session

```js
import { auditAccountSecurity, formatAccountSecurityReport } from 'zahan-baileys'

const report = await auditAccountSecurity({ authState: state, vault, sessionPath: './session' })
console.log(formatAccountSecurityReport(report))
```

The report scores the session from 0 to 100, assigns a grade, and lists findings such as a plaintext record, world-readable files, missing keys, or a wallet of pre-keys running dry. Use `assertAccountSecurity` instead if the bot should refuse to start when something is wrong:

```js
import { assertAccountSecurity, restrictSessionPermissions } from 'zahan-baileys'

await restrictSessionPermissions('./session')
await assertAccountSecurity({ authState: state, vault, sessionPath: './session' })
```

## Automatic backups

The socket can seal a fresh session backup on a timer, rotate old ones away, and
verify integrity before anything is restored. Backups are written atomically
(temp file + rename, `0600` permissions) and every file carries a SHA-256
fingerprint of its payload; a modified or truncated backup is rejected on read.

```js
const sock = makeWASocket({
  auth: state,
  sessionAutoBackup: {
    dir: './session-backups',
    secret: process.env.SESSION_BACKUP_SECRET, // seals every backup with the Auth Vault
    intervalMs: 6 * 60 * 60 * 1000,            // every 6 hours
    keep: 5                                     // rotation: newest 5 survive
  }
})

await sock.sessionAutoBackup.backupNow('deploy') // on-demand backup
await sock.sessionAutoBackup.list()              // [{ name, createdAt, sealed, valid, ... }]
console.log(sock.sessionAutoBackup.stats())
```

Restore from one (the fingerprint is verified before anything is applied):

```js
import { applySessionPayload } from 'zahan-baileys'

const payload = await sock.sessionAutoBackup.readBackup('zaback-1700000000000-ab12.json')
await applySessionPayload(state, payload)
```

Security properties:

- Without a `vault`/`secret`/`passphrase`, creation throws unless you pass
  `allowPlain: true` explicitly — plain backups store credentials unencrypted,
  the same exposure as a multi-file session, and must be a conscious choice.
- The encryption secret is never written into a backup file; sealed backups
  contain only the vault-sealed blob.
- The timer is `unref`'d, coalesces concurrent backups, honours `minIntervalMs`,
  and is torn down automatically when the socket ends.

`createSessionAutoBackup({ authState, dir, ... })` also works standalone, with
injectable `now`, `random` and `scheduler` for testing.

## SQLite

Keys live in a real database, so concurrent reads and large key sets stay fast. Needs `better-sqlite3` v11, v12, or v13.

```bash
npm i better-sqlite3
```

```js
import { useSqliteAuthState } from 'zahan-baileys'

const { state, saveCreds } = await useSqliteAuthState({ dbPath: './session.db' })
```

If the rest of your bot already has a connection, hand that connection over:

```js
import Database from 'better-sqlite3'

const database = new Database('./bot.db')
const { state, saveCreds } = await useSqliteAuthState({ database })
```

Two tables are created on first use: `creds` and `signal_keys`.

## PostgreSQL, MySQL, MongoDB, Redis

For bots already running a database, or several bots sharing one. Each takes a connection you already have or the details to open its own, and each stores its rows under a `session` name, so one database can hold many accounts.

```bash
npm i pg        # PostgreSQL
npm i mysql2    # MySQL or MariaDB
npm i mongodb   # MongoDB
npm i ioredis   # Redis (node-redis works too)
```

```js
import {
  usePostgresAuthState,
  useMySQLAuthState,
  useMongoAuthState,
  useRedisAuthState
} from 'zahan-baileys'

const pg = await usePostgresAuthState({
  connectionString: 'postgres://user:pass@localhost:5432/bot'
})

const mysql = await useMySQLAuthState({
  uri: 'mysql://user:pass@localhost:3306/bot'
})

const mongo = await useMongoAuthState({
  uri: 'mongodb://localhost:27017',
  dbName: 'bot'
})

const redis = await useRedisAuthState({
  uri: 'redis://localhost:6379'
})
```

Hand over your own connection when the rest of the bot already has one, and name the session when several accounts share the same database:

```js
import { Pool } from 'pg'

const pool = new Pool({ connectionString: process.env.DATABASE_URL })
const { state, saveCreds } = await usePostgresAuthState({ pool, session: 'sales-bot' })
```

`useMySQLAuthState` takes `pool`, `useMongoAuthState` takes `db` or `collection`, and `useRedisAuthState` takes `client` — both node-redis and ioredis are accepted, the command names are detected at start.

All four return `clearAuth()` to wipe the session and `close()` to release connections they opened themselves; a connection you handed over is left alone. `useSqliteAuthState` returns both too.

| Backend | Where keys live | Table or key |
|---|---|---|
| PostgreSQL | one table | `baileys_auth (session, type, id, value)` |
| MySQL | one table | `baileys_auth (session, type, id, value)` |
| MongoDB | one collection | `baileys_auth`, indexed on session + type + id |
| Redis | one hash per key type | `baileys_auth:<session>:<type>` |

Rename them with `table`, `collectionName`, or `prefix`. The SQL backends write a batch of keys inside one transaction, MongoDB uses a single `bulkWrite`, and Redis pipes them through `MULTI`, so one decryption that stores thirty pre-keys costs one round trip, not thirty.

## NekoDB

For bots whose state already lives in NekoDB, so the session rides along with the rest of the data.

```js
import { useNekoDBAuth } from 'zahan-baileys'

const { state, saveCreds } = await useNekoDBAuth(db)
```

The first argument must be a connected NekoDB instance; the collection defaults to `baileys_zahan_auth`. Pass a second argument to keep several sessions in one database:

```js
const { state, saveCreds } = await useNekoDBAuth(db, 'my_sessions')
```

## Caching Signal keys

Every backend reads keys from disk or the database on each decryption. Wrapping the key store in a cache removes that trip:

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

Worth it on any backend, and all but required on the file-based ones for a busy group bot.

## Storing chats and messages

Auth state holds keys, not conversations. For chats, contacts, and message history, attach an in-memory store:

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

From there `store.chats`, `store.contacts`, `store.messages`, and `store.groupMetadata` stay in sync, and `loadMessage` is exactly what `getMessage` needs. It lives in memory, so size it against your traffic — a bot in large groups will keep inflating it.

## Next

With the session safe, move on to [Pairing code](./pairing.html) to link a device, or [Messages](./messages.html) to start receiving and replying.
