import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Marp } from '@marp-team/marp-core';
import { load as loadYaml } from 'js-yaml';
import { parse } from 'node-html-parser';
import { buildFcisAnimatedHtml, buildFcisAnimationCss } from './fcis-animation.mjs';
import { buildImmutableAnimatedHtml, buildImmutableAnimationCss } from './immutable-animation.mjs';
import { buildTypeSetAnimatedHtml, buildTypeSetAnimationCss } from './type-set-animation.mjs';
import {
  buildImplicationAnimatedHtml,
  buildCompositionAnimatedHtml,
  buildImplicationAnimationCss,
} from './implication-animation.mjs';
import { buildDomainStatesAnimatedHtml, buildDomainStatesAnimationCss } from './domain-states-animation.mjs';
import { buildStateReductionAnimatedHtml, buildStateReductionAnimationCss } from './state-reduction-animation.mjs';
import { buildTestReductionAnimatedHtml, buildTestReductionAnimationCss } from './test-reduction-animation.mjs';
import { buildTestFalsePosNegAnimatedHtml, buildTestFalsePosNegAnimationCss } from './test-false-pos-neg-animation.mjs';
import { buildNaiveModelingAnimatedHtml, buildNaiveModelingAnimationCss } from './naive-modeling-animation.mjs';
import { buildPointerSpotlightCss, buildPointerSpotlightScript } from './pointer-spotlight.mjs';

const DIAGRAM_ANIMATORS = [
  {
    id: 'type-set',
    className: 'type-set-animated',
    assetMatch: 'type-set-and-context.svg',
    triggerSelector: '.ts-trigger',
    buildHtml: buildTypeSetAnimatedHtml,
    buildCss: buildTypeSetAnimationCss,
  },
  {
    id: 'implication',
    className: 'implication-animated',
    assetMatch: 'implication-function.svg',
    triggerSelector: '.imp-trigger',
    buildHtml: buildImplicationAnimatedHtml,
    buildCss: buildImplicationAnimationCss,
  },
  {
    id: 'composition',
    className: 'composition-animated',
    assetMatch: 'function-composition.svg',
    triggerSelector: '.comp-trigger',
    buildHtml: buildCompositionAnimatedHtml,
    buildCss: buildImplicationAnimationCss,
    syncPrevParagraph: true,
  },
  {
    id: 'naive-modeling',
    className: 'naive-modeling-animated',
    assetMatch: 'naive-modeling.svg',
    triggerSelector: '.nm-trigger',
    buildHtml: buildNaiveModelingAnimatedHtml,
    buildCss: buildNaiveModelingAnimationCss,
  },
  {
    id: 'domain-states',
    className: 'domain-states-animated',
    assetMatch: 'domain-model-states.svg',
    triggerSelector: '.dms-trigger',
    buildHtml: buildDomainStatesAnimatedHtml,
    buildCss: buildDomainStatesAnimationCss,
  },
  {
    id: 'state-reduction',
    className: 'state-reduction-animated',
    assetMatch: 'state-reduction.svg',
    triggerSelector: '.sr-trigger',
    buildHtml: buildStateReductionAnimatedHtml,
    buildCss: buildStateReductionAnimationCss,
  },
  {
    id: 'immutable',
    className: 'immutable-animated',
    assetMatch: 'smart-ctor-immutable.svg',
    triggerSelector: '.imm-trigger',
    buildHtml: buildImmutableAnimatedHtml,
    buildCss: buildImmutableAnimationCss,
  },
  {
    id: 'fcis',
    className: 'fcis-animated',
    assetMatch: 'fcis-step3-separated.svg',
    triggerSelector: '.fcis-trigger',
    buildHtml: buildFcisAnimatedHtml,
    buildCss: buildFcisAnimationCss,
  },
  {
    id: 'test-reduction',
    className: 'test-reduction-animated',
    assetMatch: 'test-reduction.svg',
    triggerSelector: '.tr-trigger',
    buildHtml: buildTestReductionAnimatedHtml,
    buildCss: buildTestReductionAnimationCss,
  },
  {
    id: 'test-false-pos-neg',
    className: 'test-false-pos-neg-animated',
    assetMatch: 'test-false-pos-neg.svg',
    triggerSelector: '.tfp-trigger',
    buildHtml: buildTestFalsePosNegAnimatedHtml,
    buildCss: buildTestFalsePosNegAnimationCss,
  },
];

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const SLIDES_DIR = path.resolve(__dirname, '../slides');
const DEFAULT_CONFIG_PATH = path.resolve(SLIDES_DIR, 'animations.yml');

