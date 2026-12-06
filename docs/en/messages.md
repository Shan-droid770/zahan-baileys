# Messages

## Receiving

Everything arrives through `messages.upsert`. The `type` tells you whether this is a live message or part of a history sync — for a bot you usually want only `notify`.

```js
sock.ev.on('messages.upsert', async ({ messages, type }) => {
  if (type !== 'notify') return

  const message = messages[0]
  if (!message?.message) return

  console.log('From:', message.key.remoteJid)
  console.log('Message:', message.message)
})
```

Skipping the `type` check is the most common reason a bot replies to hundreds of old messages the moment it starts.

## Reading the text

A message body lives in a different field depending on its type, so pulling out plain text means checking a handful of places:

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

`conversation` is a plain text message. `extendedTextMessage` is text with something attached — a link preview, a quote, formatting.

## Addressing: JID, PN and LID

Recent WhatsApp versions may identify a user by a **LID** rather than a phone-number JID. Do not assume every identifier ends in `@s.whatsapp.net`.

```text
6281234567890@s.whatsapp.net
123456789012345@lid
120363xxxxxxxxxx@g.us
123456789@newsletter
```

Incoming keys carry both forms when WhatsApp supplies them:

```js
const key = message.key

console.log('remoteJid:', key.remoteJid)
console.log('remoteJidAlt:', key.remoteJidAlt)
console.log('participant:', key.participant)
console.log('participantAlt:', key.participantAlt)
```

`remoteJidAlt` and `participantAlt` hold the alternate address, so an application that prefers phone-number JIDs can use them. Keep the original around too — some protocol operations still need the address WhatsApp originally sent.

Normalise with the built-in helpers rather than string surgery:

```js
import { jidDecode, jidEncode, jidNormalizedUser } from 'zahan-baileys'

const normalized = jidNormalizedUser(jid)
const decoded = jidDecode(jid)
```

> [!IMPORTANT]
> A LID and a PN are two addresses for the same account only when WhatsApp gives you the mapping, or your application already knows it. Never invent a phone number by swapping `@lid` for `@s.whatsapp.net` — the digits are unrelated.

## Sending

### Text

```js
await sock.sendMessage(jid, {
  text: 'Hello from Zahan 💜'
})
```

### AI label (business bot)

WhatsApp draws a small **AI** chip on messages sent by a bot. It is **off by default**:

```js
makeWASocket({ auth, aiLabel: true })                                // on for the socket
await sock.sendMessage(jid, { text: 'an AI answer', aiLabel: true }) // or one message
await sock.sendAiMessage(jid, { text: 'an AI answer' })
```

It adds a `<bot biz_bot="1"/>` node and the AI support payload to the stanza. Groups, status, and channels never carry it: asking there is a no-op, so a shared send helper that always sets `aiLabel: true` still delivers group commands. `supportsAiLabel(jid)` reports whether a chat can take the label, and `assertAiLabelSupported(jid)` throws the `400` when you want it. `relayMessage` and the builders accept the same `aiLabel` option, and the older `ai: true` spelling still works.

Enable it only for a number that really is a WhatsApp Business AI/bot account — on a personal number WhatsApp can drop labelled private messages, while group messages keep working.

### Image

```js
await sock.sendMessage(jid, {
  image: { url: 'https://example.com/image.jpg' },
  caption: 'Zahan Image'
})
```

Media accepts `{ url }` for a remote file or a local path, and also a `Buffer` and a stream.

### Video

