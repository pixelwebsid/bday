# 🎂 Birthday surprise website

A one-page, scroll-through birthday surprise. It's plain HTML, CSS and JS, with no build step.

1. **Photos**: polaroid pictures at the top
2. **Gift box**: tap it to open a card that asks *"Date at Crusts?"*
3. **Flowers**: the "Press for flowers" button throws flowers across the screen
4. **Radio**: the song plays on its own when you scroll to it, then stops and goes back to the start when you scroll away
5. **Message**: "Happy Birthday Dear …" and your letter
6. **Decorations**: balloons and confetti that get released when you reach the bottom

## ✏️ How to customise

Open **`config.js`**. Every setting is in that file:

| What | Key |
|---|---|
| Her name | `name` |
| Photos (paste any image URL) | `photos[].url`, `photos[].caption` |
| Card text | `cardQuestion`, `cardYesReply` |
| Song (direct `.mp3` link, or a file like `song.mp3` placed next to `index.html`) | `songUrl`, `songTitle`, `songArtist` |
| Birthday message (one string per paragraph) | `messageParagraphs`, `messageSignature` |

> Browsers don't let a page play sound until the visitor has tapped something. Tapping the gift box counts, so the radio can start on its own after that. If she skips the gift box, the radio shows a pulsing ▶ button to tap.

## ▶️ Run locally

```bash
python3 -m http.server 8000
# open http://localhost:8000
```

## 🌐 Put it online (free)

Push the repo to GitHub, then go to **Settings → Pages → Deploy from branch → `main` / root**.