const INLINE_IMAGE_MIME = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
};
const inlineImageCache = new Map();

function inlineLocalImages(root) {
  const imgs = root.querySelectorAll('img');
  for (const img of imgs) {
    const src = img.getAttribute('src');
    if (!src || /^(?:https?:|data:|\/)/i.test(src)) continue;
    const ext = path.extname(src).toLowerCase();
    const mime = INLINE_IMAGE_MIME[ext];
    if (!mime) continue;
    const absPath = path.resolve(SLIDES_DIR, src);
    if (!absPath.startsWith(SLIDES_DIR + path.sep) || !fs.existsSync(absPath)) continue;
    let dataUri = inlineImageCache.get(absPath);
    if (!dataUri) {
      const b64 = fs.readFileSync(absPath).toString('base64');
      dataUri = `data:${mime};base64,${b64}`;
      inlineImageCache.set(absPath, dataUri);
    }
    img.setAttribute('src', dataUri);
  }
}

const DEFAULT_CONFIG = {
  defaults: {
    durationMs: 300,
    auto: {
      listItems: true,
      tableRows: false,
      tableSpotlight: true,
      spotlight: true,
      cards: true,
      columns: true,
      diagrams: true,
      trailingBlocks: true,
      skipLeadSlides: true,
    },
    pointer: {
      laser: true,
      hoverHighlight: true,
      trail: true,
    },
  },
  overrides: [],
};

function loadConfig() {
  const configPath = process.env.SLIDES_ANIM_CONFIG
    ? path.resolve(process.env.SLIDES_ANIM_CONFIG)
    : DEFAULT_CONFIG_PATH;

  if (!fs.existsSync(configPath)) {
    return DEFAULT_CONFIG;
  }

  try {
    const raw = fs.readFileSync(configPath, 'utf8');
    const parsed = loadYaml(raw) || {};
    return {
      defaults: {
        durationMs: parsed?.defaults?.durationMs ?? DEFAULT_CONFIG.defaults.durationMs,
        auto: {
          ...DEFAULT_CONFIG.defaults.auto,
          ...(parsed?.defaults?.auto || {}),
        },
        pointer: {
          ...DEFAULT_CONFIG.defaults.pointer,
          ...(parsed?.defaults?.pointer || {}),
        },
      },
      overrides: Array.isArray(parsed?.overrides) ? parsed.overrides : [],
    };
  } catch (err) {
    console.warn(`[marp-animated-engine] Failed to parse ${configPath}:`, err.message);
    return DEFAULT_CONFIG;
  }
}

function normalizeText(text) {
  return (text || '').replace(/\s+/g, ' ').trim();
}

function getSlideTitle(section) {
  const h1 = section.querySelector('h1');
  if (h1) return normalizeText(h1.text);
  const heading = section.querySelector('h2, h3');
  if (heading) return normalizeText(heading.text);
  return '';
}

function findOverride(overrides, slideNumber, title) {
  for (const rule of overrides) {
    if (!rule || typeof rule !== 'object') continue;
    const hasSlide = typeof rule.slide === 'number';
    const hasMatch = typeof rule.match === 'string' && rule.match.length > 0;
    if (!hasSlide && !hasMatch) continue;

    const slideOk = !hasSlide || rule.slide === slideNumber;
    const matchOk = !hasMatch || title.includes(rule.match);
    if (slideOk && matchOk) {
      return rule;
    }
  }
  return null;
}

function directElementChildren(el) {
  return el.childNodes.filter((n) => n.nodeType === 1);
}

function isTag(el, ...names) {
  const tag = (el.rawTagName || '').toLowerCase();
  return names.includes(tag);
}

function hasClass(el, className) {
  return el.classList?.contains(className) ?? false;
}

function addClass(el, className) {
  if (!el) return;
  const existing = (el.getAttribute('class') || '').split(/\s+/).filter(Boolean);
  if (!existing.includes(className)) {
    existing.push(className);
    el.setAttribute('class', existing.join(' '));
  }
}