```js
await sock.sendMessage(jid, {
  video: { url: 'https://example.com/video.mp4' },
  caption: 'Zahan Video'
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

`fileName` is what the recipient sees and what they get when they save it. Without a `mimetype`, WhatsApp may not preview the file.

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

`selectableCount: 1` makes it single-choice. Raise it to allow multiple answers.

### Photo poll

Give an option an `image` and the poll becomes a photo poll:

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

String options and image options can be mixed. Plain strings still send a normal text poll.

> [!NOTE]
> Photo polls are verified **Offline** — the proto is confirmed locally but has not been run against WhatsApp's servers. See [EXPERIMENTAL.md](https://github.com/Shan-droid770/zahan-baileys/blob/main/EXPERIMENTAL.md).

## Replying and quoting

Pass the original message as `quoted` to reply to it:

```js
await sock.sendMessage(jid, { text: 'pong' }, { quoted: message })
```

## Link preview cards

`externalAdReply` renders a large card with a thumbnail and a source link:

```js
await sock.sendMessage(jid, {
  text: 'Zahan Baileys',
  contextInfo: {
    externalAdReply: {
      title: 'Zahan Baileys',
      body: 'Modern WhatsApp Multi-Device library',
      mediaType: 1,
      thumbnailUrl: 'https://example.com/zahan.jpg',
      sourceUrl: 'https://www.npmjs.com/package/zahan-baileys',
      renderLargerThumbnail: true,
      showAdAttribution: false
    }
  }
})
```

Set `renderLargerThumbnail: false` for a compact card. `showAdAttribution: true` adds the "Sponsored" label.

## Downloading media

`downloadMediaMessage` is available as `sock.downloadMedia`, with the media-retry hook already wired, so an expired URL (`404`/`410`) is requested again once before failing:

```js
const buffer = await sock.downloadMedia(msg)
const stream = await sock.downloadMedia(msg, 'stream')
const head = await sock.downloadMedia(msg, 'buffer', { startByte: 0, endByte: 65535 })
```

Buffers are cached for ten minutes (16 entries, 32 MB) unless you pass `mediaDownloadCache: false` to `makeWASocket`. `sock.requestMediaReupload(msg)` asks the sender for a fresh copy explicitly.

## Sending rate limit

```js
makeWASocket({
  auth,
  sendRateLimit: { perChatMs: 1500, burst: 3, jitter: 250, simulateTyping: true }
})
```

Sends are queued per chat, so a busy group never delays a private reply. `skipRateLimit: true` bypasses the queue for an urgent message, `sock.sendQueueStats()` shows the counters, and `sock.flushSendQueue()` drains it on shutdown.

## Sound stickers

Send a video as one WhatsApp sound sticker (animated WebP plus mono Ogg/Opus audio):

```js
await sock.sendVideoSoundSticker(jid, { url: './clip.mp4' }, {
  accessibilityLabel: 'Funny clip',
  emojis: ['😂'],
  maxDuration: 10
})

const audio = await sock.downloadSoundStickerAudio(receivedMessage)
```

Video conversion requires FFmpeg on `PATH`. The WebP and audio outputs default to a 1 MiB limit each; the video is clipped to at most ten seconds. Prebuilt sticker/audio pairs can be sent with `sock.sendSoundSticker(jid, { sticker, audio, seconds: 4 })`.

## Sticker reactions

Send a static or animated WebP sticker as a reaction to any 1:1 or group message. The payload is a regular `stickerMessage` plus `messageContextInfo.messageAssociation = { associationType: 11 (STICKER_ANNOTATION), parentMessageKey }`, matching the `WAWebStickerAnnotationAssociationProcessor` / `WAWebStickersGenerateStickerMessageProto` modules in WA Web `2.3000.1057574009`.

> **Verification: Offline.** WhatsApp Web receives sticker reactions but refuses to originate them; only mobile clients send them today. Proto round-trips and stanza hints are tested locally; live server delivery has not been verified. See [EXPERIMENTAL.md](../../EXPERIMENTAL.md).

```js
// Buffer, path, { url }, or stream
const sent = await sock.sendStickerReaction(jid, targetMessage, { url: './reaction.webp' })

// Equivalent sendMessage forms
await sock.sendMessage(jid, {
  stickerReact: { key: targetMessage.key, sticker: { url: './reaction.webp' }, emojis: ['😂'] }
})
await sock.sendMessage(jid, {
  react: { key: targetMessage.key, sticker: { url: './reaction.webp' }, isAnimated: true }
})

// Reuse an existing IStickerMessage (or sticker WAMessage) without uploading again
await sock.sendStickerReaction(jid, targetMessage, stickerMsg.message.stickerMessage)

// Remove your own sticker reaction (revoke its own message key)
await sock.sendMessage(jid, { delete: sent.key })
```

Incoming sticker reactions are hidden from chat previews (`isRealMessage` is `false`). `processMessage` normalizes the parent key and emits `messages.sticker-reaction`:

```js
sock.ev.on('messages.sticker-reaction', (updates) => {
  for (const { key, stickerReaction } of updates) {
    // key is the parent message; stickerReaction.key is this sticker reaction's own key
    console.log(stickerReaction.revoked ? 'removed' : 'added', key.id, stickerReaction.key.id)
  }
})
```

Unlike emoji reactions, a single sender can add multiple stickers (including the same sticker twice) to one message. Each sticker tap has its own message ID, so `updateMessageWithStickerReaction` and the event buffer dedupe by `stickerReaction.key.id` rather than by sender. If you configure `getMessage` on the socket, revokes (`REVOKE`) look up the deleted sticker reaction and emit a `messages.sticker-reaction` update with `revoked: true`.

Newsletter channels and `status@broadcast` are rejected. Supply valid WebP bytes; the library does not transcode images or videos into WebP for sticker reactions.

## HTML mini apps and audio player

`MB.sendHtmlApp` renders a self-contained HTML app inside WhatsApp. The repository includes nine touch-friendly examples under `examples/html-games/` (Tic Tac Toe versus AI, Memory Match, Reflex Tap, Connect Four, Snake, Quick Math, Mini Racing, 2048, and Space Shooter). For an offline music-card player, `MB.audioPlayerHtml` embeds audio plus optional thumbnail artwork and provides play/pause, seeking, elapsed time, and volume controls:

```js
import { readFile } from 'node:fs/promises'
import { MB } from 'zahan-baileys'

