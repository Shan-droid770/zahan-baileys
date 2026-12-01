# WhatsApp HTML mini-game examples

These pages are self-contained and designed for `MB.sendHtmlApp`: no external scripts, remote images, storage APIs, or HTTP requests. They are small enough for the HTML app byte budget; the reflex game cancels its pending round when the app is backgrounded.

```js
import { readFile } from 'node:fs/promises'
import { MB } from 'zahan-baileys'

const html = await readFile(new URL('./examples/html-games/tic-tac-toe.html', import.meta.url), 'utf8')
await MB.sendHtmlApp(sock, jid, html, {
  title: 'Tic Tac Toe',
  label: 'Play',
  height: 340,
  guard: true
})
```

Included games:

- `tic-tac-toe.html` — local two-player noughts and crosses.
- `memory-match.html` — a touch-friendly 12-card memory game.
- `reflex-tap.html` — a timed reaction game with a best score for the current app session.
- `connect-four.html` — two-player Connect Four.
- `snake.html` — touch-controlled Snake with background pause and restart.
- `quick-math.html` — a timed arithmetic challenge.

The WebView is sandboxed and ephemeral: game state is not saved after WhatsApp closes the mini app. For multiplayer rooms, use the `withHtmlMultiplayer` helper and a `wss://` endpoint; see the HTML app documentation for its security and visibility requirements.