function isSkippableTag(el) {
  return isTag(el, 'header', 'footer', 'style', 'script', 'br', 'hr');
}

/**
 * Parse line specification such as "2, 4-6, 9" or [2, "4-6", 9] into a Set of 1-based line numbers.
 */
function parseLineSpec(spec) {
  const result = new Set();
  const tokens = Array.isArray(spec)
    ? spec.flatMap((item) => String(item).split(','))
    : String(spec || '').split(',');

  for (const raw of tokens) {
    const token = raw.trim();
    if (!token) continue;
    const rangeMatch = token.match(/^(\d+)\s*-\s*(\d+)$/);
    if (rangeMatch) {
      const start = Number(rangeMatch[1]);
      const end = Number(rangeMatch[2]);
      const lo = Math.min(start, end);
      const hi = Math.max(start, end);
      for (let n = lo; n <= hi; n++) result.add(n);
    } else if (/^\d+$/.test(token)) {
      result.add(Number(token));
    }
  }
  return result;
}

/**
 * Split highlighted HTML inside <code> into self-contained line HTML strings,
 * preserving open <span> tags across line breaks so markup stays valid.
 */
function splitHighlightedHtmlIntoLines(html) {
  const lines = [];
  let current = '';
  const openTags = [];
  const tokenRe = /(<\/?span\b[^>]*>|\r?\n)/g;
  let lastIndex = 0;
  let match;

  while ((match = tokenRe.exec(html)) !== null) {
    if (match.index > lastIndex) {
      current += html.slice(lastIndex, match.index);
    }
    const token = match[0];
    if (token === '\n' || token === '\r\n') {
      current += '</span>'.repeat(openTags.length);
      lines.push(current);
      current = openTags.join('');
    } else if (token.startsWith('</')) {
      if (openTags.length > 0) openTags.pop();
      current += token;
    } else {
      openTags.push(token);
      current += token;
    }
    lastIndex = tokenRe.lastIndex;
  }

  if (lastIndex < html.length) {
    current += html.slice(lastIndex);
  }
  if (current.length > 0 || lines.length === 0) {
    current += '</span>'.repeat(openTags.length);
    lines.push(current);
  }

  // Drop trailing empty line introduced by final newline inside <pre><code>
  if (lines.length > 1 && lines[lines.length - 1] === '') {
    lines.pop();
  }
  return lines;
}

/**
 * Wrap all <pre><code> blocks into per-line <span class="code-line"> elements
 * (enabling per-line hover highlight everywhere) and apply explicit codeFocus
 * highlighting where configured in animations.yml.
 * Supports:
 *   codeFocus: "9-13"
 *   codeFocus: [{ block: 0, lines: "2-3" }, { block: 1, lines: "3-4" }]
 */
function applyCodeFocus(section, codeFocus, wrapAllBlocks = true) {
  const preBlocks = section.querySelectorAll('pre');
  if (preBlocks.length === 0) return [];

  const focusMap = new Map();
  if (codeFocus) {
    const entries = Array.isArray(codeFocus)
      ? codeFocus
      : typeof codeFocus === 'object'
        ? [codeFocus]
        : [{ block: 0, lines: codeFocus }];

    for (const entry of entries) {
      const normalized = typeof entry === 'string' || typeof entry === 'number'
        ? { block: 0, lines: entry }
        : entry;
      if (!normalized) continue;
      const blockIdx = typeof normalized.block === 'number' ? normalized.block : 0;
      const focusLines = parseLineSpec(normalized.lines);
      if (focusLines.size > 0) {
        focusMap.set(blockIdx, focusLines);
      }
    }
  }

  const applied = [];

  preBlocks.forEach((pre, blockIdx) => {
    const focusLines = focusMap.get(blockIdx) || null;
    if (!focusLines && !wrapAllBlocks) return;

    const rawPreHtml = pre.innerHTML;
    const codeMatch = rawPreHtml.match(/(<code\b[^>]*>)([\s\S]*?)(<\/code>)/);
    if (!codeMatch) return;

    const [, openCodeTag, innerCodeHtml, closeCodeTag] = codeMatch;
    const htmlLines = splitHighlightedHtmlIntoLines(innerCodeHtml);
    const wrapped = htmlLines
      .map((lineHtml, idx) => {
        const lineNo = idx + 1;
        const cls = focusLines && focusLines.has(lineNo) ? 'code-line is-focused' : 'code-line';
        const content = lineHtml === '' ? '&#8203;' : lineHtml;
        return `<span class="${cls}" data-line="${lineNo}">${content}</span>`;
      })
      .join('');

    pre.set_content(
      rawPreHtml.replace(codeMatch[0], () => `${openCodeTag}${wrapped}${closeCodeTag}`)
    );
    addClass(pre, 'has-code-lines');
    if (focusLines) {
      addClass(pre, 'has-line-focus');
      applied.push({ block: blockIdx, lines: [...focusLines].sort((a, b) => a - b), total: htmlLines.length });
    }
  });

  return applied;
}

