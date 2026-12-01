# Unstudio

**AI Studio, unbothered.**

A userscript for [Google AI Studio](https://aistudio.google.com). It gives the conversation the screen, folds the machinery, and makes typing instant again. Typing lag in a long chat: **200 ms → 3 ms per key**.

| Before | After |
|---|---|
| ![Before](screenshots/before-desktop.png) | ![After](screenshots/after-desktop.png) |

| Phone, before | Phone, after | Settings |
|---|---|---|
| ![Phone before](screenshots/before-mobile.png) | ![Phone after](screenshots/after-mobile.png) | ![Settings panel](screenshots/settings-panel.png) |

## Install

1. Install [Violentmonkey](https://violentmonkey.github.io/) or Tampermonkey.
2. Open [`unstudio.user.js`](https://github.com/egorrko/unstudio/raw/main/unstudio.user.js). The extension offers to install it.

Phones: Firefox for Android + Violentmonkey. iOS: Safari + the Userscripts app.

## What you get

**No typing lag.** In a long chat every keystroke cost ~200 ms, because the page relaid out ~7,000 boxes per key. Chrome DevTools traces showed two causes:
- outer containers (`.layout-main`, the left nav) re-checked their scrollbars on every frame and forced a full-page layout;
- code blocks, `hr` and search chips are sized in `cqw` units against a `container-type: size` scroller, so any relayout restyled all of them.

Unstudio removes both. On a 48k-token chat: layout per key 30–90 ms → ~1 ms, key handlers ~200 ms → ~3 ms.

**Reasoning folds.** A run of thoughts, code and code results before an answer becomes one row: `▸ Reasoning · 3 thoughts · 2 code runs`. Click it to expand.

**More text, less chrome.**
- The header is one 40–44 px line.
- The chat column is wider and has 4–12 px side margins.
- Per-message buttons appear on hover only.
- Sources and search suggestions become one row of chips.
- Code execution panels are slim pills; an opened result scrolls inside.

**One-line composer:** `[+] [tools] text… [mic] [send]`. The tool chips are gone, and Run is a round button.

**Tools on by default.** A new chat starts with Code execution, Grounding with Google Search and URL context. You choose the set in the settings.

**Settings button** next to the chat title:
- on / off;
- clean mode;
- reasoning folding;
- text width: Narrow, Normal, Wide or Full;
- default tools, plus "Apply to this chat".

**Clean mode** hides token count, timestamps, feedback buttons, search suggestions and other plumbing. Only the conversation is left.

## Shortcuts

| Keys | Action |
|---|---|
| `Alt+P` | settings panel |
| `Alt+C` | clean mode |
| `Alt+R` | expand / fold all reasoning |
| `Alt+W` | cycle text width |
| `Alt+↑` / `Alt+↓` | previous / next answer |
| `Alt+G` | run settings |
| `Alt+M` | navigation menu |
| `Alt+X` | Unstudio on / off, to compare |
| `/` | focus the prompt |

Shortcuts work in any keyboard layout. On macOS use Option.

## How it works

Almost everything is CSS. Sending, files, the mic and model settings stay native. The JavaScript only folds reasoning, adds the settings button and sets the default tools. It never reads or sends your chats.

## License

MIT © egorrko
