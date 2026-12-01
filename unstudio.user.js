// ==UserScript==
// @name         Unstudio
// @namespace    https://github.com/egorrko/unstudio
// @version      0.8.1
// @description  AI Studio, unbothered. More text, less chrome, no typing lag (200 ms → 3 ms per key), folded reasoning, clean mode, hotkeys.
// @author       egorrko
// @match        https://aistudio.google.com/*
// @run-at       document-start
// @grant        none
// @license      MIT
// @homepageURL  https://github.com/egorrko/unstudio
// @downloadURL  https://github.com/egorrko/unstudio/raw/main/unstudio.user.js
// @updateURL    https://github.com/egorrko/unstudio/raw/main/unstudio.user.js
// ==/UserScript==

(() => {
  'use strict';
  if (window.__aistudioFixTimer) clearInterval(window.__aistudioFixTimer);
  const ID = 'aistudio-fix-style';
  const CSS_TEXT = `
:root { --aif-header-h: 44px; --aif-side: 12px; --aif-max: 900px; }
body { --aif-fg: #1f1f1f; --aif-bg: #ffffff; --aif-bg2: #f0f2f5; --aif-line: rgba(0,0,0,.12); --aif-dim: rgba(0,0,0,.55); --aif-accent: #0b57d0; }
body.dark-theme { --aif-fg: #e3e3e3; --aif-bg: #1f1f1f; --aif-bg2: #2a2b2d; --aif-line: rgba(255,255,255,.12); --aif-dim: rgba(255,255,255,.55); --aif-accent: #a8c7fa; }
@media (max-width: 720px) { :root { --aif-header-h: 40px; --aif-side: 4px; } }

/* =========================================================
   1. PERFORMANCE
   Typing used to trigger a full-page relayout (~200 ms/key):
   - outer containers re-evaluated their scrollbars on every frame;
   - code blocks / hr / search chips are sized in cqw units against a
     container-type:size scroller, so any relayout restyled all of them.
   ========================================================= */
.layout-main { overflow: hidden !important; }
.v3-left-nav.collapsed { overflow: hidden !important; }
ms-chat-session, ms-autoscroll-container { container-type: normal !important; contain: strict !important; }
.chat-turn-container.user .user-prompt-container { container-type: normal !important; }
pre { max-width: 100% !important; }
hr { min-width: 0 !important; }
ms-code-block .container, ms-code-execution-chunk .container { min-width: 0 !important; max-width: 100% !important; }
.search-entry-point { max-width: 100% !important; }
ms-playground-toolbar { contain: strict; }

/* =========================================================
   2. HEADER — one compact line
   ========================================================= */
ms-playground-toolbar { height: var(--aif-header-h) !important; }
ms-header { padding: 0 8px !important; height: var(--aif-header-h) !important; align-items: center !important; }
ms-header .toolbar-left { gap: 6px !important; min-width: 0; }
ms-header .title-tokencount-container { flex-direction: row !important; align-items: baseline !important; gap: 8px !important; min-width: 0; }
ms-header h1.mode-title { font-size: 14px !important; line-height: 20px !important; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
ms-header .token-container { margin: 0 !important; font-size: 11px !important; opacity: .55; white-space: nowrap; }
ms-header .page-title button { display: none !important; }
ms-header button[ms-button].ms-button-icon { width: 32px !important; height: 32px !important; min-width: 32px !important; }
ms-header button[aria-label="Make this an app"] { display: none !important; }

/* =========================================================
   3. CHAT COLUMN — use the width
   ========================================================= */
.chat-view-container { padding: 0 var(--aif-side) !important; }
ms-autoscroll-container { padding-top: 4px !important; }
.chat-session-content { max-width: var(--aif-max) !important; margin: 0 auto !important; }
.chat-turn-container.model { padding: 2px 4px 8px !important; }
.chat-turn-container.user  { padding: 4px 4px !important; }
.chat-turn-container .turn-footer { min-height: 0 !important; }
ms-chat-turn { margin-top: 2px !important; }

/* per-turn actions (rerun / menu): small, only on hover or focus */
.chat-turn-container .actions-container { pointer-events: none; }
.chat-turn-container .actions-container .actions { pointer-events: auto; transform: scale(.8); transform-origin: top right; }
@media (hover: hover) {
  .chat-turn-container:not(:hover):not(:focus-within) .actions-container .actions { opacity: 0 !important; }
}

/* =========================================================
   4. ANSWER EXTRAS — thoughts, sources, suggestions, footer
   ========================================================= */
/* Thoughts: one slim pill instead of two stacked panels */
ms-thought-chunk .mat-accordion { display: block; }
ms-thought-chunk .mat-expansion-panel { background: transparent !important; box-shadow: none !important; border: 0 !important; border-radius: 0 !important; }
ms-thought-chunk .thought-panel > .mat-expansion-panel-header {
  height: 28px !important; min-height: 28px !important; padding: 0 10px !important; width: fit-content;
  border-radius: 14px !important; border: 1px solid var(--color-v3-outline-var, #444) !important;
}
ms-thought-chunk .thought-panel .mat-expansion-panel-header-title { font-size: 12px !important; opacity: .75; gap: 6px; }
ms-thought-chunk .thought-panel .thinking-progress-icon { width: 14px !important; height: 14px !important; }
/* collapsed: pill + live one-line summary of the current thought, side by side */
ms-thought-chunk .mat-accordion:not(:has(.thought-panel.mat-expanded)) { display: flex !important; align-items: center; gap: 8px; min-width: 0; }
ms-thought-chunk .mat-accordion:not(:has(.thought-panel.mat-expanded)) > .thought-panel { flex: none; }
ms-thought-chunk .thought-panel + .mat-expansion-panel { min-width: 0; flex: 1 1 auto; }
ms-thought-chunk .thought-panel + .mat-expansion-panel > .mat-expansion-panel-header { height: 28px !important; min-height: 28px !important; padding: 0 4px !important; }
ms-thought-chunk .thought-panel + .mat-expansion-panel .mat-expansion-panel-header-title { font-size: 12px !important; opacity: .55; min-width: 0; }
ms-thought-chunk .thought-collapsed-text-container { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; min-width: 0; }
ms-thought-chunk .thought-content { font-size: 13px; opacity: .8; padding: 6px 0 0 !important; }
ms-thought-chunk .mat-expansion-panel-body { padding: 0 4px 4px !important; }
.thought-activity-host .chat-turn-container { padding-bottom: 2px !important; }

/* =========================================================
   4b. CODE EXECUTION — "Executable code" and "Code execution result"
   ========================================================= */
ms-code-execution-chunk { display: block !important; }
ms-code-execution-chunk > .container { margin: 0 !important; }
ms-code-execution-chunk ms-code-block .container { margin: 0 !important; background: transparent !important; border: 0 !important; box-shadow: none !important; }
ms-code-execution-chunk .mat-expansion-panel {
  box-shadow: none !important; border-radius: 10px !important;
  border: 1px solid var(--color-v3-outline-var, #3a3a3a) !important;
}
ms-code-execution-chunk .mat-expansion-panel-header {
  height: 28px !important; min-height: 28px !important; padding: 0 2px 0 10px !important;
  background: inherit !important; border-radius: 10px 10px 0 0 !important; /* opaque: the header is sticky */
}
ms-code-execution-chunk .mat-expansion-panel-header .header-content,
ms-code-execution-chunk .mat-expansion-panel-header .title-text { font-size: 12px !important; line-height: 16px !important; opacity: .75; }
ms-code-execution-chunk .mat-expansion-panel-header .title-icon { font-size: 14px !important; width: 14px; height: 14px; line-height: 14px !important; }
ms-code-execution-chunk .mat-expansion-panel-header button[ms-button] { width: 24px !important; height: 24px !important; min-width: 24px !important; }
ms-code-execution-chunk .mat-expansion-panel-header button[ms-button] .material-symbols-outlined { font-size: 16px !important; }
ms-code-execution-chunk .mat-expansion-indicator { display: none !important; }

/* collapsed: a slim pill, copy/download hidden */
ms-code-execution-chunk .mat-expansion-panel:not(.mat-expanded) { width: fit-content !important; max-width: 100%; align-self: flex-start; border-radius: 14px !important; }
ms-code-execution-chunk .mat-expansion-panel:not(.mat-expanded) .mat-expansion-panel-header { border-radius: 14px !important; }
ms-code-execution-chunk .mat-expansion-panel:not(.mat-expanded) .mat-content,
ms-code-execution-chunk .mat-expansion-panel:not(.mat-expanded) .mat-expansion-panel-header-title { flex: 0 1 auto !important; }
ms-code-execution-chunk .mat-expansion-panel:not(.mat-expanded) .projected-actions-wrapper { display: none !important; }
/* hidden code inside a collapsed panel must not stretch the pill */
ms-code-execution-chunk .mat-expansion-panel:not(.mat-expanded) .mat-expansion-panel-content-wrapper { contain: inline-size; }
ms-code-execution-chunk .mat-expansion-panel:not(.mat-expanded) .mat-expansion-panel-header { gap: 4px; }

/* expanded: small mono text, long output scrolls inside */
ms-code-execution-chunk .mat-expansion-panel-body { padding: 0 !important; }
ms-code-execution-chunk pre { margin: 2px 0 0 !important; padding: 0 10px 8px !important; font-size: 12px !important; line-height: 18px !important; max-height: 45vh; overflow: auto !important; }
ms-code-execution-chunk pre code { font-size: 12px !important; line-height: 18px !important; }

/* turns that hold only a code-execution chunk: no extra air */
ms-chat-turn:has(.turn-content > ms-prompt-chunk > ms-code-execution-chunk) .chat-turn-container { padding-top: 0 !important; padding-bottom: 2px !important; }
ms-chat-turn:has(.turn-content > ms-prompt-chunk > ms-code-execution-chunk) .model-run-time-pill { display: none !important; }

/* =========================================================
   4c. STEP GROUPS — consecutive thought / code-execution turns fold into one row
   ========================================================= */
.aif-steps-toggle {
  display: inline-flex; align-items: center; gap: 6px; height: 26px; padding: 0 10px; margin: 4px 0 2px 4px;
  border-radius: 13px; border: 1px solid var(--color-v3-outline-var, #3a3a3a); background: transparent;
  color: inherit; font: inherit; font-size: 12px; opacity: .7; cursor: pointer;
}
.aif-steps-toggle:hover { opacity: 1; }
.aif-steps-toggle .aif-chev { transition: transform .15s; font-size: 10px; }
ms-chat-turn.aif-open > .aif-steps-toggle .aif-chev { transform: rotate(90deg); }
ms-chat-turn.aif-step-head { flex-direction: column !important; align-items: stretch !important; }
ms-chat-turn.aif-step-head > .aif-steps-toggle { align-self: flex-start; }
ms-chat-turn.aif-step-head:not(.aif-open) > .chat-turn-container { display: none !important; }
ms-chat-turn.aif-step-rest:not(.aif-shown) { display: none !important; }
ms-chat-turn.aif-step .model-run-time-pill { display: none !important; }

/* Sources: one wrapped row of small chips */
ms-grounding-sources { display: flex; flex-wrap: wrap; align-items: center; gap: 4px 6px; margin-top: 8px; font-size: 12px; }
ms-grounding-sources .title { margin: 0 4px 0 0 !important; font-size: 12px !important; opacity: .6; display: inline-flex; align-items: center; gap: 2px; }
ms-grounding-sources .title .material-symbols-outlined { font-size: 14px !important; }
ms-grounding-sources ol { display: contents; }
ms-grounding-sources li { list-style: none; margin: 0 !important; padding: 0 !important; }
ms-grounding-sources li a { display: inline-block; padding: 1px 8px; border-radius: 10px; background: color-mix(in srgb, currentColor 8%, transparent); text-decoration: none; font-size: 12px; line-height: 18px; max-width: 220px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; vertical-align: middle; }

/* Google Search Suggestions: one horizontally scrollable row */
.search-entry-point { margin-top: 6px !important; }
ms-search-entry-point .search-entry-container { padding: 0 !important; background: transparent !important; border: 0 !important; border-radius: 0 !important; }
ms-search-entry-point .search-entry-container-title,
ms-search-entry-point .search-entry-container-description { display: none !important; }
ms-search-entry-point .container { display: flex !important; align-items: center; gap: 6px; padding: 0 !important; border: 0 !important; background: transparent !important; min-width: 0 !important; }
ms-search-entry-point .ms-custom-icon { width: 14px !important; height: 14px !important; flex: none; background-size: contain !important; }
ms-search-entry-point .carousel { display: flex !important; flex-wrap: nowrap !important; gap: 6px; overflow-x: auto; scrollbar-width: none; margin: 0 !important; padding: 0 !important; }
ms-search-entry-point .carousel li { flex: none; margin: 0 !important; list-style: none; }
ms-search-entry-point .chip { font-size: 12px !important; line-height: 18px !important; padding: 2px 10px !important; white-space: nowrap; }

/* Footer under the answer (thumbs, run time): small and quiet */
.turn-footer { gap: 2px !important; padding: 0 !important; margin-top: 2px !important; }
.turn-footer .response-feedback-button { width: 26px !important; height: 26px !important; min-width: 26px !important; opacity: .45; }
.turn-footer .response-feedback-button .material-symbols-outlined { font-size: 16px !important; }
.turn-footer .model-run-time-pill { font-size: 11px !important; opacity: .5; }
ms-hallucinations-disclaimer, .chat-hallucinations-disclaimer { display: none !important; }

/* =========================================================
   5. COMPOSER — one row: [+] [tools] text… [mic] [send]
   ========================================================= */
ms-chat-bottom-overlay .bottom-overlay { height: 16px !important; }
ms-prompt-box { max-width: calc(var(--aif-max) + 2 * var(--aif-side)) !important; }
.prompt-box-container {
  display: flex !important; flex-direction: row !important; flex-wrap: wrap !important; align-items: flex-end !important;
  gap: 2px !important; margin: 0 var(--aif-side) var(--aif-side) !important; padding: 5px !important; border-radius: 22px !important;
}
.prompt-box-container > .buttons-row { display: contents !important; }
.prompt-box-container > .textarea-row { order: 1; flex: 1 1 160px !important; min-width: 0 !important; align-self: center !important; padding: 6px 6px !important; margin: 0 !important; }
.prompt-box-container .text-wrapper { min-height: 0 !important; padding: 0 !important; }
.prompt-box-container .button-row-left { order: 0; flex: none !important; width: auto !important; gap: 0 !important; }
.prompt-box-container .panel-controls-trailing { order: 2; flex: none !important; gap: 2px !important; }
/* attachments and anything else go full-width above the row */
.prompt-box-container > :not(.textarea-row):not(.buttons-row) { order: -1; flex-basis: 100%; }
/* tool chips duplicate the Tools menu: drop them; Tools becomes an icon */
.prompt-box-container ms-horizontal-scroll.enabled-tool-container { display: none !important; }
.prompt-box-container ms-paid-api-key-button { display: none !important; }
.prompt-box-container ms-prompt-box-tools button { font-size: 0 !important; gap: 0 !important; padding: 0 !important; width: 34px !important; min-width: 34px !important; justify-content: center; }
.prompt-box-container ms-prompt-box-tools button .material-symbols-outlined { font-size: 20px !important; margin: 0 !important; }
.prompt-box-container .buttons-row button[ms-button] { height: 34px !important; min-width: 34px !important; width: 34px; padding: 0 !important; border-radius: 17px !important; justify-content: center; border-color: transparent !important; }
.prompt-box-container .buttons-row button[ms-button]:not(.ms-button-active):not(:hover) { background: transparent !important; }
.prompt-box-container ms-run-button button { width: 34px !important; }
.prompt-box-container ms-run-button .run-button-label { display: none !important; }
.prompt-box-container ms-run-button button:not([aria-disabled="true"]):not(:disabled) { background: var(--aif-fg) !important; color: var(--aif-bg) !important; }

/* the tools menu is opened invisibly while defaults are applied */
html.aif-silent xap-inline-dialog-container[aria-label="Tools menu"] { opacity: 0 !important; pointer-events: none !important; }

/* =========================================================
   6. SMALL SCREENS
   ========================================================= */
@media (max-width: 720px) {
  ms-items-scrollbar { display: none !important; }
  ms-header .token-container { display: none !important; }
  .chat-turn-container.model, .chat-turn-container.user { padding-left: 2px !important; padding-right: 2px !important; }
}
/* =========================================================
   8. MODEL CHIP, HOME, RECENT CHATS IN NAV
   ========================================================= */
.aif-model { flex: none; max-width: 200px; height: 24px; padding: 0 10px; border-radius: 12px; border: 0; background: var(--aif-bg2); color: var(--aif-dim); font-family: inherit; font-size: 12px; line-height: 24px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; cursor: pointer; }
.aif-model:hover { color: var(--aif-fg); }
@media (max-width: 720px) { .aif-model { max-width: 110px; padding: 0 8px; } }

/* new chat: drop the marketing (showcase carousel, starters) for recent chats */
ms-zero-state.aif-home-on ms-model-empty-state { display: none !important; }
ms-zero-state.aif-home-on .main-content-container { display: flex !important; align-items: center; justify-content: center; }
.aif-home { width: 100%; max-width: min(560px, 100%); box-sizing: border-box; padding: 16px var(--aif-side); color: var(--aif-fg); font-family: inherit; }
.aif-home h2 { margin: 0 0 4px; font-size: 22px; font-weight: 500; }
.aif-home .aif-sub { margin: 0 0 18px; color: var(--aif-dim); font-size: 13px; }
.aif-home .aif-label { display: flex; justify-content: space-between; align-items: baseline; margin: 0 0 6px; padding: 0 10px; font-size: 11px; letter-spacing: .06em; text-transform: uppercase; color: var(--aif-dim); }
.aif-home .aif-label a { text-decoration: none !important; text-transform: none; letter-spacing: 0; font-size: 12px; color: var(--aif-accent); text-decoration: none; }
.aif-chat-link { display: flex; align-items: baseline; gap: 12px; padding: 8px 10px; border-radius: 10px; color: var(--aif-fg) !important; text-decoration: none !important; font-size: 14px; font-weight: 400; }
.aif-chat-link:hover, .aif-chat-link.aif-current { background: var(--aif-bg2); }
.aif-chat-link .aif-t { flex: 1; min-width: 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.aif-chat-link .aif-ago { flex: none; font-size: 12px; color: var(--aif-dim); }
.aif-home .aif-hint { margin-top: 18px; padding: 0 10px; font-size: 12px; color: var(--aif-dim); }
.aif-home .aif-hint kbd { font: 11px ui-monospace, monospace; padding: 1px 5px; border-radius: 4px; background: var(--aif-bg2); color: var(--aif-fg); }
@media (max-width: 720px) { .aif-home h2 { font-size: 19px; } .aif-home .aif-sub { margin-bottom: 12px; } .aif-home .aif-hint { display: none; } }

/* left nav: recent chats right under Playground / History, the rest below */
.v3-left-nav ms-nav-items-main-v2 { display: flex !important; flex-direction: column !important; }
.v3-left-nav ms-nav-items-main-v2 > * { order: 2; }
.v3-left-nav ms-nav-items-main-v2 > :nth-child(-n+2) { order: 0; }
.v3-left-nav ms-nav-items-main-v2 > .aif-nav-recent { order: 1; }
.aif-nav-recent { margin: 6px 0 4px; }
.aif-nav-recent .aif-label { padding: 6px 16px 4px; font-size: 11px; letter-spacing: .06em; text-transform: uppercase; color: var(--aif-dim); }
.aif-nav-recent .aif-chat-link { margin: 0 8px; padding: 6px 8px; font-size: 13px; }
.aif-nav-recent .aif-chat-link .aif-ago { display: none; }
.v3-left-nav.collapsed .aif-nav-recent, .v3-left-nav:not(.collapsed) .aif-nav-recent:empty { display: none; }
.v3-left-nav ms-navbar-promo-card, .v3-left-nav ms-navbar-disclaimer { display: none !important; }

/* =========================================================
   7. CLEAN MODE (html.aif-clean) — only the conversation
   ========================================================= */
html.aif-clean ms-header .token-container,
html.aif-clean ms-header ms-share-prompt,
html.aif-clean ms-header .compare-button,
html.aif-clean .turn-content > .author-label,
html.aif-clean .model-run-time-pill,
html.aif-clean .turn-footer,
html.aif-clean ms-search-entry-point,
html.aif-clean ms-items-scrollbar,
html.aif-clean .prompt-box-container ms-prompt-box-tools,
html.aif-clean .chat-turn-container .actions-container { display: none !important; }
html.aif-clean ms-chat-turn { margin-top: 6px !important; }
html.aif-nofold .aif-steps-toggle { display: none !important; }
`;

  const apply = () => {
    let s = document.getElementById(ID);
    if (!s) {
      s = document.createElement('style');
      s.id = ID;
      (document.head || document.documentElement).append(s);
    }
    if (s.textContent !== CSS_TEXT) s.textContent = CSS_TEXT;
    // keep our sheet last so it wins over styles Angular adds later
    if (document.head && s.parentNode === document.head && s !== document.head.lastElementChild) document.head.append(s);
  };

  apply();
  document.addEventListener('DOMContentLoaded', apply, { once: true });
  window.addEventListener('load', apply, { once: true });


  // ---------- settings ----------
  const VERSION = '0.8.1';
  const KEY = 'aistudioFix.settings';
  const TOOL_NAMES = ['Code execution', 'Grounding with Google Search', 'URL context', 'Structured outputs', 'Function calling'];
  const DEFAULTS = {
    enabled: true, clean: false, fold: true, width: 900, runSettings: false, home: true, navRecent: true,
    tools: { 'Code execution': true, 'Grounding with Google Search': true, 'URL context': true, 'Structured outputs': false, 'Function calling': false },
  };
  const WIDTHS = [[760, 'Narrow'], [900, 'Normal'], [1100, 'Wide'], [0, 'Full']];
  let cfg;
  try { cfg = JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (e) { cfg = {}; }
  cfg = Object.assign({}, DEFAULTS, cfg, { tools: Object.assign({}, DEFAULTS.tools, cfg.tools) });
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(cfg)); } catch (e) {} };
  const html = document.documentElement;
  const applyCfg = () => {
    const s = document.getElementById(ID);
    if (s) s.disabled = !cfg.enabled;
    html.classList.toggle('aif-clean', cfg.enabled && cfg.clean);
    html.classList.toggle('aif-nofold', !cfg.fold);
    html.style.setProperty('--aif-max', cfg.width ? cfg.width + 'px' : 'none');
    if (typeof renderPanel === 'function') renderPanel();
    if (typeof renderRecent === 'function' && document.body) renderRecent(true);
  };

  // ---------- tools: defaults for a new chat, or applied on demand ----------
  const toolsDone = new Set();
  let lastPath = location.pathname, toolsBusy = false;
  const waitFor = async (fn, ms = 2000) => {
    const end = Date.now() + ms; // wall clock: background tabs throttle timers
    for (;;) { const v = fn(); if (v || Date.now() > end) return v || null; await new Promise((r) => setTimeout(r, 50)); }
  };
  const TOOLS_DLG = 'xap-inline-dialog-container[aria-label="Tools menu"]';
  const setTools = async () => {
    const btn = document.querySelector('ms-prompt-box-tools button[aria-label="Open tools menu"]');
    if (!btn || btn.disabled || toolsBusy) return false;
    toolsBusy = true;
    html.classList.add('aif-silent');
    try {
      btn.click();
      const openedAt = Date.now();
      const dlg = await waitFor(() => document.querySelector(TOOLS_DLG + ' .tools-dialog'));
      if (!dlg) return false;
      for (const name of TOOL_NAMES) {
        const want = !!cfg.tools[name];
        const sw = dlg.querySelector('button[role="switch"][aria-label="' + name + '"]');
        if (sw && !sw.disabled && (sw.getAttribute('aria-checked') === 'true') !== want) {
          sw.click();
          await waitFor(() => (sw.getAttribute('aria-checked') === 'true') === want, 1000);
        }
      }
      // the button only opens the menu; Escape closes it
      const esc = () => { const d = document.querySelector(TOOLS_DLG); if (d) d.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', code: 'Escape', keyCode: 27, bubbles: true })); };
      // AI Studio re-opens the menu ~500 ms after the click: wait it out, then close until it stays closed
      const sleepMs = (ms) => new Promise((r) => setTimeout(r, ms));
      await sleepMs(Math.max(0, 700 - (Date.now() - openedAt)));
      for (let i = 0; i < 4; i++) {
        esc();
        await waitFor(() => !document.querySelector(TOOLS_DLG), 800);
        await sleepMs(700);
        if (!document.querySelector(TOOLS_DLG)) break;
      }
      if (document.activeElement === btn) btn.blur();
      return true;
    } finally {
      html.classList.remove('aif-silent');
      toolsBusy = false;
    }
  };
  const ensureTools = () => {
    if (location.pathname !== lastPath) { toolsDone.clear(); lastPath = location.pathname; }
    if (toolsBusy || !/\/prompts\/new_chat/.test(location.pathname) || toolsDone.has(location.pathname)) return;
    if (!document.querySelector('ms-prompt-box-tools button[aria-label="Open tools menu"]')) return;
    toolsDone.add(location.pathname);
    setTools();
  };

  // ---------- step groups ----------
  // AI Studio renders every thought / code / result as its own turn. Runs of such
  // turns (no answer text) are folded behind one toggle row.
  const open = new Set(); // ids of expanded group heads
  const isStep = (turn) => {
    const tc = turn.querySelector(':scope .model-prompt-container > .turn-content');
    if (!tc) return null;
    if (!tc.children.length) return undefined; // virtualized: unknown, keep previous
    const chunks = tc.querySelectorAll('ms-prompt-chunk');
    if (!chunks.length) return false;
    for (const c of chunks) {
      for (const k of c.children) {
        const tag = k.tagName;
        if (tag === 'MS-THOUGHT-CHUNK' || tag === 'MS-CODE-EXECUTION-CHUNK') continue;
        if (k.offsetHeight === 0 && !k.textContent.trim()) continue;
        return false;
      }
    }
    return true;
  };
  const label = (turns) => {
    let t = 0, c = 0;
    for (const x of turns) {
      t += x.querySelectorAll('ms-thought-chunk').length;
      c += x.querySelectorAll('ms-code-block[data-test-language="Executable code"]').length;
    }
    const parts = [];
    if (t) parts.push(t + (t === 1 ? ' thought' : ' thoughts'));
    if (c) parts.push(c + (c === 1 ? ' code run' : ' code runs'));
    return 'Reasoning · ' + (parts.join(' · ') || turns.length + ' steps');
  };
  const setCls = (el, cls, on) => { if (el.classList.contains(cls) !== on) el.classList.toggle(cls, on); };
  let heads = [];
  const groupSteps = () => {
    if (!cfg.enabled) { document.querySelectorAll('.aif-steps-toggle').forEach((b) => b.remove()); return; }
    const turns = document.querySelectorAll('ms-chat-session ms-chat-turn');
    const runs = []; let run = null;
    for (const turn of turns) {
      let s = isStep(turn);
      if (s === undefined) s = turn.classList.contains('aif-step');
      if (s) { (run || (run = [], runs.push(run), run)).push(turn); }
      else run = null;
      setCls(turn, 'aif-step', !!s);
      if (!s) {
        setCls(turn, 'aif-step-head', false); setCls(turn, 'aif-step-rest', false);
        const b = turn.querySelector(':scope > .aif-steps-toggle'); if (b) b.remove();
      }
    }
    heads = runs.map((r) => r[0].id);
    for (const r of runs) {
      const head = r[0], id = head.id, isOpen = !cfg.fold || open.has(id);
      setCls(head, 'aif-step-head', true); setCls(head, 'aif-step-rest', false); setCls(head, 'aif-open', isOpen);
      for (const t of r.slice(1)) {
        setCls(t, 'aif-step-head', false); setCls(t, 'aif-step-rest', true); setCls(t, 'aif-shown', isOpen); setCls(t, 'aif-open', false);
        const b = t.querySelector(':scope > .aif-steps-toggle'); if (b) b.remove();
      }
      let btn = head.querySelector(':scope > .aif-steps-toggle');
      if (!btn) {
        btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'aif-steps-toggle';
        const chev = document.createElement('span'); chev.className = 'aif-chev'; chev.textContent = '▶';
        const lblEl = document.createElement('span'); lblEl.className = 'aif-lbl';
        btn.append(chev, lblEl); // no innerHTML: the page enforces Trusted Types
        head.prepend(btn);
      }
      const text = label(r);
      const lbl = btn.querySelector('.aif-lbl');
      if (lbl.textContent !== text) lbl.textContent = text;
    }
  };


  // ---------- recent chats (AI Studio's own ListPrompts API, same headers the app uses) ----------
  const API = 'https://alkalimakersuite-pa.clients6.google.com/$rpc/google.internal.alkali.applications.makersuite.v1.MakerSuiteService/';
  if (!window.__aistudioFixXhr) {
    window.__aistudioFixXhr = true;
    const XP = XMLHttpRequest.prototype, oOpen = XP.open, oSet = XP.setRequestHeader;
    XP.open = function (m, u) { this.__aifU = String(u || ''); return oOpen.apply(this, arguments); };
    XP.setRequestHeader = function (k, val) {
      if (this.__aifU.indexOf('alkalimakersuite') >= 0 && !this.__aifMine) (window.__aistudioFixHdr = window.__aistudioFixHdr || {})[k] = val;
      return oSet.apply(this, arguments);
    };
  }
  const RKEY = 'aistudioFix.recent';
  let recent = [];
  try { recent = JSON.parse(localStorage.getItem(RKEY) || '[]'); } catch (e) {}
  let recentAt = 0, recentBusy = false;
  const fetchRecent = () => new Promise((resolve) => {
    const hd = window.__aistudioFixHdr;
    if (!hd || !hd.Authorization) return resolve(false);
    const x = new XMLHttpRequest();
    x.__aifMine = true;
    x.open('POST', API + 'ListPrompts');
    x.withCredentials = true;
    for (const k in hd) x.setRequestHeader(k, hd[k]);
    x.onloadend = () => {
      try {
        const list = JSON.parse(x.responseText)[0] || [];
        recent = list.map((p) => ({ id: String(p[0]).replace('prompts/', ''), title: (p[4] && p[4][0]) || 'Untitled', t: +((p[4] && p[4][4] && p[4][4][0] && p[4][4][0][0]) || 0) }));
        localStorage.setItem(RKEY, JSON.stringify(recent));
        resolve(true);
      } catch (e) { resolve(false); }
    };
    x.send('[30]');
  });
  const refreshRecent = async (force) => {
    if (recentBusy || (!force && Date.now() - recentAt < 60000)) return;
    recentBusy = true;
    if (await fetchRecent()) { recentAt = Date.now(); renderRecent(true); }
    recentBusy = false;
  };
  const ago = (t) => {
    const s = Math.max(0, Date.now() / 1000 - t);
    if (s < 3600) return Math.max(1, Math.round(s / 60)) + 'm';
    if (s < 86400) return Math.round(s / 3600) + 'h';
    if (s < 86400 * 30) return Math.round(s / 86400) + 'd';
    return new Date(t * 1000).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
  };
  // in-app navigation: the Angular router follows popstate, so no full reload
  const go = (href) => { history.pushState(null, '', href); dispatchEvent(new PopStateEvent('popstate', { state: null })); };
  const chatLinks = (n) => {
    const cur = (location.pathname.match(/\/prompts\/([^/?]+)/) || [])[1];
    return recent.slice(0, n).map((c) => h('a', { className: 'aif-chat-link' + (c.id === cur ? ' aif-current' : ''), href: '/prompts/' + c.id, title: c.title },
      h('span', { className: 'aif-t' }, c.title), h('span', { className: 'aif-ago' }, c.t ? ago(c.t) : '')));
  };
  let recentSig = '';
  const renderRecent = (force) => {
    const sig = location.pathname + '|' + recent.length + '|' + (recent[0] && recent[0].id + recent[0].t) + '|' + cfg.home + cfg.navRecent + cfg.enabled;
    if (!force && sig === recentSig) return;
    recentSig = sig;
    // home (new chat zero state)
    const zs = document.querySelector('ms-zero-state');
    if (zs) {
      const on = cfg.enabled && cfg.home;
      zs.classList.toggle('aif-home-on', on);
      let home = zs.querySelector('.aif-home');
      if (!on) { if (home) home.remove(); }
      else {
        const host = zs.querySelector('.main-content-container') || zs;
        if (!home) { home = h('div', { className: 'aif-home' }); host.append(home); }
        const model = modelName();
        home.replaceChildren(...[
          h('h2', null, 'New chat'),
          h('p', { className: 'aif-sub' }, model ? 'with ' + model : ''),
          recent.length ? h('div', { className: 'aif-label' }, h('span', null, 'Recent'), h('a', { href: '/library' }, 'All history →')) : null,
          chatLinks(innerWidth < 720 ? 5 : 8),
          h('div', { className: 'aif-hint' }, h('kbd', null, '/'), ' type  ·  ', h('kbd', null, 'Alt+P'), ' settings  ·  ', h('kbd', null, 'Alt+M'), ' menu'),
        ].flat().filter(Boolean));
      }
    }
    // left nav
    const main = document.querySelector('.v3-left-nav ms-nav-items-main-v2');
    if (main) {
      let box = main.querySelector(':scope > .aif-nav-recent');
      if (!(cfg.enabled && cfg.navRecent)) { if (box) box.remove(); }
      else {
        if (!box) { box = h('div', { className: 'aif-nav-recent' }); main.append(box); }
        box.replaceChildren(...(recent.length ? [h('div', { className: 'aif-label' }, 'Recent'), chatLinks(12)].flat() : []));
      }
    }
  };
  if (window.__aistudioFixNav) document.removeEventListener('click', window.__aistudioFixNav, true);
  window.__aistudioFixNav = (e) => {
    const a = e.target.closest && e.target.closest('a.aif-chat-link, .aif-home .aif-label a');
    if (!a || e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault(); e.stopPropagation();
    go(a.getAttribute('href'));
    if (innerWidth < 720) { const m = document.querySelector('ms-header button[aria-label="Open navigation menu"]'); const nav = document.querySelector('.v3-left-nav:not(.collapsed)'); if (m && nav) m.click(); }
  };
  document.addEventListener('click', window.__aistudioFixNav, true);

  // ---------- run settings closed by default; model shown in the header ----------
  // the run settings panel holds the model name; it may be gone from the DOM once closed, so remember it
  const MKEY = 'aistudioFix.models';
  let modelNames = {};
  try { modelNames = JSON.parse(localStorage.getItem(MKEY) || '{}'); } catch (e) {}
  let lastModel = '';
  const modelName = () => {
    const t = document.querySelector('ms-run-settings span.title');
    const sub = document.querySelector('ms-run-settings span.subtitle');
    if (t && t.textContent.trim()) {
      lastModel = t.textContent.trim();
      const slug = sub && sub.textContent.trim();
      if (slug && modelNames[slug] !== lastModel) { modelNames[slug] = lastModel; try { localStorage.setItem(MKEY, JSON.stringify(modelNames)); } catch (e) {} }
      return lastModel;
    }
    if (lastModel) return lastModel;
    try {
      const slug = (JSON.parse(localStorage.getItem('aiStudioUserPreference') || '{}').promptModel || '').replace('models/', '');
      return modelNames[slug] || slug;
    } catch (e) { return ''; }
  };
  // AI Studio opens the panel on every chat, sometimes seconds after load: keep it closed
  // until the user opens it (toggle button, model chip or Alt+G) on this page
  let rsPath = null, rsUser = false;
  const RS_TOGGLE = 'button[aria-label="Toggle run settings panel"]';
  if (window.__aistudioFixRsDown) document.removeEventListener('pointerdown', window.__aistudioFixRsDown, true);
  window.__aistudioFixRsDown = (e) => { if (e.isTrusted && e.target.closest && e.target.closest(RS_TOGGLE + ', .aif-model')) rsUser = true; };
  document.addEventListener('pointerdown', window.__aistudioFixRsDown, true);
  const closeRunSettings = () => {
    if (location.pathname !== rsPath) { rsPath = location.pathname; rsUser = false; if (document.querySelector('ms-run-settings span.title')) lastModel = ''; }
    if (cfg.runSettings || !cfg.enabled || rsUser) return;
    const rs = document.querySelector('ms-run-settings.expanded');
    if (!rs) return;
    modelName(); // remember the model before the panel goes away
    const b = rs.querySelector('button[aria-label="Close run settings panel"]');
    if (b) b.click();
  };
  const ensureModelChip = (anchor) => {
    const name = modelName();
    let chip = document.querySelector('.aif-model');
    if (!name || !cfg.enabled) { if (chip) chip.remove(); return anchor; }
    if (!chip) chip = h('button', { type: 'button', className: 'aif-model', title: 'Model — click for run settings (Alt+G)', on: { click: () => ACTIONS.KeyG() } });
    if (chip.textContent !== name) chip.textContent = name;
    if (chip.previousElementSibling !== anchor) anchor.after(chip);
    return chip;
  };

  // ---------- header button + settings panel ----------
  const UI_ID = 'aistudio-fix-ui';
  const UI_CSS = [
    '.aif-hdr-btn { flex: none; display: inline-flex; align-items: center; justify-content: center; gap: 4px; height: 28px; padding: 0 10px 0 8px; margin-left: 4px; border-radius: 14px; border: 1px solid var(--aif-line); background: transparent; color: var(--aif-fg); font-family: inherit; font-size: 12px; font-weight: 500; line-height: 1; cursor: pointer; transition: background .15s, border-color .15s; }',
    '.aif-hdr-btn:hover, .aif-hdr-btn[aria-expanded="true"] { background: var(--aif-bg2); border-color: transparent; }',
    '.aif-hdr-btn svg { width: 14px; height: 14px; fill: var(--aif-accent); }',
    '.aif-hdr-btn.aif-off svg { fill: var(--aif-dim); }',
    '@media (max-width: 720px) { .aif-hdr-btn { padding: 0; width: 28px; } .aif-hdr-btn .aif-hdr-lbl { display: none; } }',
    '.aif-panel { position: fixed; z-index: 10000; width: min(360px, calc(100vw - 16px)); max-height: calc(100vh - 64px); overflow: auto; box-sizing: border-box; padding: 8px; border-radius: 16px; background: var(--aif-bg); color: var(--aif-fg); border: 1px solid var(--aif-line); box-shadow: 0 12px 40px rgba(0,0,0,.35); font-family: inherit; font-size: 13px; line-height: 1.35; }',
    '.aif-panel[hidden] { display: none; }',
    '.aif-panel h3 { margin: 10px 8px 4px; font-size: 11px; font-weight: 500; letter-spacing: .06em; text-transform: uppercase; color: var(--aif-dim); }',
    '.aif-panel .aif-top { display: flex; align-items: center; justify-content: space-between; padding: 4px 8px 6px; }',
    '.aif-panel .aif-name { font-weight: 600; font-size: 14px; }',
    '.aif-panel .aif-ver { color: var(--aif-dim); font-size: 11px; margin-left: 6px; font-weight: 400; }',
    '.aif-row { display: flex; align-items: center; justify-content: space-between; gap: 12px; width: 100%; box-sizing: border-box; padding: 5px 8px; border: 0; border-radius: 10px; background: transparent; color: inherit; font: inherit; text-align: left; cursor: pointer; }',
    '.aif-row:hover { background: var(--aif-bg2); }',
    '.aif-row small { display: block; color: var(--aif-dim); font-size: 11px; margin-top: 1px; }',
    '.aif-sw { flex: none; position: relative; width: 30px; height: 18px; border-radius: 9px; background: var(--aif-line); transition: background .15s; }',
    '.aif-sw::after { content: ""; position: absolute; top: 3px; left: 3px; width: 12px; height: 12px; border-radius: 50%; background: var(--aif-dim); transition: transform .15s, background .15s; }',
    '.aif-row[aria-checked="true"] .aif-sw { background: var(--aif-accent); }',
    '.aif-row[aria-checked="true"] .aif-sw::after { transform: translateX(12px); background: var(--aif-bg); }',
    '.aif-seg { display: flex; gap: 2px; margin: 2px 8px 4px; padding: 2px; border-radius: 10px; background: var(--aif-bg2); }',
    '.aif-seg button { flex: 1; height: 26px; border: 0; border-radius: 8px; background: transparent; color: var(--aif-dim); font: inherit; font-size: 12px; cursor: pointer; }',
    '.aif-seg button[aria-pressed="true"] { background: var(--aif-bg); color: var(--aif-fg); box-shadow: 0 1px 2px rgba(0,0,0,.2); }',
    '.aif-apply { margin: 4px 8px 2px; height: 28px; padding: 0 12px; border-radius: 14px; border: 1px solid var(--aif-line); background: transparent; color: var(--aif-fg); font: inherit; font-size: 12px; cursor: pointer; }',
    '.aif-apply:hover { background: var(--aif-bg2); }',
    '.aif-keys { display: grid; grid-template-columns: auto 1fr; gap: 5px 10px; margin: 2px 8px 6px; font-size: 12px; color: var(--aif-dim); }',
    '.aif-keys kbd { font: 11px/1 ui-monospace, monospace; color: var(--aif-fg); padding: 3px 5px; border-radius: 5px; background: var(--aif-bg2); white-space: nowrap; justify-self: start; }',
    '.aif-toast { position: fixed; z-index: 10001; left: 50%; bottom: 96px; transform: translateX(-50%); padding: 7px 14px; border-radius: 16px; background: var(--aif-fg); color: var(--aif-bg); font-family: inherit; font-size: 13px; font-weight: 500; line-height: 1.2; pointer-events: none; opacity: 0; transition: opacity .15s; }',
    '.aif-toast.aif-show { opacity: 1; }',
  ].join('\n');
  const ensureUiStyle = () => {
    let s = document.getElementById(UI_ID);
    if (!s) { s = document.createElement('style'); s.id = UI_ID; (document.head || html).append(s); }
    if (s.textContent !== UI_CSS) s.textContent = UI_CSS;
  };
  const h = (tag, props, ...kids) => {
    const el = document.createElement(tag);
    for (const k in props || {}) {
      if (k === 'on') for (const ev in props.on) el.addEventListener(ev, props.on[ev]);
      else if (k in el && k !== 'role') el[k] = props[k];
      else el.setAttribute(k, props[k]);
    }
    el.append(...kids.flat(Infinity).filter((x) => x != null));
    return el;
  };
  const sparkle = () => {
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg'); svg.setAttribute('viewBox', '0 0 24 24');
    const p = document.createElementNS(ns, 'path');
    p.setAttribute('d', 'M12 1.5c.5 4.9 2.3 8 5.3 9.4 1.4.6 3.1 1 5.2 1.1-4.9.5-8 2.3-9.4 5.3-.6 1.4-1 3.1-1.1 5.2-.5-4.9-2.3-8-5.3-9.4-1.4-.6-3.1-1-5.2-1.1 4.9-.5 8-2.3 9.4-5.3.6-1.4 1-3.1 1.1-5.2z');
    svg.append(p); return svg;
  };

  let toastTimer;
  const toast = (msg) => {
    let t = document.querySelector('.aif-toast');
    if (!t) { t = h('div', { className: 'aif-toast' }); document.body.append(t); }
    t.textContent = msg; t.classList.add('aif-show');
    clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('aif-show'), 1300);
  };

  const panel = h('div', { className: 'aif-panel', hidden: true, role: 'dialog', 'aria-label': 'Unstudio settings' });
  const sw = (label, hint, get, set) => h('button', { type: 'button', className: 'aif-row', role: 'switch', 'aria-checked': String(!!get()), on: { click: () => { set(!get()); save(); applyCfg(); } } },
    h('span', null, label, hint ? h('small', null, hint) : null), h('span', { className: 'aif-sw' }));
  const KEYS = [
    ['Alt+P', 'this panel'], ['Alt+C', 'clean mode'], ['Alt+R', 'expand / fold all reasoning'],
    ['Alt+W', 'text width'], ['Alt+↑ / ↓', 'previous / next answer'], ['Alt+G', 'run settings'],
    ['Alt+M', 'navigation menu'], ['Alt+N', 'new chat'], ['Alt+X', 'Unstudio on / off'], ['/', 'focus the prompt'],
  ];
  const renderPanel = () => {
    const hb = document.querySelector('.aif-hdr-btn');
    if (hb) hb.classList.toggle('aif-off', !cfg.enabled);
    if (panel.hidden) return;
    panel.replaceChildren(...[
      h('div', { className: 'aif-top' }, h('span', { className: 'aif-name' }, 'Unstudio', h('span', { className: 'aif-ver' }, 'v' + VERSION))),
      sw('Enabled', 'Compact layout and lag fixes', () => cfg.enabled, (v) => { cfg.enabled = v; }),
      h('h3', null, 'View'),
      sw('Clean mode', 'Hide tokens, timestamps, feedback, suggestions', () => cfg.clean, (v) => { cfg.clean = v; }),
      sw('Fold reasoning', 'Thoughts and code runs behind one toggle', () => cfg.fold, (v) => { cfg.fold = v; }),
      sw('Recent chats on new chat page', null, () => cfg.home, (v) => { cfg.home = v; }),
      sw('Recent chats in the menu', null, () => cfg.navRecent, (v) => { cfg.navRecent = v; }),
      sw('Open run settings on start', 'Off: the side panel starts closed', () => cfg.runSettings, (v) => { cfg.runSettings = v; }),
      h('div', { className: 'aif-seg', role: 'group', 'aria-label': 'Text width' },
        WIDTHS.map(([w, n]) => h('button', { type: 'button', 'aria-pressed': String(cfg.width === w), on: { click: () => { cfg.width = w; save(); applyCfg(); } } }, n))),
      h('h3', null, 'Tools in a new chat'),
      TOOL_NAMES.map((n) => sw(n, null, () => cfg.tools[n], (v) => { cfg.tools[n] = v; })),
      h('button', { type: 'button', className: 'aif-apply', on: { click: async () => { toast((await setTools()) ? 'Tools applied to this chat' : 'Tools menu not available'); } } }, 'Apply to this chat'),
      h('h3', null, 'Shortcuts'),
      h('div', { className: 'aif-keys' }, KEYS.map(([k, d]) => [h('kbd', null, k), h('span', null, d)])),
    ].flat());
  };
  const placePanel = () => {
    const b = document.querySelector('.aif-hdr-btn');
    const r = b ? b.getBoundingClientRect() : { left: 8, bottom: 48 };
    const w = Math.min(360, innerWidth - 16);
    panel.style.left = Math.max(8, Math.min(r.left, innerWidth - w - 8)) + 'px';
    panel.style.top = (r.bottom + 6) + 'px';
  };
  const togglePanel = (force) => {
    const show = force === undefined ? panel.hidden : force;
    if (!panel.isConnected) document.body.append(panel);
    panel.hidden = !show;
    const b = document.querySelector('.aif-hdr-btn');
    if (b) b.setAttribute('aria-expanded', String(show));
    if (show) { renderPanel(); placePanel(); }
  };
  const ensureHeaderButton = () => {
    ensureUiStyle();
    const anchor = document.querySelector('ms-header .toolbar-left .title-tokencount-container');
    if (!anchor) return;
    const after = ensureModelChip(anchor);
    let b = document.querySelector('.aif-hdr-btn');
    if (b && b.previousElementSibling === after) return;
    if (b) b.remove();
    b = h('button', { type: 'button', className: 'aif-hdr-btn', title: 'Unstudio (Alt+P)', 'aria-label': 'Unstudio settings', 'aria-expanded': String(!panel.hidden) },
      sparkle(), h('span', { className: 'aif-hdr-lbl' }, 'Unstudio'));
    b.classList.toggle('aif-off', !cfg.enabled);
    after.after(b);
  };

  // ---------- hotkeys ----------
  const isEditable = (el) => el && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName));
  const jumpTurn = (dir) => {
    const turns = [...document.querySelectorAll('ms-chat-session ms-chat-turn')].filter((t) => t.offsetHeight > 0 && t.querySelector('.chat-turn-container.model, .aif-steps-toggle'));
    const top = (document.querySelector('ms-header') || { getBoundingClientRect: () => ({ bottom: 0 }) }).getBoundingClientRect().bottom + 8;
    const tops = turns.map((t) => t.getBoundingClientRect().top - top);
    const i = dir > 0 ? tops.findIndex((y) => y > 4) : tops.map((y, k) => [y, k]).filter(([y]) => y < -4).map(([, k]) => k).pop();
    const t = turns[i === undefined ? -1 : i];
    if (t) t.scrollIntoView({ block: 'start', behavior: 'smooth' });
  };
  const ACTIONS = {
    KeyP: () => togglePanel(),
    KeyC: () => { cfg.clean = !cfg.clean; save(); applyCfg(); toast('Clean mode ' + (cfg.clean ? 'on' : 'off')); },
    KeyR: () => {
      if (!cfg.fold) { cfg.fold = true; save(); applyCfg(); }
      const allOpen = heads.length && heads.every((id) => open.has(id));
      if (allOpen) heads.forEach((id) => open.delete(id)); else heads.forEach((id) => open.add(id));
      groupSteps(); toast(allOpen ? 'Reasoning folded' : 'Reasoning expanded');
    },
    KeyW: () => {
      const i = WIDTHS.findIndex(([w]) => w === cfg.width);
      const [w, n] = WIDTHS[(i + 1) % WIDTHS.length];
      cfg.width = w; save(); applyCfg(); toast('Width: ' + n);
    },
    KeyX: () => { cfg.enabled = !cfg.enabled; save(); applyCfg(); groupSteps(); toast('Unstudio ' + (cfg.enabled ? 'on' : 'off')); },
    KeyG: () => {
      rsUser = true;
      const open = document.querySelector('ms-run-settings.expanded button[aria-label="Close run settings panel"]');
      const b = open || document.querySelector('ms-header ' + RS_TOGGLE);
      if (b) b.click();
    },
    KeyM: () => { const b = document.querySelector('ms-header button[aria-label="Open navigation menu"]'); if (b) b.click(); },
    KeyN: () => {
      // the header's own "New chat" button keeps AI Studio's state handling; the route is the fallback
      const b = document.querySelector('ms-header button[aria-label="New chat"]');
      if (b && !b.disabled) b.click(); else if (!/\/prompts\/new_chat/.test(location.pathname)) go('/prompts/new_chat');
      const t0 = Date.now();
      const focus = () => { const ta = document.querySelector('ms-prompt-box textarea'); if (ta && /new_chat/.test(location.pathname)) ta.focus(); else if (Date.now() - t0 < 3000) setTimeout(focus, 100); };
      setTimeout(focus, 100);
    },
    ArrowUp: () => jumpTurn(-1),
    ArrowDown: () => jumpTurn(1),
  };
  if (window.__aistudioFixKeys) document.removeEventListener('keydown', window.__aistudioFixKeys, true);
  window.__aistudioFixKeys = (e) => {
    if (e.key === 'Escape' && !panel.hidden) { togglePanel(false); e.stopPropagation(); return; }
    if (e.altKey && !e.ctrlKey && !e.metaKey && !e.shiftKey && ACTIONS[e.code]) {
      e.preventDefault(); e.stopPropagation(); ACTIONS[e.code](); return;
    }
    if (e.key === '/' && !e.altKey && !e.ctrlKey && !e.metaKey && !isEditable(e.target)) {
      const ta = document.querySelector('ms-prompt-box textarea');
      if (ta) { e.preventDefault(); ta.focus(); }
    }
  };
  document.addEventListener('keydown', window.__aistudioFixKeys, true);
  if (window.__aistudioFixDown) document.removeEventListener('pointerdown', window.__aistudioFixDown, true);
  window.__aistudioFixDown = (e) => {
    if (e.target.closest && e.target.closest('.aif-hdr-btn')) { e.preventDefault(); e.stopPropagation(); togglePanel(); return; }
    if (!panel.hidden && !panel.contains(e.target)) togglePanel(false);
  };
  document.addEventListener('pointerdown', window.__aistudioFixDown, true);
  addEventListener('resize', () => { if (!panel.hidden) placePanel(); });

  // one delegated listener, replaced on re-run, so stale buttons never hold old closures
  document.querySelectorAll('.aif-steps-toggle').forEach((b) => b.remove());
  if (window.__aistudioFixClick) document.removeEventListener('click', window.__aistudioFixClick, true);
  window.__aistudioFixClick = (e) => {
    const btn = e.target.closest && e.target.closest('.aif-steps-toggle');
    if (!btn) return;
    e.preventDefault(); e.stopPropagation();
    const id = btn.parentElement.id;
    open.has(id) ? open.delete(id) : open.add(id);
    groupSteps();
  };
  document.addEventListener('click', window.__aistudioFixClick, true);
  document.querySelectorAll('.aif-panel, .aif-hdr-btn, .aif-toast, .aif-model, .aif-home, .aif-nav-recent').forEach((el) => el.remove());
  applyCfg();
  const tick = () => {
    if (document.body) { applyCfg.done || (applyCfg(), applyCfg.done = true); ensureHeaderButton(); closeRunSettings(); renderRecent(); refreshRecent(); }
    groupSteps(); ensureTools();
  };
  let lastRoute = location.pathname;
  setInterval(() => {
    if (location.pathname !== lastRoute) { lastRoute = location.pathname; tick(); refreshRecent(true); }
    else if (document.body) closeRunSettings();
  }, 200);
  tick();
  window.__aistudioFixTimer = setInterval(tick, 700);
  window.__aistudioFix = { groupSteps, cfg, togglePanel, setTools, refreshRecent, recent: () => recent };

})();