/**
 * Collect elements to animate in auto mode for a single <section>.
 */
function collectAutoFragments(section, autoOpts) {
  if (autoOpts.skipLeadSlides && (hasClass(section, 'lead') || hasClass(section, 'sublead'))) {
    return [];
  }

  const children = directElementChildren(section).filter((el) => !isSkippableTag(el));
  const fragments = [];
  let seenMainContent = false;
  let seenIntroParagraph = false;

  const mark = (el, spotlightKind = null) => {
    if (!el) return;
    if (!fragments.includes(el)) {
      fragments.push(el);
    }
    if (spotlightKind) {
      el.setAttribute('data-spotlight-item', spotlightKind);
    }
  };

  const applyTableAnimation = (table, wrapperEl) => {
    const rows = table.querySelectorAll('tbody tr');
    if (autoOpts.tableSpotlight && rows.length > 0) {
      addClass(table, 'spotlight-table');
      for (const row of rows) {
        mark(row);
      }
      return true;
    }
    if (autoOpts.tableRows && rows.length > 0) {
      for (const row of rows) {
        mark(row, autoOpts.spotlight ? 'row' : null);
      }
      return true;
    }
    if (seenMainContent && autoOpts.trailingBlocks) {
      mark(wrapperEl || table);
    }
    return false;
  };

  for (let i = 0; i < children.length; i++) {
    const el = children[i];
    const tag = (el.rawTagName || '').toLowerCase();
    const hasFollowingBody = children.slice(i + 1).some(
      (next) => !isSkippableTag(next) && !isTag(next, 'h1', 'h3')
    );

    // Slide header / subtitle / demo badge are always visible immediately
    if (tag === 'h1' || tag === 'h3') {
      continue;
    }

    // Standalone demo badge paragraph (e.g. <p><span class="demo-badge">...</span></p>)
    if (tag === 'p' && el.querySelector('.demo-badge') && !seenMainContent) {
      continue;
    }

    // Card grids (.pillars / .metrics)
    if (tag === 'div' && (hasClass(el, 'pillars') || hasClass(el, 'metrics'))) {
      seenMainContent = true;
      if (autoOpts.cards) {
        const cards = directElementChildren(el).filter(
          (c) => hasClass(c, 'pillar-card') || hasClass(c, 'metric-card')
        );
        for (const card of cards) {
          mark(card, autoOpts.spotlight ? 'card' : null);
        }
      }
      continue;
    }

    // Two-column layouts (.columns / .columns-flow)
    if (tag === 'div' && (hasClass(el, 'columns') || hasClass(el, 'columns-flow'))) {
      seenMainContent = true;
      if (autoOpts.columns) {
        const cols = directElementChildren(el).filter((c) => !hasClass(c, 'flow-arrow'));
        // First column is shown immediately; subsequent columns fade in step by step.
        // For .columns-flow, CSS :has() fades .flow-arrow in sync with the right column.
        for (let c = 1; c < cols.length; c++) {
          mark(cols[c]);
        }
      }
      continue;
    }

    // Photo/phone split layouts (.intro-split): keep right visual visible, step through left column items
    if (tag === 'div' && hasClass(el, 'intro-split')) {
      seenMainContent = true;
      const leftCol = directElementChildren(el)[0];
      if (leftCol) {
        for (const child of directElementChildren(leftCol)) {
          if (isTag(child, 'ul', 'ol')) {
            if (autoOpts.listItems) {
              const items = directElementChildren(child).filter((c) => isTag(c, 'li'));
              for (const item of items) {
                mark(item, autoOpts.spotlight ? 'list' : null);
              }
            }
          } else if (
            autoOpts.trailingBlocks &&
            (isTag(child, 'blockquote') || hasClass(child, 'intro-app-card'))
          ) {
            mark(child);
          }
        }
      }
      continue;
    }

    // Comparison timeline cards (.sleep-timeline): reveal cards one by one without dimming prior card
    if (tag === 'div' && hasClass(el, 'sleep-timeline')) {
      seenMainContent = true;
      if (autoOpts.cards) {
        const rows = directElementChildren(el).filter((c) => hasClass(c, 'timeline-row'));
        for (const row of rows) {
          mark(row);
        }
      }
      continue;
    }

    // Punchline / callout stage (.punchline-stage): reveal quote then banner
    if (tag === 'div' && hasClass(el, 'punchline-stage')) {
      seenMainContent = true;
      if (autoOpts.trailingBlocks) {
        for (const child of directElementChildren(el)) {
          if (hasClass(child, 'punchline-quote') || hasClass(child, 'morilog-banner')) {
            mark(child);
          }
        }
      }
      continue;
    }

    // Compact wrapper (often wraps a table)
    if (tag === 'div' && hasClass(el, 'compact')) {
      const table = directElementChildren(el).find((c) => isTag(c, 'table'));
      if (table) {
        applyTableAnimation(table, el);
      } else if (seenMainContent && autoOpts.trailingBlocks) {
        mark(el);
      }
      seenMainContent = true;
      continue;
    }

    // Diagram wrapper
    if (tag === 'div' && hasClass(el, 'diagram')) {
      const matchedAnimator = DIAGRAM_ANIMATORS.find((anim) => hasClass(el, anim.className));
      if (matchedAnimator) {
        const triggers = el.querySelectorAll(matchedAnimator.triggerSelector);
        for (const trigger of triggers) mark(trigger);
      } else if (seenMainContent && autoOpts.trailingBlocks) {
        mark(el);
      }
      seenMainContent = true;
      continue;
    }

    // Direct table
    if (tag === 'table') {
      applyTableAnimation(el, null);
      seenMainContent = true;
      continue;
    }

    // Direct list (ul / ol)
    if (tag === 'ul' || tag === 'ol') {
      seenMainContent = true;
      if (autoOpts.listItems) {
        const items = directElementChildren(el).filter((c) => isTag(c, 'li'));
        for (const item of items) {
          mark(item, autoOpts.spotlight ? 'list' : null);
        }
      }
      continue;
    }

    // Code block
    if (tag === 'pre') {
      if (seenMainContent && autoOpts.trailingBlocks) {
        mark(el);
      }
      seenMainContent = true;
      continue;
    }

    // Callout blockquote
    if (tag === 'blockquote') {
      if ((seenMainContent || seenIntroParagraph) && autoOpts.trailingBlocks) {
        mark(el);
      }
      seenMainContent = true;
      continue;
    }

    // Section subheading (h2)
    if (tag === 'h2') {
      if (seenMainContent && autoOpts.trailingBlocks) {
        mark(el);
      }
      continue;
    }

    // Paragraph
    if (tag === 'p') {
      const nextEl = children[i + 1];
      if (
        nextEl &&
        isTag(nextEl, 'div') &&
        DIAGRAM_ANIMATORS.some((anim) => anim.syncPrevParagraph && hasClass(nextEl, anim.className))
      ) {
        // Synced with the following animated diagram's first step via CSS :has()
        continue;
      }
      if (!seenMainContent && !seenIntroParagraph && hasFollowingBody) {
        // Lead-in sentence right below h1 stays visible initially
        seenIntroParagraph = true;
        continue;
      }
      if (seenMainContent && autoOpts.trailingBlocks) {
        mark(el);
      }
      continue;
    }
  }

  return fragments;
}

