# AI Studio Fix

Userscript for [Google AI Studio](https://aistudio.google.com): compact layout for laptops and phones, and no typing lag in long chats.

## Install

1. Install [Violentmonkey](https://violentmonkey.github.io/) or Tampermonkey.
2. Open `aistudio-fix.user.js` (raw) — the extension offers to install it.
   For a local file: enable "Allow access to file URLs" for the extension, then open `file:///…/aistudio-fix.user.js`.

Phones: Firefox for Android + Violentmonkey; iOS — Safari + the Userscripts app.

## What it does

**Typing lag.** In a long chat every keystroke cost ~200 ms: the page relaid out ~7000 boxes per key.
Causes found with Chrome DevTools traces:
- outer containers (`.layout-main`, the left nav) re-evaluated their scrollbars on every frame and forced a full-page layout;
- code blocks, `hr` and search chips are sized in `cqw` units against a `container-type: size` scroller, so any relayout restyled all of them.

The script removes both. Result on a 48k-token chat: layout per key 30–90 ms → ~1 ms, key handlers ~200 ms → ~3 ms.

**Layout.**
- Header in one 40–44 px line, title + token count; "Make this an app" hidden.
- Chat column uses the full width (up to 900 px), side paddings 4–12 px.
- Per-message buttons show on hover only.
- Thoughts collapse into a slim pill with the current thought summary next to it.
- Reasoning folds: a run of thought / code / result messages before an answer collapses into one row "▸ Reasoning · 4 thoughts · 3 code runs"; click to expand.
- Code execution: collapsed "Executable code" / "Code execution result" are slim pills (30 px instead of 68); an expanded result has a 28 px header, 12 px mono text and scrolls inside after 45% of the screen height.
- Sources become a single row of chips; Google Search Suggestions — one scrollable row without the title and description.
- Feedback thumbs and run time are small and muted; the "may make mistakes" disclaimer is hidden.
- Compact composer; on screens under 720 px the right-hand message navigator is hidden.

All changes are CSS. Sending, files, mic and settings stay native.
