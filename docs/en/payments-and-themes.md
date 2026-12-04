# Payment messages and chat themes

Two protocol-verified additions, both built on the socket's existing
`relayMessage`/`generateWAMessageFromContent` pipeline. Every message these
helpers send carries a fresh 32-byte `messageSecret` in `messageContextInfo`,
which the WhatsApp payments flow requires.

> Note: these endpoints follow the message shapes that WhatsApp Web itself uses
> (verified against the protocol definitions bundled in `WAProto`). Payment
> features are rolled out region by region by WhatsApp — a server outside a
> supported region may reject them. The library reports server rejections
> instead of hiding them.

## Payment requests

```js
// ask a contact for money
await sock.requestPayment('94777777777@s.whatsapp.net', {
    amount: 2500,
    currency: 'LKR',
    note: 'for the hosting bill',
    expiry: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000) // optional, defaults to 7 days
})
// => { key, message, result }
```

- `amount` must be > 0; `currency` must be a 3-letter ISO 4217 code.
- Currency decimal places (JPY/KRW/VND = 0, BHD/KWD/... = 3, everything else 2)
  are applied automatically to both `amount1000` and `amount`.
- `from` defaults to your own Jid.

## Paying, declining, cancelling

```js
const request = (await sock.requestPayment(jid, { amount: 10, currency: 'USD' })).message
const requestKey = {
    id: <the request message id>,
    remoteJid: jid,
    fromMe: false
}

// pay against a request you received
await sock.sendPayment(jid, {
    requestMessageKey: requestKey,
    note: 'thanks',
    transactionData: 'txn-123' // optional
})

// or decline / cancel (cancel works on your own outgoing requests)
await sock.declinePaymentRequest(jid, requestKey)
await sock.cancelPaymentRequest(jid, requestKey)

// payment invite link message
await sock.sendPaymentInvite(jid, { serviceType: 3 }) // 3 = UPI (default), 1 = FBPAY, 2 = NOVI
```

`sendPayment`, `declinePaymentRequest` and `cancelPaymentRequest` require the
**full** message key (`id` + `remoteJid`) of the request — a partial key throws
a 400 instead of sending a message the server will bounce.

## Chat themes and wallpapers

Themes travel as a `CHAT_THEME_SETTING` protocol message, exactly like the
WhatsApp clients send them.

```js
// built-in color scheme by id
await sock.setChatTheme(jid, 'midnight')

// solid color, light + dark variant, optional doodle colors
await sock.setChatThemeColor(jid, {
    colorLight: '#1abc9c',
    colorDark: '#0e6655',
    isDoodleEnabled: true
})

// stock wallpaper from the WhatsApp gallery
await sock.setChatStockTheme(jid, { stockImageId: 'some-stock-id', dimLevel: 0 })

// back to the default wallpaper
await sock.setChatDefaultWallpaper(jid, { isDoodleEnabled: false })

// remove any custom theme
await sock.clearChatTheme(jid)
```

Colors accept `'#rgb'`-free 6/8-digit hex strings (`'#1abc9c'`, `'1abc9cff'`)
or integer ARGB values; invalid input throws a 400 before anything is sent.

### Custom image wallpaper

```js
const fs = require('node:fs')
await sock.setChatWallpaper(jid, fs.readFileSync('./wallpaper.jpg'), { dimLevel: 1 })
// or from a URL
await sock.setChatWallpaper(jid, { url: 'https://example.com/wall.jpg' })
```

The image is encrypted with the `chat-wallpaper-image` media type
(HKDF info `WhatsApp Chat Wallpaper Keys`, upload path `/mms/chat-wallpaper-image`),
uploaded through the socket's media connection, and the temporary encrypted file
is deleted even when the upload fails. You can also pass a ready-made
`ChatCustomImageWallpaper` object (`directPath`, `mediaKey`, `fileEncSha256`,
`fileSha256`, `dimLevel`) to skip the upload.

All theme calls accept extra relay options as their last argument
(`{ additionalAttributes, ... }`).