/**
 * Collect elements to animate in manual mode using CSS selectors from animations.yml.
 */
function collectManualFragments(section, steps) {
  const fragments = [];
  if (!Array.isArray(steps)) return fragments;

  for (const step of steps) {
    const selector = typeof step === 'string' ? step : step?.selector;
    if (!selector) continue;
    const matched = section.querySelectorAll(selector);
    for (const el of matched) {
      if (!fragments.includes(el)) {
        fragments.push(el);
      }
    }
  }
  return fragments;
}

function buildAnimationCss(durationMs) {
  const ms = Math.max(0, Number(durationMs) || 300);
  return `
/* === Post-hoc Fragment Animation & Spotlight Dimming === */
@media screen {
  [data-marpit-fragment] {
    opacity: 0;
    pointer-events: none;
    transition: none;
  }
  [data-bespoke-marp-fragment="inactive"] {
    visibility: visible !important;
    opacity: 0;
    pointer-events: none;
    transition: none;
  }
  [data-bespoke-marp-fragment="active"] {
    opacity: 1;
    pointer-events: auto;
    transition: opacity ${ms}ms ease, transform ${ms}ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow ${ms}ms ease, border-color ${ms}ms ease;
  }

  /* Subtle lift motion on cards, callouts, and revealed columns */
  .pillar-card[data-marpit-fragment],
  .metric-card[data-marpit-fragment],
  .intro-app-card[data-marpit-fragment],
  .timeline-row[data-marpit-fragment],
  .punchline-quote[data-marpit-fragment],
  .morilog-banner[data-marpit-fragment],
  blockquote[data-marpit-fragment],
  .columns > div[data-marpit-fragment],
  .columns-flow > div[data-marpit-fragment] {
    transform: translateY(8px);
  }
  .pillar-card[data-bespoke-marp-fragment="active"],
  .metric-card[data-bespoke-marp-fragment="active"],
  .intro-app-card[data-bespoke-marp-fragment="active"],
  .timeline-row[data-bespoke-marp-fragment="active"],
  .punchline-quote[data-bespoke-marp-fragment="active"],
  .morilog-banner[data-bespoke-marp-fragment="active"],
  blockquote[data-bespoke-marp-fragment="active"],
  .columns > div[data-bespoke-marp-fragment="active"],
  .columns-flow > div[data-bespoke-marp-fragment="active"] {
    transform: translateY(0);
  }

  /* Right-side book cover in .pillars-with-book reveals in sync with the trailing conclusion paragraph */
  section:has(> p[data-marpit-fragment]) .pillars-book {
    opacity: 0;
    transform: translateY(8px);
    transition: none;
  }
  section:has(> p[data-bespoke-marp-fragment="active"]) .pillars-book {
    opacity: 1;
    transform: translateY(0);
    transition: opacity ${ms}ms ease, transform ${ms}ms cubic-bezier(0.22, 1, 0.36, 1);
  }

  /* Spotlight dimming: past list/card items softly recede so audience tracks the active point */
  section:has([data-bespoke-marp-current-fragment="current"]) [data-spotlight-item][data-bespoke-marp-fragment="active"]:not([data-bespoke-marp-current-fragment="current"]) {
    opacity: 0.42;
  }
  section:has(> p[data-bespoke-marp-current-fragment="current"]) .pillars.pillars-with-book .pillar-card[data-bespoke-marp-fragment="active"] {
    opacity: 0.78;
  }
  [data-spotlight-item="card"][data-bespoke-marp-current-fragment="current"] {
    border-color: var(--color-brand);
    box-shadow: 0 6px 18px rgba(207, 74, 36, 0.18);
  }

  /* Table Row Spotlight: full table is visible on entry; stepping spotlights 1 row at a time */
  table.spotlight-table tbody tr[data-marpit-fragment],
  table.spotlight-table tbody tr[data-bespoke-marp-fragment="inactive"],
  table.spotlight-table tbody tr[data-bespoke-marp-fragment="active"] {
    visibility: visible !important;
    opacity: 1;
    pointer-events: auto;
    transition: opacity ${ms}ms ease, background-color ${ms}ms ease, box-shadow ${ms}ms ease;
  }
  table.spotlight-table:has(tbody tr[data-bespoke-marp-current-fragment="current"]) tbody tr {
    opacity: 0.28;
  }
  table.spotlight-table tbody tr[data-bespoke-marp-current-fragment="current"] {
    opacity: 1 !important;
    background-color: rgba(230, 138, 69, 0.16) !important;
  }
  table.spotlight-table tbody tr[data-bespoke-marp-current-fragment="current"] td:first-child {
    box-shadow: inset 5px 0 0 var(--color-brand);
  }
  section.focus-last-col table.spotlight-table tbody tr[data-bespoke-marp-current-fragment="current"] td:last-child {
    background-color: #f7dfc9;
  }
  section:has([data-bespoke-marp-current-fragment="current"]) table.spotlight-table:not(:has(tbody tr[data-bespoke-marp-current-fragment="current"])) {
    opacity: 0.55;
    transition: opacity ${ms}ms ease;
  }

  .columns-flow:has(> :last-child[data-marpit-fragment]) > .flow-arrow {
    opacity: 0;
    transform: translateX(-10px);
    transition: none;
  }
  .columns-flow:has(> :last-child[data-bespoke-marp-fragment="active"]) > .flow-arrow {
    opacity: 1;
    transform: translateX(0);
    transition: opacity ${ms}ms ease, transform ${ms}ms cubic-bezier(0.22, 1, 0.36, 1);
  }

  /* Overview mode always shows every element at full clarity */
  body[data-bespoke-view="overview"] [data-marpit-fragment],
  body[data-bespoke-view="overview"] [data-bespoke-marp-fragment="inactive"],
  body[data-bespoke-view="overview"] [data-spotlight-item],
  body[data-bespoke-view="overview"] .pillars-book,
  body[data-bespoke-view="overview"] table.spotlight-table,
  body[data-bespoke-view="overview"] table.spotlight-table tbody tr,
  body[data-bespoke-view="overview"] .columns-flow > .flow-arrow {
    opacity: 1 !important;
    transform: none !important;
    pointer-events: auto;
    transition: none;
    box-shadow: none;
  }
  body[data-bespoke-view="overview"] table.spotlight-table tbody tr td:first-child {
    box-shadow: none;
  }
}

/* === Code Block Line Layout & Highlighting (screen + print) === */
:is(pre, marp-pre).has-code-lines code {
  display: block !important;
  width: 100%;
}
:is(pre, marp-pre).has-code-lines .code-line {
  display: block;
  box-sizing: border-box;
  padding: 0 8px 0 10px;
  border-left: 3px solid transparent;
  border-radius: 3px;
  min-height: 1.38em;
  transition: opacity 150ms ease, background-color 150ms ease, border-color 150ms ease;
}
:is(pre, marp-pre).has-line-focus .code-line {
  opacity: 0.42;
}
:is(pre, marp-pre).has-line-focus .code-line.is-focused {
  opacity: 1;
  background-color: rgba(230, 138, 69, 0.22);
  border-left-color: var(--color-brand);
}
@media print {
  :is(pre, marp-pre).has-line-focus .code-line {
    opacity: 0.55;
  }
  :is(pre, marp-pre).has-line-focus .code-line.is-focused {
    opacity: 1;
  }
}

@media (prefers-reduced-motion: reduce) {
  [data-bespoke-marp-fragment="active"],
  table.spotlight-table tbody tr,
  :is(pre, marp-pre).has-code-lines .code-line,
  .columns-flow:has(> :last-child[data-bespoke-marp-fragment="active"]) > .flow-arrow {
    transition: none;
    transform: none !important;
  }
}
`;
}