const html = MB.audioPlayerHtml({
  audio: await readFile('./preview.ogg'),
  thumbnail: await readFile('./cover.jpg'),
  title: 'Track title', artist: 'Artist', mimetype: 'audio/ogg; codecs=opus'
})
await MB.sendHtmlApp(sock, jid, html, { title: 'Now Playing', height: 300, guard: true })
```

The HTML WebView has no ordinary network access: media must be embedded as bytes or base64 data URIs, and the final HTML must fit the mini-app byte budget.

## View-once messages

A received view-once message can be opened when someone reacts to it with any emoji, or replies to
it, provided WhatsApp delivered the message payload and media key. The listener is on by default and
answers in the same chat.

**WhatsApp companion restriction (current protocol):** WhatsApp now withholds new incoming view-once
payloads from Web-class companions and sends `<unavailable type="view_once"/>` instead of an `<enc>`
payload with a `mediaKey`. WhatsApp Web itself shows *"You received a view once photo/video/voice
message. For added privacy, you can only open it on your phone."* (`WAWebViewOnceSunset.react`),
never requests a placeholder resend for `view_once_unavailable_fanout`
(`WAWebNonMessageDataRequestPlaceholderMessageResendUtils.js`), and exposes no pairing capability
bit for it in `WACompanionReg.pb`. No client flag, version bump, or media retry can restore withheld
view-once media; only payloads actually delivered with a `mediaKey` (such as cached messages) can be
opened. Sending view-once messages still works.

For withheld messages the library acks positively without Signal retries, placeholder resends, or
NACKs, sets `key.isViewOnce = true` and `unavailableType = 'view_once'`, upserts the stub, and emits
`viewonce.unavailable` once per live (`notify`) message. `isUnavailableViewOnceMessage(msg)` detects
these stubs. `downloadViewOnce` rejects with status `422` (`view-once-payload-unavailable`), and a
reaction/reply targeting a withheld stub emits `viewonce.failed` with that reason and calls
`viewOnceRetrieval.onUnavailable` if configured.

```js
makeWASocket({
  auth: state,
  viewOnceRetrieval: {
    emojis: null,          // default: any emoji; pass ['🔓', '📥'] to restrict
    asDocument: false,
    ackEmoji: '✅',
    singleUse: false,
    recover: true,        // re-request media WhatsApp already expired (404/410)
    downloadOptions: {}   // forwarded to the media downloader
  }
})
```

```js
const media = await sock.downloadViewOnce({ key, message: msg.message })
const streamed = await sock.openViewOnce({ key, message: msg.message })

sock.ev.on('viewonce.retrieved', ({ chat, key, type }) => console.log(chat, key.id, type))

sock.ev.on('viewonce.unavailable', async ({ key, chat }) => {
  if (key.fromMe) return
  console.log('View-once withheld from companion:', chat, key.id)
  // Optional: notify the bot owner or ask the sender to resend as normal media
})
```

Set `viewOnceRetrieval: false` to disable it. See
[View Once](https://github.com/Shan-droid770/zahan-baileys#-view-once) for every option.

## Checking numbers in bulk

```js
const results = await sock.checkNumbers(['6281234567890', '6289876543210'], {
  chunkSize: 100,
  concurrency: 3,
  delayMs: 250
})
// [{ jid, exists, cached }, ...]
```

Answers are cached for five minutes, including numbers that do not exist. `contactCheckCache: { ttlMs, max }` changes the window and `contactCheckCache: false` disables it; `sock.clearContactCache()` empties it.

## Status without a quality drop

`sendStatus` uploads the file untouched by default:

```js
await sock.sendStatus(statusJidList, { image: { url: './poster.jpg' }, caption: 'Original' })
```

```js
await sock.sendStatus(statusJidList, { image: { url: './poster.jpg' } }, {
  quality: 'high',
  maxBytes: 1_000_000
})
```

`'original'` passes the bytes through, `'high'` keeps the resolution and only re-encodes when the
byte budget is exceeded, and `maxEdge` is the single option that can lower the resolution. A
`@newsletter` jid publishes a channel status instead.

## Next

For buttons, lists and carousels, continue to [MessageBuilder](./builder.html).
