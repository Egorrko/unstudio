// ==UserScript==
// @name         AI Studio Fix
// @namespace    https://github.com/egorrko/aistudio-fix
// @version      0.5.0
// @description  Compact, responsive and lag-free Google AI Studio: less chrome, more text, instant typing.
// @author       egorrko
// @match        https://aistudio.google.com/*
// @run-at       document-start
// @grant        none
// @license      MIT
// ==/UserScript==

(() => {
  'use strict';
  if (window.__aistudioFixTimer) clearInterval(window.__aistudioFixTimer);
  const ID = 'aistudio-fix-style';
  const CSS_TEXT = `
:root { --aif-header-h: 44px; --aif-side: 12px; --aif-max: 900px; }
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
   5. COMPOSER — compact
   ========================================================= */
ms-chat-bottom-overlay .bottom-overlay { height: 16px !important; }
ms-prompt-box { max-width: calc(var(--aif-max) + 2 * var(--aif-side)) !important; }
.prompt-box-container { margin: 0 var(--aif-side) var(--aif-side) !important; padding: 8px 8px 6px 12px !important; border-radius: 16px !important; }
.prompt-box-container .buttons-row { height: 32px !important; margin-top: 2px !important; }
.prompt-box-container .buttons-row button[ms-button] { height: 30px !important; min-width: 30px !important; }

/* =========================================================
   6. SMALL SCREENS
   ========================================================= */
@media (max-width: 720px) {
  ms-items-scrollbar { display: none !important; }
  .chat-turn-container.model, .chat-turn-container.user { padding-left: 2px !important; padding-right: 2px !important; }
}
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
  const groupSteps = () => {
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
    for (const r of runs) {
      const head = r[0], id = head.id, isOpen = open.has(id);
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
  groupSteps();
  window.__aistudioFixTimer = setInterval(groupSteps, 700);
  window.__aistudioFix = { groupSteps };

})();