function describeElement(el) {
  const tag = (el.rawTagName || '').toLowerCase();
  const cls = el.getAttribute('class');
  const snippet = normalizeText(el.text).slice(0, 36);
  const label = cls ? `${tag}.${cls.split(/\s+/).join('.')}` : tag;
  return snippet ? `${label} ("${snippet}")` : label;
}

export default class AnimatedMarp extends Marp {
  render(markdown, env) {
    const result = super.render(markdown, env);
    const config = loadConfig();
    const debug = process.env.ANIM_DEBUG === '1' || process.env.ANIM_DEBUG === 'true';
    const pointerCfg = config.defaults.pointer || {};
    const pointerEnabled = Boolean(pointerCfg.laser || pointerCfg.hoverHighlight);

    const root = parse(result.html, { comment: true });
    const sections = root.querySelectorAll('section');
    const usedDiagramCssBuilders = new Set();

    sections.forEach((section, index) => {
      const slideNumber = index + 1;
      const title = getSlideTitle(section);
      const override = findOverride(config.overrides, slideNumber, title);

      // Wrap code blocks per line (for hover highlight) and apply explicit codeFocus
      const focusedCodeBlocks = applyCodeFocus(section, override?.codeFocus, Boolean(pointerCfg.hoverHighlight));

      // Upgrade static SVG diagrams into interactive animated SVGs (unless disabled via override)
      const diagramsEnabled =
        override?.mode !== 'none' &&
        (override?.auto?.diagrams ?? config.defaults.auto.diagrams) !== false;
      if (diagramsEnabled) {
        const diagramHosts = section.querySelectorAll('.diagram');
        for (const host of diagramHosts) {
          const img = host.querySelector('img');
          const imgSrc = img?.getAttribute('src') || '';
          const matched = DIAGRAM_ANIMATORS.find(
            (anim) => hasClass(host, anim.className) || (imgSrc && imgSrc.includes(anim.assetMatch))
          );
          if (matched) {
            addClass(host, matched.className);
            host.set_content(matched.buildHtml());
            usedDiagramCssBuilders.add(matched.buildCss);
          }
        }
      }

      // Respect explicit manual fragments if already present in markdown
      if (section.querySelector('[data-marpit-fragment]')) {
        if (debug) {
          console.log(`[Slide ${slideNumber}] "${title}" -> existing fragments preserved`);
        }
        return;
      }

      const mode = override?.steps
        ? 'manual'
        : override?.mode || 'auto';

      let targets = [];
      if (mode === 'none') {
        targets = [];
      } else if (mode === 'manual') {
        targets = collectManualFragments(section, override.steps);
      } else {
        const autoOpts = {
          ...config.defaults.auto,
          ...(override?.auto || {}),
        };
        targets = collectAutoFragments(section, autoOpts);
      }

      targets.forEach((el, stepIdx) => {
        el.setAttribute('data-marpit-fragment', String(stepIdx + 1));
      });

      if (debug) {
        const summary = targets.length
          ? targets.map((el, i) => `  ${i + 1}. ${describeElement(el)}`).join('\n')
          : '  (no animation)';
        const codeInfo = focusedCodeBlocks.length
          ? `\n  [codeFocus] ${focusedCodeBlocks.map((b) => `block#${b.block}: lines ${b.lines.join(',')} (/${b.total})`).join('; ')}`
          : '';
        console.log(`[Slide ${slideNumber}] "${title}" [${mode}]\n${summary}${codeInfo}`);
      }
    });

    inlineLocalImages(root);

    const extraCss = [
      buildAnimationCss(config.defaults.durationMs),
      ...[...usedDiagramCssBuilders].map((buildCss) => buildCss()),
      pointerEnabled ? buildPointerSpotlightCss() : '',
    ]
      .filter(Boolean)
      .join('\n');

    const codeLineScript = buildCodeLineFullWidthScript();
    const pointerScript = pointerEnabled ? buildPointerSpotlightScript(pointerCfg) : '';

    return {
      ...result,
      html: `${root.toString()}${codeLineScript}${pointerScript}`,
      css: `${result.css}\n${extraCss}`,
    };
  }
}

