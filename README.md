# 🎧 Wavelength — Music Player

A premium, fully responsive music player built entirely with **HTML5, CSS3, and Vanilla JavaScript (ES6)** — no frameworks, no build tools, no dependencies. Designed with a Spotify / Apple Music / YouTube Music-inspired dark glassmorphism aesthetic.

## ✨ Features

### Core
- Play / Pause playback
- Next / Previous track navigation
- Song title, artist, and duration display
- Live current playback time
- Interactive, seekable progress bar
- Volume control slider
- Full playlist with click-to-play
- Autoplay of the next song when a track ends
- Keyboard shortcuts:
  - `Space` — Play / Pause
  - `←` / `→` — Seek backward / forward 5 seconds
  - `↑` / `↓` — Volume up / down
- Fully responsive layout (desktop, tablet, mobile)

### Bonus
- 🔀 Shuffle mode
- 🔁 Repeat modes: Off / All / One
- 🔇 Mute / unmute toggle
- ❤️ Favorite songs (persisted)
- 🌗 Dark / Light theme toggle
- 💾 LocalStorage persistence for volume, mute state, last played track, favorites, theme, and repeat mode
- 🔔 Toast notifications for key actions (shuffle, repeat, favorites)
- 🎬 Smooth page-load and interaction animations

## 📁 Folder Structure

```
music-player/
│── index.html
│── style.css
│── script.js
│── README.md
│── assets/
│   ├── audio/       # Place your .mp3 files here (song1.mp3 ... song6.mp3)
│   └── images/      # Place your album artwork here (song1.jpg ... song6.jpg)
```

## 🚀 Getting Started

1. Clone or download this repository.
2. Add your own audio files to `assets/audio/` and cover art to `assets/images/`, matching the filenames referenced in `script.js` (or update the `PLAYLIST` array to point to your own files).
3. Open `index.html` directly in a browser, or serve the folder with any static server:
   ```bash
   npx serve .
   ```
4. Enjoy! 🎶

## 🎵 Demo Playlist

The app ships with a placeholder 6-song playlist (`PLAYLIST` array in `script.js`) referencing:

| # | Title | Artist | Audio Path | Cover Path |
|---|-------|--------|------------|------------|
| 1 | Midnight Horizon | Nova Ray | `assets/audio/song1.mp3` | `assets/images/song1.jpg` |
| 2 | Electric Bloom | Kaia Sol | `assets/audio/song2.mp3` | `assets/images/song2.jpg` |
| 3 | Glass Cities | Rivon | `assets/audio/song3.mp3` | `assets/images/song3.jpg` |
| 4 | Velvet Skyline | Juno Frey | `assets/audio/song4.mp3` | `assets/images/song4.jpg` |
| 5 | Afterglow | Dune & Wolfe | `assets/audio/song5.mp3` | `assets/images/song5.jpg` |
| 6 | Paper Moon | Lior Vance | `assets/audio/song6.mp3` | `assets/images/song6.jpg` |

Replace these files with your own tracks and artwork — no other code changes are required as long as filenames match, or you can freely edit the `PLAYLIST` array.

## 🛠️ Tech Stack

- **HTML5** — semantic markup, `<audio>` element, accessible ARIA roles/labels
- **CSS3** — custom properties (theming), glassmorphism (`backdrop-filter`), CSS Grid/Flexbox, keyframe animations, fully responsive media queries
- **JavaScript (ES6)** — modular functions, `localStorage` persistence, event-driven architecture, no external libraries

## ♿ Accessibility

- Semantic HTML structure (`header`, `main`, `section`, `footer`)
- ARIA labels and pressed/selected states on all interactive controls
- Range inputs expose live `aria-valuetext` for screen readers
- Full keyboard navigation and operability
- Visible focus states on all interactive elements

## 📄 License

Free to use for personal, educational, and portfolio purposes.

---

Built as an internship project to demonstrate clean, modular, production-quality front-end engineering without frameworks.
