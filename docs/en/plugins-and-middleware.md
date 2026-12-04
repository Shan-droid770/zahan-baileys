# Plugins, middleware and diagnostics

Extend a socket without forking it. Everything here ships in `zahan-baileys`
itself — there is no separate package to install.

## Plugins

A plugin is a plain object with an optional `name` and any of `start(sock)`,
`stop(sock)`, `events` and `onEvent(event, payload, sock)`. Register plugins on
the manager, or pass them when the socket is created:

```js
import { createPluginManager } from 'zahan-baileys'

const sock = makeWASocket({
  auth,
  logger,
  plugins: [
    {
      name: 'anti-link',
      events: ['messages.upsert'],
      async onEvent(event, { messages }, s) {
        for (const message of messages ?? []) {
          if (message.key?.fromMe === false && /https?:\/\//i.test(message.message?.conversation ?? '')) {
            await s.sendMessage(message.key.remoteJid, { delete: message.key })
          }
        }
      }
    }
  ]
})
```

The manager is always available as `sock.plugins`:

```js
const manager = sock.plugins
manager.use({ name: 'stats', events: ['messages.upsert'], onEvent() { /* ... */ } })
manager.list()   // [{ name, started, stopped, events, errors }]
manager.stats()  // { plugins: 1, started: 1, errors: 0 }
await manager.remove('stats')
await manager.stopAll()
```

Properties:

- **Fault isolation.** A throwing or rejecting listener never reaches the
  socket: failures are counted per plugin (`errors.onEvent`, `errors.start`,
  `errors.stop`), logged once per 10 occurrences, and dispatch continues.
- **Late registration.** `use(plugin, sock)` registers a plugin while the
  socket runs — `start` runs immediately and `events` subscribe right away.
- **Cleanup.** `stopAll()` runs at socket end; every subscription is removed
  and every `stop()` awaited.

## Message middleware

`createMessageMiddlewareChain` is a small transform pipeline for outgoing
message content. Middlewares run in order, may return modified content, return
`undefined` to keep it, or `false` to keep it unchanged; a throwing middleware
is skipped with a log entry.

```js
import { createMessageMiddlewareChain } from 'zahan-baileys'

const chain = createMessageMiddlewareChain({ logger })

chain.use((content) => ({ ...content, linkPreview: false }))
const off = chain.use(async (content, jid) => content) // off() removes it

const final = await chain.apply('947712345678@s.whatsapp.net', { text: 'hi' })
```

Feed it from a send wrapper to strip or rewrite content centrally:

```js
const send = async (jid, content, options) => {
  const final = await chain.apply(jid, content, { from: sock.user?.id })
  if (final === false) return null
  return sock.sendMessage(jid, final, options)
}
```

## Diagnostics

`sock.diagnose()` (or `collectSocketDiagnostics(sock)`) returns one JSON-safe
snapshot of everything operational: performance stats, event counts, send-queue
health, cache sizes, session recovery, auto-backup stats, plugin stats and
resource usage. Every section is collected defensively — a broken subsystem is
reported as `null`, never thrown.

```js
console.log(JSON.stringify(await sock.diagnose(), null, 2))
```

Use it in a `/status` command, dump it to a log on `connection.update`
changes, or poll it from a health checker.

## Next

See [Payments & themes](./payments-and-themes.html) for the payment/theme
senders, and [Performance](./performance.html) for the engine behind the
diagnostics.