/**
 * Stretch <marp-auto-scaling>'s inner container to min-width: 100% for code blocks
 * that use per-line highlighting (.has-code-lines) so line highlights span the full
 * width of <marp-pre> even when the longest line is shorter than the code box.
 */
function buildCodeLineFullWidthScript() {
  return `<script data-marp-code-line-width="true">
(function () {
  if (window.__marpCodeLineWidthInit) return;
  window.__marpCodeLineWidthInit = true;

  function patchPre(pre) {
    var scaler =
      (pre.shadowRoot && pre.shadowRoot.querySelector('marp-auto-scaling')) ||
      pre.querySelector('marp-auto-scaling');
    if (!scaler || !scaler.shadowRoot) return;
    if (scaler.shadowRoot.querySelector('style[data-code-line-full-width]')) return;
    var style = document.createElement('style');
    style.setAttribute('data-code-line-full-width', 'true');
    style.textContent =
      'span[data-marp-auto-scaling-container]{min-width:100%!important;box-sizing:border-box;}';
    scaler.shadowRoot.appendChild(style);
  }

  function patchAll() {
    document
      .querySelectorAll('marp-pre.has-code-lines, pre.has-code-lines')
      .forEach(patchPre);
  }

  function schedulePatch() {
    patchAll();
    requestAnimationFrame(patchAll);
    setTimeout(patchAll, 150);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', schedulePatch);
  } else {
    schedulePatch();
  }
  window.addEventListener('load', patchAll);
})();
</script>`;
}
