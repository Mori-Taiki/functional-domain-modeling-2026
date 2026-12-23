#!/usr/bin/env node
/**
 * Convert Marp slides (slides/deck.md) into an editable PowerPoint (.pptx)
 * where every heading, paragraph, list, card, table, code block, callout,
 * badge, and diagram element is an individually movable and animatable native object.
 *
 * Usage:
 *   node tools/export-editable-pptx.mjs [input.md] [output.pptx]
 */

import fs from 'node:fs';
import path from 'node:path';
import PptxGenJS from 'pptxgenjs';

// =============================================================================
// Theme tokens (mirrors slides/themes/conf-theme.css)
// =============================================================================
const THEME = {
  canvas: 'FFFDF9',
  surface: 'FFFFFF',
  surfaceAlt: 'F9F5EF',
  border: 'D8CDC0',
  dividerLight: 'E8DFD5',

  textPrimary: '221B18',
  textHeading: '181210',
  textStrong: '140F0D',
  textQuote: '2E221C',
  textLead: '463A33',
  textMuted: '6E625A',

  brand: 'CF4A24',
  brandStrong: 'B03A18',
  brandSurface: 'FDF2E9',
  brandBorder: 'F0DFD0',
  onBrand: 'FFFFFF',

  codeInlineFg: '18584F',
  codeInlineBg: 'EDF5F3',

  tableHeadBg: '2C2420',
  tableHeadFg: 'FFFDF9',
  tableHeadBorder: '443933',

  vsBg: '1E1E1E',
  vsBorder: '3C3C3C',
  vsFg: 'DCDCDC',
  vsKeyword: '569CD6',
  vsType: '4EC9B0',
  vsMethod: 'DCDCAA',
  vsString: 'D69D85',
  vsComment: '6A9955',
  vsNumber: 'B5CEA8',
  vsDiffAddFg: 'D7F5C6',
  vsDiffDelFg: 'F8C8C4',

  dangerFg: 'B42318',
  dangerLine: 'CF3B2E',
  dangerBg: 'FDECEB',
  dangerBorder: 'E57373',

  successFg: '086278',
  successBg: 'E5F4F8',
  successBorder: '66B2C7',

  fontSans: 'BIZ UDPGothic',
  fontMono: 'Consolas',
};

const SLIDE_W = 13.333;
const SLIDE_H = 7.5;
const MARGIN_X = 0.56;
const CONTENT_W = SLIDE_W - MARGIN_X * 2;
const CONTENT_TOP = 1.02;
const CONTENT_BOTTOM = 6.96;

// =============================================================================
// Text / Inline Markdown / Math / Syntax Highlighting Helpers
// =============================================================================

function convertMath(text) {
  return text.replace(/\$([^$]+)\$/g, (_, expr) => {
    return expr
      .replace(/\\Rightarrow/g, '⇒')
      .replace(/\\rightarrow|\\to/g, '→')
      .replace(/\\lor/g, '∨')
      .replace(/\\land/g, '∧')
      .replace(/\\le|\\leq/g, '≦')
      .replace(/\\ge|\\geq/g, '≧')
      .replace(/\s+/g, ' ')
      .trim();
  });
}

function stripTags(str) {
  return str
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/\*\*/g, '')
    .replace(/`/g, '');
}

/**
 * Parse inline markdown (**bold**, `code`, <span class="bad|good">...</span>, <br>, $math$)
 * into PptxGenJS TextProps[].
 */
function parseInlineRuns(raw, baseOpts = {}) {
  const text = convertMath(raw).replace(/<br\s*\/?>/gi, '\n');
  const runs = [];
  const defaultColor = baseOpts.color ?? THEME.textPrimary;
  const defaultFontSize = baseOpts.fontSize ?? 16;
  const defaultBold = baseOpts.bold ?? false;
  const defaultFontFace = baseOpts.fontFace ?? THEME.fontSans;
  const strongColor = baseOpts.strongColor ?? THEME.textStrong;
  const codeColor = baseOpts.codeColor ?? THEME.codeInlineFg;

  // Tokenize spans, bold, inline code, and line breaks
  const tokenRe =
    /(<span\s+class="(bad|good)">([\s\S]*?)<\/span>|\*\*([\s\S]*?)\*\*|`([^`]+)`|\n)/g;

  let lastIdx = 0;
  let m;
  while ((m = tokenRe.exec(text)) !== null) {
    if (m.index > lastIdx) {
      const plain = text.slice(lastIdx, m.index).replace(/<[^>]+>/g, '');
      if (plain) {
        runs.push({
          text: plain,
          options: {
            fontFace: defaultFontFace,
            fontSize: defaultFontSize,
            color: defaultColor,
            bold: defaultBold,
          },
        });
      }
    }

    if (m[1] === '\n') {
      runs.push({ text: '', options: { breakLine: true } });
    } else if (m[2]) {
      // <span class="bad|good">
      const cls = m[2];
      const inner = m[3];
      const spanColor = cls === 'bad' ? THEME.dangerFg : THEME.successFg;
      const spanHighlight = cls === 'bad' ? THEME.dangerBg : THEME.successBg;
      const innerRuns = parseInlineRuns(inner, {
        ...baseOpts,
        color: spanColor,
        strongColor: spanColor,
        bold: true,
      });
      for (const r of innerRuns) {
        if (r.options && !r.options.breakLine) {
          r.options.highlight = spanHighlight;
        }
        runs.push(r);
      }
    } else if (m[4] !== undefined) {
      // **bold**
      const inner = m[4];
      const innerRuns = parseInlineRuns(inner, {
        ...baseOpts,
        color: strongColor,
        strongColor,
        bold: true,
      });
      runs.push(...innerRuns);
    } else if (m[5] !== undefined) {
      // `code`
      runs.push({
        text: m[5],
        options: {
          fontFace: THEME.fontMono,
          fontSize: Math.max(9, Math.round(defaultFontSize * 0.92 * 10) / 10),
          color: codeColor,
          bold: true,
        },
      });
    }

    lastIdx = tokenRe.lastIndex;
  }

  if (lastIdx < text.length) {
    const tail = text.slice(lastIdx).replace(/<[^>]+>/g, '');
    if (tail) {
      runs.push({
        text: tail,
        options: {
          fontFace: defaultFontFace,
          fontSize: defaultFontSize,
          color: defaultColor,
          bold: defaultBold,
        },
      });
    }
  }

  return runs.length > 0
    ? runs
    : [
        {
          text: ' ',
          options: {
            fontFace: defaultFontFace,
            fontSize: defaultFontSize,
            color: defaultColor,
          },
        },
      ];
}

const CSHARP_KEYWORDS = new Set([
  'public', 'private', 'protected', 'internal', 'readonly', 'record', 'struct',
  'sealed', 'closed', 'union', 'class', 'delegate', 'static', 'string', 'bool',
  'int', 'void', 'var', 'if', 'else', 'return', 'throw', 'new', 'is', 'null',
  'not', 'and', 'or', 'continue', 'break', 'foreach', 'for', 'in', 'switch',
  'case', 'default', 'true', 'false',
]);

const CSHARP_TYPES = new Set([
  'DateTimeOffset', 'TimeSpan', 'IEnumerable', 'IReadOnlyList',
  'InvalidOperationException', 'Result', 'SleepRecord', 'T', 'TError',
]);

function highlightCodeRuns(code, lang, fontSize) {
  const lines = code.replace(/\r\n/g, '\n').split('\n');
  const runs = [];

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const isLast = i === lines.length - 1;

    if (lang === 'diff') {
      let color = THEME.vsFg;
      let bold = false;
      if (line.startsWith('+')) {
        color = THEME.vsDiffAddFg;
        bold = true;
      } else if (line.startsWith('-')) {
        color = THEME.vsDiffDelFg;
        bold = true;
      }
      runs.push({
        text: line || ' ',
        options: {
          fontFace: THEME.fontMono,
          fontSize,
          color,
          bold,
          breakLine: !isLast,
        },
      });
      continue;
    }

    if (lang === 'csharp' || lang === 'cs') {
      const tokenRe =
        /(\/\/.*$|\$?"(?:\\.|[^"\\])*"|\b\d+(?:\.\d+)?\b|\b[A-Za-z_][A-Za-z0-9_]*\b)/g;
      let last = 0;
      let m;
      let emitted = false;
      while ((m = tokenRe.exec(line)) !== null) {
        if (m.index > last) {
          runs.push({
            text: line.slice(last, m.index),
            options: { fontFace: THEME.fontMono, fontSize, color: THEME.vsFg },
          });
          emitted = true;
        }
        const tok = m[1];
        let color = THEME.vsFg;
        if (tok.startsWith('//')) {
          color = THEME.vsComment;
        } else if (tok.startsWith('"') || tok.startsWith('$"')) {
          color = THEME.vsString;
        } else if (/^\d/.test(tok)) {
          color = THEME.vsNumber;
        } else if (CSHARP_KEYWORDS.has(tok)) {
          color = THEME.vsKeyword;
        } else if (CSHARP_TYPES.has(tok)) {
          color = THEME.vsType;
        }
        runs.push({
          text: tok,
          options: { fontFace: THEME.fontMono, fontSize, color },
        });
        emitted = true;
        last = tokenRe.lastIndex;
      }
      if (last < line.length) {
        runs.push({
          text: line.slice(last),
          options: { fontFace: THEME.fontMono, fontSize, color: THEME.vsFg },
        });
        emitted = true;
      }
      if (!emitted) {
        runs.push({
          text: ' ',
          options: { fontFace: THEME.fontMono, fontSize, color: THEME.vsFg },
        });
      }
      if (!isLast) {
        runs[runs.length - 1].options.breakLine = true;
      }
      continue;
    }

    // Plain / spec text block: gently accent arrows & pipe separators
    const specRe = /(→|->|\||：|または|と)/g;
    let last = 0;
    let m;
    let emitted = false;
    while ((m = specRe.exec(line)) !== null) {
      if (m.index > last) {
        runs.push({
          text: line.slice(last, m.index),
          options: { fontFace: THEME.fontMono, fontSize, color: THEME.vsFg },
        });
        emitted = true;
      }
      const tok = m[1];
      const color = tok === '→' || tok === '->' || tok === '|' ? THEME.vsKeyword : THEME.vsString;
      runs.push({
        text: tok,
        options: { fontFace: THEME.fontMono, fontSize, color },
      });
      emitted = true;
      last = specRe.lastIndex;
    }
    if (last < line.length) {
      runs.push({
        text: line.slice(last),
        options: { fontFace: THEME.fontMono, fontSize, color: THEME.vsFg },
      });
      emitted = true;
    }
    if (!emitted) {
      runs.push({
        text: ' ',
        options: { fontFace: THEME.fontMono, fontSize, color: THEME.vsFg },
      });
    }
    if (!isLast) {
      runs[runs.length - 1].options.breakLine = true;
    }
  }

  return runs;
}

/**
 * Estimate visual width in "em" units for mixed Japanese/ASCII strings.
 */
function visualEmWidth(str) {
  let w = 0;
  for (const ch of str) {
    const code = ch.codePointAt(0);
    // CJK / full-width ranges
    if (
      (code >= 0x3000 && code <= 0x9fff) ||
      (code >= 0xff00 && code <= 0xffef) ||
      (code >= 0x2000 && code <= 0x206f) ||
      code === 0x25ef
    ) {
      w += 1.05;
    } else {
      w += 0.58;
    }
  }
  return w;
}

function estimateWrappedLines(rawText, boxWidthInches, fontSizePt) {
  const plain = stripTags(convertMath(rawText));
  const usablePts = Math.max(40, (boxWidthInches - 0.16) * 72);
  const emsPerLine = usablePts / fontSizePt;
  let total = 0;
  for (const seg of plain.split('\n')) {
    const ems = visualEmWidth(seg);
    total += Math.max(1, Math.ceil(ems / emsPerLine));
  }
  return total;
}

// =============================================================================
// Marp Markdown Parser
// =============================================================================

function parseMarpDeck(markdown) {
  const normalized = markdown.replace(/\r\n/g, '\n');
  let frontmatter = {};
  let body = normalized;

  if (normalized.startsWith('---\n')) {
    const endIdx = normalized.indexOf('\n---\n', 4);
    if (endIdx !== -1) {
      const fmRaw = normalized.slice(4, endIdx);
      for (const line of fmRaw.split('\n')) {
        const idx = line.indexOf(':');
        if (idx !== -1) {
          frontmatter[line.slice(0, idx).trim()] = line.slice(idx + 1).trim();
        }
      }
      body = normalized.slice(endIdx + 5);
    }
  }

  // Split slides on `---` lines outside fenced code blocks
  const rawSlides = [];
  let cur = [];
  let inFence = false;
  for (const line of body.split('\n')) {
    if (/^\s*```/.test(line)) {
      inFence = !inFence;
      cur.push(line);
    } else if (!inFence && /^\s*---\s*$/.test(line)) {
      rawSlides.push(cur.join('\n'));
      cur = [];
    } else {
      cur.push(line);
    }
  }
  if (cur.join('\n').trim()) {
    rawSlides.push(cur.join('\n'));
  }

  const slides = rawSlides.map((raw) => {
    const directives = {};
    const cleaned = raw.replace(/<!--\s*_([a-zA-Z0-9_-]+)\s*:\s*([^-]+?)\s*-->/g, (_, k, v) => {
      directives[k.trim()] = v.trim();
      return '';
    });
    const blocks = parseBlocks(cleaned);
    return { directives, blocks };
  });

  return { frontmatter, slides };
}

/**
 * Split top-level <div>...</div> children inside a container div.
 */
function splitChildDivs(innerHtml) {
  const children = [];
  let i = 0;
  while (i < innerHtml.length) {
    const openMatch = /<div(?:\s+class="([^"]*)")?\s*>/gi;
    openMatch.lastIndex = i;
    const m = openMatch.exec(innerHtml);
    if (!m) break;
    const cls = m[1] || '';
    const contentStart = openMatch.lastIndex;
    let depth = 1;
    let pos = contentStart;
    const tagRe = /<\/?div\b[^>]*>/gi;
    tagRe.lastIndex = pos;
    let tm;
    while ((tm = tagRe.exec(innerHtml)) !== null) {
      if (tm[0].startsWith('</')) {
        depth--;
        if (depth === 0) {
          children.push({
            className: cls,
            content: innerHtml.slice(contentStart, tm.index),
          });
          i = tagRe.lastIndex;
          break;
        }
      } else {
        depth++;
      }
    }
    if (depth !== 0) break;
  }
  return children;
}

/**
 * Parse markdown + custom HTML containers into structured block AST.
 */
function parseBlocks(src) {
  const lines = src.split('\n');
  const blocks = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    if (!trimmed) {
      i++;
      continue;
    }

    if (trimmed === '<br>' || trimmed === '<br/>' || trimmed === '<br />') {
      blocks.push({ type: 'spacer' });
      i++;
      continue;
    }

    // Demo badge
    const badgeMatch = trimmed.match(/^<span\s+class="demo-badge">([\s\S]*?)<\/span>(.*)$/);
    if (badgeMatch) {
      blocks.push({ type: 'demo-badge', text: badgeMatch[1].trim() });
      if (badgeMatch[2].trim()) {
        lines[i] = badgeMatch[2].trim();
      } else {
        i++;
      }
      continue;
    }

    // Custom div containers (.pillars, .columns, .columns-flow, .diagram, .compact)
    const divMatch = trimmed.match(/^<div(?:\s+class="([^"]*)")?\s*>$/);
    if (divMatch) {
      const className = divMatch[1] || '';
      let depth = 1;
      const buf = [];
      i++;
      while (i < lines.length && depth > 0) {
        const l = lines[i];
        const opens = (l.match(/<div\b[^>]*>/gi) || []).length;
        const closes = (l.match(/<\/div>/gi) || []).length;
        depth += opens - closes;
        if (depth > 0) {
          buf.push(l);
        } else {
          // Anything before final </div> on this line
          const beforeClose = l.replace(/<\/div>\s*$/i, '');
          if (beforeClose.trim()) buf.push(beforeClose);
        }
        i++;
      }
      const inner = buf.join('\n');

      if (className === 'pillars') {
        const cards = splitChildDivs(inner).map((c) => c.content.trim());
        blocks.push({ type: 'pillars', cards });
      } else if (className === 'columns') {
        const cols = splitChildDivs(inner).map((c) => ({
          className: c.className,
          blocks: parseBlocks(c.content),
        }));
        blocks.push({ type: 'columns', columns: cols });
      } else if (className === 'columns-flow') {
        const cols = splitChildDivs(inner).map((c) => ({
          className: c.className,
          raw: c.content.trim(),
          blocks: c.className === 'flow-arrow' ? [] : parseBlocks(c.content),
        }));
        blocks.push({ type: 'columns-flow', columns: cols });
      } else if (className === 'diagram') {
        const imgM = inner.match(/<img\s+[^>]*src="([^"]+)"[^>]*>/i);
        blocks.push({ type: 'diagram', src: imgM ? imgM[1] : '' });
      } else if (className === 'compact') {
        const subBlocks = parseBlocks(inner).map((b) => ({ ...b, compact: true }));
        blocks.push(...subBlocks);
      } else {
        blocks.push(...parseBlocks(inner));
      }
      continue;
    }

    // Fenced code block
    const fenceM = trimmed.match(/^```([a-zA-Z0-9_-]*)\s*$/);
    if (fenceM) {
      const lang = fenceM[1] || 'text';
      const codeLines = [];
      i++;
      while (i < lines.length && !/^\s*```\s*$/.test(lines[i])) {
        codeLines.push(lines[i]);
        i++;
      }
      if (i < lines.length) i++;
      blocks.push({ type: 'code', lang, code: codeLines.join('\n') });
      continue;
    }

    // Heading
    const headingM = trimmed.match(/^(#{1,3})\s+(.*)$/);
    if (headingM) {
      blocks.push({
        type: 'heading',
        level: headingM[1].length,
        text: headingM[2].trim(),
      });
      i++;
      continue;
    }

    // Blockquote (may continue on subsequent lines without `>` until blank line)
    if (trimmed.startsWith('>')) {
      const qLines = [trimmed.replace(/^>\s?/, '')];
      i++;
      while (i < lines.length) {
        const next = lines[i].trim();
        if (
          !next ||
          next.startsWith('#') ||
          next.startsWith('<div') ||
          next.startsWith('```') ||
          /^[-*]\s+/.test(next) ||
          /^\d+\.\s+/.test(next) ||
          next.startsWith('|')
        ) {
          break;
        }
        qLines.push(next.replace(/^>\s?/, ''));
        i++;
      }
      blocks.push({ type: 'blockquote', text: qLines.join('\n') });
      continue;
    }

    // Markdown table
    if (trimmed.startsWith('|') && i + 1 < lines.length && /^\s*\|?[\s:-]+\|/.test(lines[i + 1])) {
      const headerCells = splitTableRow(trimmed);
      i += 2; // skip separator
      const rows = [];
      while (i < lines.length && lines[i].trim().startsWith('|')) {
        rows.push(splitTableRow(lines[i].trim()));
        i++;
      }
      blocks.push({ type: 'table', headers: headerCells, rows });
      continue;
    }

    // Ordered or Unordered list (supports nested items and indented continuation lines)
    if (/^(\s*)([-*]|\d+\.)\s+/.test(line)) {
      const items = [];
      while (i < lines.length) {
        const l = lines[i];
        const t = l.trim();
        if (!t) break;
        const itemM = l.match(/^(\s*)(?:([-*])|(\d+)\.)\s+(.*)$/);
        if (itemM) {
          const indentSpaces = itemM[1].length;
          const level = indentSpaces >= 2 ? 1 : 0;
          const ordered = Boolean(itemM[3]);
          const num = itemM[3] ? Number(itemM[3]) : null;
          items.push({ level, ordered, num, text: itemM[4].trim() });
          i++;
        } else if (/^\s{2,}/.test(l) && items.length > 0 && !t.startsWith('<div') && !t.startsWith('```')) {
          // Indented continuation line of previous list item
          const forceBreak = /^(何故|→|（|\(|※)/.test(t);
          items[items.length - 1].text += (forceBreak ? '\n' : '') + t;
          i++;
        } else {
          break;
        }
      }
      blocks.push({ type: 'list', items });
      continue;
    }

    // Paragraph (join consecutive non-special lines)
    const pLines = [trimmed];
    i++;
    while (i < lines.length) {
      const nt = lines[i].trim();
      if (
        !nt ||
        nt === '<br>' ||
        nt.startsWith('#') ||
        nt.startsWith('>') ||
        nt.startsWith('<div') ||
        nt.startsWith('<span class="demo-badge"') ||
        nt.startsWith('```') ||
        nt.startsWith('|') ||
        /^[-*]\s+/.test(nt) ||
        /^\d+\.\s+/.test(nt)
      ) {
        break;
      }
      pLines.push(nt);
      i++;
    }
    blocks.push({ type: 'paragraph', text: pLines.join('\n') });
  }

  return blocks;
}

function splitTableRow(rowLine) {
  let s = rowLine.trim();
  if (s.startsWith('|')) s = s.slice(1);
  if (s.endsWith('|')) s = s.slice(0, -1);
  return s.split('|').map((c) => c.trim());
}

// =============================================================================
// Native Editable Diagram: state-reduction.svg
// =============================================================================

function addStateReductionDiagram(slide, boxX, boxY, boxW, boxH) {
  // Maintain 1160:516 aspect ratio centered inside (boxX, boxY, boxW, boxH)
  const SVG_W = 1160;
  const SVG_H = 516;
  const scale = Math.min(boxW / SVG_W, boxH / SVG_H);
  const drawW = SVG_W * scale;
  const drawH = SVG_H * scale;
  const ox = boxX + (boxW - drawW) / 2;
  const oy = boxY + (boxH - drawH) / 2;

  const sx = (v) => ox + v * scale;
  const sy = (v) => oy + v * scale;
  const sw = (v) => v * scale;
  const sh = (v) => v * scale;
  const spt = (px) => Math.max(8, Math.round(px * scale * 72 * 0.78 * 10) / 10);

  // Phase labels
  const phases = [
    { x: 225, w: 100, text: '入力' },
    { x: 405, w: 100, text: '変換' },
    { x: 650, w: 200, text: '後続の処理' },
  ];
  for (const p of phases) {
    slide.addText(p.text, {
      x: sx(p.x),
      y: sy(4),
      w: sw(p.w),
      h: sh(32),
      fontFace: THEME.fontSans,
      fontSize: spt(16),
      bold: true,
      color: THEME.textMuted,
      align: 'center',
      valign: 'middle',
      margin: 0,
    });
  }

  // Vertical divider
  slide.addShape('line', {
    x: sx(215),
    y: sy(44),
    w: 0,
    h: sh(452),
    line: { color: THEME.dividerLight, width: 1.2 },
  });

  // Horizontal dashed divider
  slide.addShape('line', {
    x: sx(28),
    y: sy(272),
    w: sw(1104),
    h: 0,
    line: { color: THEME.border, width: 1.5, dashType: 'dash' },
  });

  // ---------------------------------------------------------------------------
  // TOP: 素朴なオブジェクト指向
  // ---------------------------------------------------------------------------
  slide.addText('素朴な\nオブジェクト指向', {
    x: sx(24),
    y: sy(84),
    w: sw(185),
    h: sh(72),
    fontFace: THEME.fontSans,
    fontSize: spt(21),
    bold: true,
    color: THEME.textHeading,
    valign: 'middle',
    margin: 0,
  });

  // "ずっと 8" pill
  slide.addShape('roundRect', {
    x: sx(32),
    y: sy(160),
    w: sw(154),
    h: sh(36),
    rectRadius: 0.5,
    fill: { color: THEME.dangerBg },
    line: { color: THEME.dangerBorder, width: 1.2 },
  });
  slide.addText('ずっと 8', {
    x: sx(32),
    y: sy(160),
    w: sw(154),
    h: sh(36),
    fontFace: THEME.fontSans,
    fontSize: spt(17),
    bold: true,
    color: THEME.dangerFg,
    align: 'center',
    valign: 'middle',
    margin: 0,
  });

  // Wide 8-lane background band
  slide.addShape('roundRect', {
    x: sx(240),
    y: sy(56),
    w: sw(760),
    h: sh(190),
    rectRadius: 0.08,
    fill: { color: THEME.dangerBg, transparency: 50 },
    line: { color: THEME.dangerBg, transparency: 100 },
  });

  // Input count "8"
  slide.addText('8', {
    x: sx(250),
    y: sy(30),
    w: sw(50),
    h: sh(26),
    fontFace: THEME.fontSans,
    fontSize: spt(18),
    bold: true,
    color: THEME.textLead,
    align: 'center',
    valign: 'middle',
    margin: 0,
  });

  // 3 valid solid teal arrows + 5 invalid dashed crimson arrows
  const topY = [74, 96, 118, 140, 162, 184, 206, 228];
  topY.forEach((ly, idx) => {
    const isOk = idx < 3;
    slide.addShape('line', {
      x: sx(250),
      y: sy(ly),
      w: sw(742),
      h: 0,
      line: {
        color: isOk ? THEME.successFg : THEME.dangerLine,
        width: isOk ? 3.2 : 2.6,
        dashType: isOk ? 'solid' : 'dash',
        endArrowType: 'triangle',
      },
    });
  });

  // 3 tall processing boxes with crimson "if" sidebar
  const topBoxes = [
    { x: 560, label: '処理A' },
    { x: 700, label: '処理B' },
    { x: 840, label: '処理C' },
  ];
  for (const b of topBoxes) {
    slide.addShape('roundRect', {
      x: sx(b.x),
      y: sy(62),
      w: sw(108),
      h: sh(178),
      rectRadius: 0.1,
      fill: { color: THEME.surface },
      line: { color: THEME.border, width: 1.5 },
    });
    slide.addShape('rect', {
      x: sx(b.x),
      y: sy(62),
      w: sw(30),
      h: sh(178),
      fill: { color: THEME.dangerFg },
      line: { color: THEME.dangerFg, width: 0 },
    });
    slide.addText('if', {
      x: sx(b.x),
      y: sy(62),
      w: sw(30),
      h: sh(178),
      fontFace: THEME.fontMono,
      fontSize: spt(15),
      bold: true,
      color: 'FFFFFF',
      align: 'center',
      valign: 'middle',
      margin: 0,
    });
    slide.addText(b.label, {
      x: sx(b.x + 30),
      y: sy(62),
      w: sw(78),
      h: sh(178),
      fontFace: THEME.fontSans,
      fontSize: spt(18),
      bold: true,
      color: THEME.textHeading,
      align: 'center',
      valign: 'middle',
      margin: 0,
    });
  }

  // Right Big Number: 8 パターン
  slide.addShape('roundRect', {
    x: sx(1022),
    y: sy(96),
    w: sw(110),
    h: sh(110),
    rectRadius: 0.16,
    fill: { color: THEME.dangerBg },
    line: { color: THEME.dangerBorder, width: 2 },
  });
  slide.addText(
    [
      {
        text: '8',
        options: {
          fontFace: THEME.fontSans,
          fontSize: spt(42),
          bold: true,
          color: THEME.dangerFg,
          breakLine: true,
        },
      },
      {
        text: 'パターン',
        options: {
          fontFace: THEME.fontSans,
          fontSize: spt(15),
          bold: true,
          color: THEME.dangerFg,
        },
      },
    ],
    {
      x: sx(1022),
      y: sy(98),
      w: sw(110),
      h: sh(106),
      align: 'center',
      valign: 'middle',
      margin: 0,
    }
  );

  // ---------------------------------------------------------------------------
  // BOTTOM: 関数型ドメインモデル
  // ---------------------------------------------------------------------------
  slide.addText('関数型\nドメインモデル', {
    x: sx(24),
    y: sy(326),
    w: sw(185),
    h: sh(72),
    fontFace: THEME.fontSans,
    fontSize: spt(21),
    bold: true,
    color: THEME.textHeading,
    valign: 'middle',
    margin: 0,
  });

  // "8 → 3 に縮小" pill
  slide.addShape('roundRect', {
    x: sx(32),
    y: sy(402),
    w: sw(154),
    h: sh(36),
    rectRadius: 0.5,
    fill: { color: THEME.successBg },
    line: { color: THEME.successBorder, width: 1.2 },
  });
  slide.addText('8 → 3 に縮小', {
    x: sx(32),
    y: sy(402),
    w: sw(154),
    h: sh(36),
    fontFace: THEME.fontSans,
    fontSize: spt(16),
    bold: true,
    color: THEME.successFg,
    align: 'center',
    valign: 'middle',
    margin: 0,
  });

  // Wide 8-lane band at input only
  slide.addShape('roundRect', {
    x: sx(240),
    y: sy(302),
    w: sw(128),
    h: sh(190),
    rectRadius: 0.08,
    fill: { color: THEME.dangerBg, transparency: 50 },
    line: { color: THEME.dangerBg, transparency: 100 },
  });

  // Narrow 3-lane band after conversion
  slide.addShape('roundRect', {
    x: sx(524),
    y: sy(302),
    w: sw(476),
    h: sh(80),
    rectRadius: 0.12,
    fill: { color: THEME.successBg, transparency: 15 },
    line: { color: THEME.successBg, transparency: 100 },
  });

  // Count labels "8" and "3"
  slide.addText('8', {
    x: sx(250),
    y: sy(276),
    w: sw(50),
    h: sh(26),
    fontFace: THEME.fontSans,
    fontSize: spt(18),
    bold: true,
    color: THEME.textLead,
    align: 'center',
    valign: 'middle',
    margin: 0,
  });
  slide.addText('3', {
    x: sx(511),
    y: sy(276),
    w: sw(50),
    h: sh(26),
    fontFace: THEME.fontSans,
    fontSize: spt(18),
    bold: true,
    color: THEME.successFg,
    align: 'center',
    valign: 'middle',
    margin: 0,
  });

  // 3 valid lines passing all the way
  [320, 342, 364].forEach((ly) => {
    slide.addShape('line', {
      x: sx(250),
      y: sy(ly),
      w: sw(742),
      h: 0,
      line: {
        color: THEME.successFg,
        width: 3.2,
        endArrowType: 'triangle',
      },
    });
  });

  // 5 invalid lines stopped at funnel wall
  [386, 408, 430, 452, 474].forEach((ly) => {
    slide.addShape('line', {
      x: sx(250),
      y: sy(ly),
      w: sw(118),
      h: 0,
      line: {
        color: THEME.dangerLine,
        width: 2.6,
        dashType: 'dash',
      },
    });
  });

  // Funnel shape (custom geometry / polygon)
  slide.addShape('custGeom', {
    x: sx(368),
    y: sy(298),
    w: sw(156),
    h: sh(204),
    points: [
      { x: 0, y: 0 },
      { x: sw(156), y: sh(4) },
      { x: sw(156), y: sh(84) },
      { x: 0, y: sh(204) },
      { close: true },
    ],
    fill: { color: THEME.brandSurface, transparency: 5 },
    line: { color: THEME.brand, width: 2.2 },
  });

  // Funnel label "型変換"
  slide.addText('型変換', {
    x: sx(398),
    y: sy(322),
    w: sw(96),
    h: sh(40),
    fontFace: THEME.fontSans,
    fontSize: spt(20),
    bold: true,
    color: THEME.brandStrong,
    align: 'center',
    valign: 'middle',
    margin: 0,
  });

  // 5 red × marks inside funnel
  [376, 398, 420, 442, 464].forEach((ly) => {
    slide.addText('×', {
      x: sx(374),
      y: sy(ly),
      w: sw(28),
      h: sh(22),
      fontFace: THEME.fontSans,
      fontSize: spt(17),
      bold: true,
      color: THEME.dangerLine,
      align: 'center',
      valign: 'middle',
      margin: 0,
    });
  });

  // 3 compact processing boxes (no 'if' bar)
  for (const b of topBoxes) {
    slide.addShape('roundRect', {
      x: sx(b.x),
      y: sy(306),
      w: sw(108),
      h: sh(72),
      rectRadius: 0.14,
      fill: { color: THEME.surface },
      line: { color: THEME.successFg, width: 1.8 },
    });
    slide.addText(b.label, {
      x: sx(b.x),
      y: sy(306),
      w: sw(108),
      h: sh(72),
      fontFace: THEME.fontSans,
      fontSize: spt(18),
      bold: true,
      color: THEME.textHeading,
      align: 'center',
      valign: 'middle',
      margin: 0,
    });
  }

  // Right Big Number: 3 パターン
  slide.addShape('roundRect', {
    x: sx(1022),
    y: sy(287),
    w: sw(110),
    h: sh(110),
    rectRadius: 0.16,
    fill: { color: THEME.successBg },
    line: { color: THEME.successFg, width: 2 },
  });
  slide.addText(
    [
      {
        text: '3',
        options: {
          fontFace: THEME.fontSans,
          fontSize: spt(42),
          bold: true,
          color: THEME.successFg,
          breakLine: true,
        },
      },
      {
        text: 'パターン',
        options: {
          fontFace: THEME.fontSans,
          fontSize: spt(15),
          bold: true,
          color: THEME.successFg,
        },
      },
    ],
    {
      x: sx(1022),
      y: sy(289),
      w: sw(110),
      h: sh(106),
      align: 'center',
      valign: 'middle',
      margin: 0,
    }
  );

  // Legend at bottom right
  slide.addShape('line', {
    x: sx(620),
    y: sy(496),
    w: sw(36),
    h: 0,
    line: { color: THEME.successFg, width: 3.2 },
  });
  slide.addText('有効な状態 (3)', {
    x: sx(662),
    y: sy(482),
    w: sw(145),
    h: sh(28),
    fontFace: THEME.fontSans,
    fontSize: spt(14),
    bold: true,
    color: THEME.textLead,
    valign: 'middle',
    margin: 0,
  });
  slide.addShape('line', {
    x: sx(810),
    y: sy(496),
    w: sw(36),
    h: 0,
    line: { color: THEME.dangerLine, width: 2.6, dashType: 'dash' },
  });
  slide.addText('無効な状態 (5)', {
    x: sx(852),
    y: sy(482),
    w: sw(150),
    h: sh(28),
    fontFace: THEME.fontSans,
    fontSize: spt(14),
    bold: true,
    color: THEME.textLead,
    valign: 'middle',
    margin: 0,
  });
}

// =============================================================================
// Native Editable Diagrams: fcis-step1-mixed.svg / step2 / step3
// =============================================================================

function addFcisDiagram(slide, boxX, boxY, boxW, boxH, step) {
  const SVG_W = 1160;
  const SVG_H = 516;
  const scale = Math.min(boxW / SVG_W, boxH / SVG_H);
  const drawW = SVG_W * scale;
  const drawH = SVG_H * scale;
  const ox = boxX + (boxW - drawW) / 2;
  const oy = boxY + (boxH - drawH) / 2;

  const sx = (v) => ox + v * scale;
  const sy = (v) => oy + v * scale;
  const sw = (v) => v * scale;
  const sh = (v) => v * scale;
  const spt = (px) => Math.max(8, Math.round(px * scale * 72 * 0.78 * 10) / 10);

  const STYLES = {
    io: { fill: THEME.dangerBg, border: THEME.dangerBorder, badge: THEME.dangerFg },
    ioStrong: { fill: THEME.dangerBg, border: THEME.dangerFg, badge: THEME.dangerFg },
    ioWhite: { fill: THEME.surface, border: THEME.dangerBorder, badge: THEME.dangerFg },
    mut: { fill: THEME.brandSurface, border: THEME.brand, badge: THEME.brandStrong },
    core: { fill: THEME.successBg, border: THEME.successFg, badge: THEME.successFg },
    coreWhite: { fill: THEME.surface, border: THEME.successFg, badge: THEME.successFg },
  };

  function drawStepCard(y, h, kind, badgeText, titleText, opts = {}) {
    const st = STYLES[kind];
    const x = 252;
    const w = 576;
    slide.addShape('roundRect', {
      x: sx(x),
      y: sy(y),
      w: sw(w),
      h: sh(h),
      rectRadius: 0.16,
      fill: { color: st.fill },
      line: {
        color: st.border,
        width: opts.lineWidth ?? 2.0,
        dashType: opts.dashed ? 'dash' : 'solid',
      },
    });
    slide.addShape('roundRect', {
      x: sx(x + 14),
      y: sy(y + (h - 32) / 2),
      w: sw(108),
      h: sh(32),
      rectRadius: 0.18,
      fill: { color: st.badge },
      line: { type: 'none' },
    });
    slide.addText(badgeText, {
      x: sx(x + 14),
      y: sy(y + (h - 32) / 2),
      w: sw(108),
      h: sh(32),
      fontFace: THEME.fontSans,
      fontSize: spt(15),
      bold: true,
      color: THEME.onBrand,
      align: 'center',
      valign: 'middle',
      margin: 0,
    });
    slide.addText(titleText, {
      x: sx(x + 140),
      y: sy(y),
      w: sw(416),
      h: sh(h),
      fontFace: THEME.fontSans,
      fontSize: spt(21),
      bold: true,
      color: THEME.textHeading,
      align: 'left',
      valign: 'middle',
      margin: 0,
    });
  }

  if (step === 1) {
    // Left execution order axis
    slide.addText('先頭', {
      x: sx(114),
      y: sy(14),
      w: sw(72),
      h: sh(26),
      fontFace: THEME.fontSans,
      fontSize: spt(16),
      bold: true,
      color: THEME.textMuted,
      align: 'center',
      valign: 'middle',
      margin: 0,
    });
    slide.addShape('line', {
      x: sx(150),
      y: sy(48),
      w: 0,
      h: sh(410),
      line: { color: THEME.textMuted, width: 2.2, endArrowType: 'triangle' },
    });
    slide.addText('末尾', {
      x: sx(114),
      y: sy(472),
      w: sw(72),
      h: sh(26),
      fontFace: THEME.fontSans,
      fontSize: spt(16),
      bold: true,
      color: THEME.textMuted,
      align: 'center',
      valign: 'middle',
      margin: 0,
    });

    // Outer container
    slide.addShape('roundRect', {
      x: sx(220),
      y: sy(24),
      w: sw(640),
      h: sh(468),
      rectRadius: 0.06,
      fill: { color: THEME.surfaceAlt },
      line: { color: THEME.border, width: 1.8, dashType: 'dash' },
    });

    drawStepCard(48, 56, 'io', 'I/O', 'DB読込');
    drawStepCard(120, 56, 'core', '判断', '時刻チェック');
    drawStepCard(192, 56, 'io', 'I/O・外界', '現在時刻を取得');
    drawStepCard(264, 56, 'mut', 'mutable', '状態を書き換え');
    drawStepCard(336, 56, 'io', 'I/O', 'DB保存');
    drawStepCard(408, 56, 'core', '判断', '結果メッセージ生成');

    // Minimal Legend on Right
    const legendItems = [
      { y: 184, color: THEME.dangerFg, label: 'I/O・外界依存' },
      { y: 232, color: THEME.brandStrong, label: 'mutable 変更' },
      { y: 280, color: THEME.successFg, label: '純粋な判断' },
    ];
    for (const item of legendItems) {
      slide.addShape('roundRect', {
        x: sx(904),
        y: sy(item.y),
        w: sw(24),
        h: sh(24),
        rectRadius: 0.2,
        fill: { color: item.color },
        line: { type: 'none' },
      });
      slide.addText(item.label, {
        x: sx(938),
        y: sy(item.y - 2),
        w: sw(190),
        h: sh(28),
        fontFace: THEME.fontSans,
        fontSize: spt(17),
        bold: true,
        color: THEME.textPrimary,
        valign: 'middle',
        margin: 0,
      });
    }
    return;
  }

  if (step === 2) {
    // Target zone hints (Top & Bottom)
    slide.addShape('roundRect', {
      x: sx(220),
      y: sy(24),
      w: sw(640),
      h: sh(92),
      rectRadius: 0.1,
      fill: { color: THEME.dangerBg, transparency: 55 },
      line: { color: THEME.dangerBorder, width: 1.6, dashType: 'dash' },
    });
    slide.addShape('roundRect', {
      x: sx(220),
      y: sy(396),
      w: sw(640),
      h: sh(92),
      rectRadius: 0.1,
      fill: { color: THEME.dangerBg, transparency: 55 },
      line: { color: THEME.dangerBorder, width: 1.6, dashType: 'dash' },
    });

    // Move UP indicator
    slide.addShape('line', {
      x: sx(178),
      y: sy(92),
      w: 0,
      h: sh(128),
      line: { color: THEME.dangerFg, width: 3.6, beginArrowType: 'triangle' },
    });
    slide.addShape('roundRect', {
      x: sx(52),
      y: sy(132),
      w: sw(112),
      h: sh(44),
      rectRadius: 0.18,
      fill: { color: THEME.dangerBg },
      line: { color: THEME.dangerBorder, width: 1.6 },
    });
    slide.addText('先頭へ ↑', {
      x: sx(52),
      y: sy(132),
      w: sw(112),
      h: sh(44),
      fontFace: THEME.fontSans,
      fontSize: spt(16),
      bold: true,
      color: THEME.dangerFg,
      align: 'center',
      valign: 'middle',
      margin: 0,
    });

    // Move DOWN indicator
    slide.addShape('line', {
      x: sx(178),
      y: sy(364),
      w: 0,
      h: sh(92),
      line: { color: THEME.dangerFg, width: 3.6, endArrowType: 'triangle' },
    });
    slide.addShape('roundRect', {
      x: sx(52),
      y: sy(388),
      w: sw(112),
      h: sh(44),
      rectRadius: 0.18,
      fill: { color: THEME.dangerBg },
      line: { color: THEME.dangerBorder, width: 1.6 },
    });
    slide.addText('末尾へ ↓', {
      x: sx(52),
      y: sy(388),
      w: sw(112),
      h: sh(44),
      fontFace: THEME.fontSans,
      fontSize: spt(16),
      bold: true,
      color: THEME.dangerFg,
      align: 'center',
      valign: 'middle',
      margin: 0,
    });

    drawStepCard(42, 56, 'ioStrong', 'I/O', 'DB読込', { lineWidth: 2.2 });
    drawStepCard(120, 56, 'core', '判断', '時刻チェック');
    drawStepCard(192, 56, 'ioStrong', 'I/O・外界', '現在時刻を取得', { dashed: true, lineWidth: 2.4 });
    drawStepCard(264, 56, 'mut', 'mutable', '状態を書き換え', { lineWidth: 2.4 });
    drawStepCard(336, 56, 'ioStrong', 'I/O', 'DB保存', { dashed: true, lineWidth: 2.4 });
    drawStepCard(412, 56, 'core', '判断', '結果メッセージ生成');

    // Right conversion cue for mutable -> immutable
    slide.addShape('line', {
      x: sx(836),
      y: sy(292),
      w: sw(50),
      h: 0,
      line: { color: THEME.successFg, width: 3.0, endArrowType: 'triangle' },
    });
    slide.addShape('roundRect', {
      x: sx(896),
      y: sy(264),
      w: sw(224),
      h: sh(56),
      rectRadius: 0.16,
      fill: { color: THEME.successBg },
      line: { color: THEME.successFg, width: 2.0 },
    });
    slide.addText('不変な新しい値を返す', {
      x: sx(896),
      y: sy(264),
      w: sw(224),
      h: sh(56),
      fontFace: THEME.fontSans,
      fontSize: spt(16),
      bold: true,
      color: THEME.successFg,
      align: 'center',
      valign: 'middle',
      margin: 0,
    });
    return;
  }

  // Step 3: Separated Shell / Core / Shell
  // Zone 1 (Top): Imperative Shell
  slide.addShape('roundRect', {
    x: sx(220),
    y: sy(14),
    w: sw(640),
    h: sh(148),
    rectRadius: 0.08,
    fill: { color: THEME.dangerBg, transparency: 45 },
    line: { color: THEME.dangerBorder, width: 2.0 },
  });
  slide.addText('Imperative Shell', {
    x: sx(16),
    y: sy(56),
    w: sw(182),
    h: sh(28),
    fontFace: THEME.fontSans,
    fontSize: spt(18.5),
    bold: true,
    color: THEME.dangerFg,
    align: 'right',
    valign: 'middle',
    margin: 0,
  });
  slide.addText('先頭：入力を集める', {
    x: sx(16),
    y: sy(86),
    w: sw(182),
    h: sh(24),
    fontFace: THEME.fontSans,
    fontSize: spt(15),
    bold: true,
    color: THEME.textMuted,
    align: 'right',
    valign: 'middle',
    margin: 0,
  });
  drawStepCard(28, 54, 'ioWhite', 'I/O', 'DB読込');
  drawStepCard(94, 54, 'ioWhite', 'I/O・外界', '現在時刻を取得');

  // Arrow 1 -> 2
  slide.addShape('line', {
    x: sx(540),
    y: sy(162),
    w: 0,
    h: sh(24),
    line: { color: THEME.textLead, width: 2.6, endArrowType: 'triangle' },
  });

  // Zone 2 (Middle): Functional Core
  slide.addShape('roundRect', {
    x: sx(220),
    y: sy(188),
    w: sw(640),
    h: sh(208),
    rectRadius: 0.08,
    fill: { color: THEME.successBg, transparency: 10 },
    line: { color: THEME.successFg, width: 2.8 },
  });
  slide.addText('Functional Core', {
    x: sx(16),
    y: sy(262),
    w: sw(182),
    h: sh(28),
    fontFace: THEME.fontSans,
    fontSize: spt(20),
    bold: true,
    color: THEME.successFg,
    align: 'right',
    valign: 'middle',
    margin: 0,
  });
  slide.addText('中央：純粋関数', {
    x: sx(16),
    y: sy(294),
    w: sw(182),
    h: sh(24),
    fontFace: THEME.fontSans,
    fontSize: spt(15),
    bold: true,
    color: THEME.textMuted,
    align: 'right',
    valign: 'middle',
    margin: 0,
  });
  drawStepCard(202, 54, 'coreWhite', '判断', '時刻チェック');
  drawStepCard(266, 54, 'coreWhite', '不変値', '新しい値を返す');
  drawStepCard(330, 54, 'coreWhite', '判断', '結果メッセージ生成');

  // Minimal right cue for Core
  slide.addShape('roundRect', {
    x: sx(892),
    y: sy(250),
    w: sw(228),
    h: sh(84),
    rectRadius: 0.14,
    fill: { color: THEME.successBg },
    line: { color: THEME.successFg, width: 2.0 },
  });
  slide.addText('入力 → 出力 だけ', {
    x: sx(892),
    y: sy(260),
    w: sw(228),
    h: sh(30),
    fontFace: THEME.fontSans,
    fontSize: spt(16),
    bold: true,
    color: THEME.successFg,
    align: 'center',
    valign: 'middle',
    margin: 0,
  });
  slide.addText('DB・モック不要で高速', {
    x: sx(892),
    y: sy(292),
    w: sw(228),
    h: sh(28),
    fontFace: THEME.fontSans,
    fontSize: spt(14.5),
    bold: true,
    color: THEME.textMuted,
    align: 'center',
    valign: 'middle',
    margin: 0,
  });

  // Arrow 2 -> 3
  slide.addShape('line', {
    x: sx(540),
    y: sy(396),
    w: 0,
    h: sh(24),
    line: { color: THEME.textLead, width: 2.6, endArrowType: 'triangle' },
  });

  // Zone 3 (Bottom): Imperative Shell
  slide.addShape('roundRect', {
    x: sx(220),
    y: sy(422),
    w: sw(640),
    h: sh(82),
    rectRadius: 0.08,
    fill: { color: THEME.dangerBg, transparency: 45 },
    line: { color: THEME.dangerBorder, width: 2.0 },
  });
  slide.addText('Imperative Shell', {
    x: sx(16),
    y: sy(436),
    w: sw(182),
    h: sh(28),
    fontFace: THEME.fontSans,
    fontSize: spt(18.5),
    bold: true,
    color: THEME.dangerFg,
    align: 'right',
    valign: 'middle',
    margin: 0,
  });
  slide.addText('末尾：結果を反映する', {
    x: sx(16),
    y: sy(466),
    w: sw(182),
    h: sh(24),
    fontFace: THEME.fontSans,
    fontSize: spt(15),
    bold: true,
    color: THEME.textMuted,
    align: 'right',
    valign: 'middle',
    margin: 0,
  });
  drawStepCard(436, 54, 'ioWhite', 'I/O', 'DB保存');
}

// =============================================================================
// Block Height Estimation & Rendering
// =============================================================================

function computeCodeLayout(code, w, opts = {}) {
  const scale = opts.scale ?? 1.0;
  const inCol = opts.inCol ?? false;
  const basePt = (opts.codeFontSize ?? (inCol ? 10.5 : 12.5)) * scale;
  const usablePts = Math.max(60, (w - 0.32) * 72);
  const lines = code.replace(/\r\n/g, '\n').split('\n');

  let maxEms = 1;
  for (const l of lines) {
    maxEms = Math.max(maxEms, visualEmWidth(l) * 1.16);
  }

  let codePt = basePt;
  if (maxEms * codePt > usablePts) {
    codePt = Math.max(7.6, Math.floor((usablePts / maxEms) * 10) / 10);
  }
  codePt = Math.round(codePt * 10) / 10;

  const emsPerLine = usablePts / codePt;
  let wrappedLines = 0;
  for (const l of lines) {
    wrappedLines += Math.max(1, Math.ceil((visualEmWidth(l) * 1.16) / emsPerLine));
  }

  const height = wrappedLines * (codePt / 72) * 1.44 + 0.36;
  return { codePt, height };
}

function estimateBlockHeight(block, w, opts = {}) {
  const scale = opts.scale ?? 1.0;
  const inCol = opts.inCol ?? false;
  const baseBodyPt = Math.round((inCol ? 14.5 : 16.5) * scale * 10) / 10;

  switch (block.type) {
    case 'spacer':
      return 0.14 * scale;

    case 'demo-badge':
      return 0.36 * scale;

    case 'heading': {
      const pt = block.level === 2 ? (inCol ? 14.5 : 17) * scale : 15 * scale;
      const lines = estimateWrappedLines(block.text, w, pt);
      return lines * (pt / 72) * 1.38 + 0.10;
    }

    case 'paragraph': {
      const lines = estimateWrappedLines(block.text, w, baseBodyPt);
      return lines * (baseBodyPt / 72) * 1.44 + 0.08;
    }

    case 'blockquote': {
      const pt = baseBodyPt * 0.92;
      const lines = estimateWrappedLines(block.text, w - 0.35, pt);
      return Math.max(0.46, lines * (pt / 72) * 1.44 + 0.24);
    }

    case 'list': {
      let h = 0.10;
      for (const item of block.items) {
        const pt = item.level > 0 ? baseBodyPt * 0.92 : baseBodyPt;
        const indentW = item.level > 0 ? 0.58 : 0.34;
        const lines = estimateWrappedLines(item.text, w - indentW, pt);
        h += lines * (pt / 72) * 1.48 + 0.08 * scale;
      }
      return h;
    }

    case 'code': {
      return computeCodeLayout(block.code, w, opts).height;
    }

    case 'table': {
      const compact = block.compact || inCol || block.rows.length >= 7;
      const pt = (compact ? 11.5 : 13.5) * scale;
      const colWidths = computeTableColWidths(block, w);
      let h = 0.34 * scale; // header
      for (const row of block.rows) {
        let maxLines = 1;
        row.forEach((cell, idx) => {
          const cw = colWidths[idx] ?? w / row.length;
          const lines = estimateWrappedLines(cell, cw - 0.08, pt);
          if (lines > maxLines) maxLines = lines;
        });
        h += Math.max(0.29, maxLines * (pt / 72) * 1.38 + 0.12);
      }
      return h + 0.06;
    }

    case 'pillars':
      return 3.35 * scale;

    case 'diagram':
      return opts.diagramHeight ?? 4.55;

    case 'columns': {
      const colW = (w - 0.28) / 2;
      const heights = block.columns.map((c) =>
        estimateBlocksHeight(c.blocks, colW, { ...opts, inCol: true })
      );
      return Math.max(...heights, 1.0);
    }

    case 'columns-flow': {
      const arrowW = 1.45;
      const leftW = (w - arrowW - 0.24) * 0.45;
      const rightW = (w - arrowW - 0.24) * 0.55;
      const lh = estimateBlocksHeight(block.columns[0]?.blocks || [], leftW, {
        ...opts,
        inCol: true,
        codeFontSize: 10.2,
      });
      const rh = estimateBlocksHeight(block.columns[2]?.blocks || [], rightW, {
        ...opts,
        inCol: true,
        codeFontSize: 10.2,
      });
      return Math.max(lh, rh, 1.5);
    }

    default:
      return 0.4;
  }
}

function estimateBlocksHeight(blocks, w, opts = {}) {
  const gap = (opts.gap ?? 0.12) * (opts.scale ?? 1.0);
  let total = 0;
  blocks.forEach((b, idx) => {
    total += estimateBlockHeight(b, w, opts);
    if (idx < blocks.length - 1) total += gap;
  });
  return total;
}

function computeTableColWidths(block, totalW) {
  const n = block.headers.length;
  // Heuristic weighting by max cell visual length per column, respecting header width
  const weights = new Array(n).fill(1);
  const allRows = [block.headers, ...block.rows];
  for (let c = 0; c < n; c++) {
    const hdrText = stripTags(convertMath(block.headers[c] || ''));
    let maxLen = Math.max(5.5, visualEmWidth(hdrText) * 1.35);
    for (const r of allRows) {
      const cell = stripTags(convertMath(r[c] || ''));
      for (const seg of cell.split('\n')) {
        maxLen = Math.max(maxLen, visualEmWidth(seg));
      }
    }
    weights[c] = Math.min(34, maxLen);
  }
  const sum = weights.reduce((a, b) => a + b, 0);
  return weights.map((wt) => (wt / sum) * totalW);
}

function renderBlock(slide, block, x, y, w, opts = {}) {
  const scale = opts.scale ?? 1.0;
  const inCol = opts.inCol ?? false;
  const baseBodyPt = Math.round((inCol ? 14.5 : 16.5) * scale * 10) / 10;

  switch (block.type) {
    case 'spacer':
      return y + 0.14 * scale;

    case 'demo-badge': {
      const text = stripTags(block.text);
      const badgePt = Math.round(12.5 * scale * 10) / 10;
      const badgeW = Math.min(w, (visualEmWidth(text) * badgePt) / 72 + 0.58);
      const badgeH = 0.34 * scale;
      slide.addShape('roundRect', {
        x,
        y,
        w: badgeW,
        h: badgeH,
        rectRadius: 0.5,
        fill: { color: THEME.brandStrong },
        line: { color: THEME.brandStrong, width: 0 },
      });
      slide.addText(text, {
        x,
        y,
        w: badgeW,
        h: badgeH,
        fontFace: THEME.fontSans,
        fontSize: badgePt,
        bold: true,
        color: THEME.onBrand,
        align: 'center',
        valign: 'middle',
        margin: 0,
      });
      return y + badgeH + 0.04;
    }

    case 'heading': {
      const pt = Math.round((block.level === 2 ? (inCol ? 14.5 : 17) : 15) * scale * 10) / 10;
      const h = estimateBlockHeight(block, w, opts);
      const runs = parseInlineRuns(block.text, {
        fontSize: pt,
        color: block.level === 2 ? THEME.brandStrong : THEME.codeInlineFg,
        strongColor: THEME.textHeading,
        bold: true,
      });
      slide.addText(runs, {
        x,
        y,
        w,
        h,
        valign: 'top',
        margin: [2, 2, 2, 0],
        lineSpacingMultiple: 1.2,
      });
      return y + h;
    }

    case 'paragraph': {
      const h = estimateBlockHeight(block, w, opts);
      const runs = parseInlineRuns(block.text, {
        fontSize: baseBodyPt,
        color: THEME.textPrimary,
        strongColor: THEME.textStrong,
      });
      slide.addText(runs, {
        x,
        y,
        w,
        h,
        valign: 'top',
        margin: [2, 2, 2, 0],
        lineSpacingMultiple: 1.28,
      });
      return y + h;
    }

    case 'blockquote': {
      const pt = Math.round(baseBodyPt * 0.92 * 10) / 10;
      const h = estimateBlockHeight(block, w, opts);
      // Background rounded box
      slide.addShape('roundRect', {
        x,
        y,
        w,
        h,
        rectRadius: 0.06,
        fill: { color: THEME.brandSurface },
        line: { color: THEME.brandBorder, width: 1 },
      });
      // Left accent bar
      slide.addShape('rect', {
        x,
        y,
        w: 0.08,
        h,
        fill: { color: THEME.brand },
        line: { color: THEME.brand, width: 0 },
      });
      const runs = parseInlineRuns(block.text, {
        fontSize: pt,
        color: THEME.textQuote,
        strongColor: THEME.brandStrong,
      });
      slide.addText(runs, {
        x: x + 0.18,
        y: y + 0.04,
        w: w - 0.28,
        h: h - 0.08,
        valign: 'middle',
        margin: [2, 4, 2, 4],
        lineSpacingMultiple: 1.26,
      });
      return y + h;
    }

    case 'list': {
      const h = estimateBlockHeight(block, w, opts);
      const allRuns = [];
      block.items.forEach((item, idx) => {
        const pt = Math.round((item.level > 0 ? baseBodyPt * 0.92 : baseBodyPt) * 10) / 10;
        const prefix = item.ordered ? `${item.num}. ` : item.level > 0 ? '  ◦ ' : '• ';
        allRuns.push({
          text: prefix,
          options: {
            fontFace: THEME.fontSans,
            fontSize: pt,
            color: THEME.brand,
            bold: true,
            indentLevel: item.level,
            paraSpaceAfter: 4 * scale,
          },
        });
        const itemRuns = parseInlineRuns(item.text, {
          fontSize: pt,
          color: THEME.textPrimary,
          strongColor: THEME.textStrong,
        });
        itemRuns.forEach((r, rIdx) => {
          const isLastRunOfItem = rIdx === itemRuns.length - 1;
          const isLastItem = idx === block.items.length - 1;
          allRuns.push({
            text: r.text,
            options: {
              ...r.options,
              indentLevel: item.level,
              paraSpaceAfter: 4 * scale,
              breakLine: r.options?.breakLine || (isLastRunOfItem && !isLastItem),
            },
          });
        });
      });

      slide.addText(allRuns, {
        x,
        y,
        w,
        h,
        valign: 'top',
        margin: [2, 4, 2, 4],
        lineSpacingMultiple: 1.24,
      });
      return y + h;
    }

    case 'code': {
      const { codePt, height: h } = computeCodeLayout(block.code, w, opts);
      slide.addShape('roundRect', {
        x,
        y,
        w,
        h,
        rectRadius: 0.08,
        fill: { color: THEME.vsBg },
        line: { color: THEME.vsBorder, width: 1 },
      });
      const runs = highlightCodeRuns(block.code, block.lang, codePt);
      slide.addText(runs, {
        x: x + 0.14,
        y: y + 0.10,
        w: w - 0.28,
        h: h - 0.20,
        valign: 'middle',
        margin: [0, 0, 0, 0],
        lineSpacingMultiple: 1.22,
      });
      return y + h;
    }

    case 'table': {
      const compact = block.compact || inCol || block.rows.length >= 7;
      const pt = Math.round((compact ? 11.5 : 13.5) * scale * 10) / 10;
      const colWidths = computeTableColWidths(block, w);
      const tableRows = [];

      // Header row
      tableRows.push(
        block.headers.map((hdr) => ({
          text: parseInlineRuns(hdr, {
            fontSize: pt,
            color: THEME.tableHeadFg,
            strongColor: THEME.tableHeadFg,
            codeColor: 'E5F4F8',
            bold: true,
          }),
          options: {
            fill: { color: THEME.tableHeadBg },
            border: { type: 'solid', color: THEME.tableHeadBorder, pt: 1 },
            valign: 'middle',
            align: 'left',
            margin: [4, 6, 4, 6],
          },
        }))
      );

      // Body rows
      block.rows.forEach((row, rIdx) => {
        const bg = rIdx % 2 === 0 ? THEME.surface : THEME.surfaceAlt;
        tableRows.push(
          row.map((cell) => ({
            text: parseInlineRuns(cell, {
              fontSize: pt,
              color: THEME.textPrimary,
              strongColor: THEME.textStrong,
            }),
            options: {
              fill: { color: bg },
              border: { type: 'solid', color: THEME.border, pt: 1 },
              valign: 'middle',
              align: 'left',
              margin: [compact ? 3 : 5, 6, compact ? 3 : 5, 6],
            },
          }))
        );
      });

      const estH = estimateBlockHeight(block, w, opts);
      slide.addTable(tableRows, {
        x,
        y,
        w,
        colW: colWidths,
        autoPage: false,
      });
      return y + estH;
    }

    case 'pillars': {
      const gapX = 0.24;
      const gapY = 0.22;
      const cardW = (w - gapX) / 2;
      const cardH = 1.52 * scale;
      block.cards.forEach((cardHtml, idx) => {
        const col = idx % 2;
        const row = Math.floor(idx / 2);
        const cx = x + col * (cardW + gapX);
        const cy = y + row * (cardH + gapY);

        // Card container
        slide.addShape('roundRect', {
          x: cx,
          y: cy,
          w: cardW,
          h: cardH,
          rectRadius: 0.08,
          fill: { color: THEME.surface },
          line: { color: THEME.border, width: 1.2 },
          shadow: { type: 'outer', blur: 4, offset: 1, angle: 45, opacity: 0.08, color: '1C1612' },
        });
        // Left terracotta accent bar
        slide.addShape('rect', {
          x: cx,
          y: cy + 0.04,
          w: 0.08,
          h: cardH - 0.08,
          fill: { color: THEME.brand },
          line: { color: THEME.brand, width: 0 },
        });

        // Parse <strong>title</strong><br>description
        const strongM = cardHtml.match(/<strong>([\s\S]*?)<\/strong>\s*(?:<br\s*\/?>)?\s*([\s\S]*)/i);
        const title = strongM ? strongM[1].trim() : '';
        const desc = strongM ? strongM[2].trim() : stripTags(cardHtml);

        const cardRuns = [];
        if (title) {
          cardRuns.push({
            text: title,
            options: {
              fontFace: THEME.fontSans,
              fontSize: Math.round(16.5 * scale * 10) / 10,
              bold: true,
              color: THEME.brandStrong,
              breakLine: true,
              paraSpaceAfter: 6,
            },
          });
        }
        cardRuns.push({
          text: stripTags(desc),
          options: {
            fontFace: THEME.fontSans,
            fontSize: Math.round(14.5 * scale * 10) / 10,
            color: THEME.textPrimary,
          },
        });

        slide.addText(cardRuns, {
          x: cx + 0.22,
          y: cy + 0.12,
          w: cardW - 0.34,
          h: cardH - 0.24,
          valign: 'middle',
          margin: [2, 2, 2, 2],
          lineSpacingMultiple: 1.25,
        });
      });

      return y + cardH * 2 + gapY;
    }

    case 'diagram': {
      const h = opts.diagramHeight ?? 4.55;
      if (block.src.includes('state-reduction.svg')) {
        addStateReductionDiagram(slide, x, y, w, h);
      } else if (block.src.includes('fcis-step1-mixed.svg')) {
        addFcisDiagram(slide, x, y, w, h, 1);
      } else if (block.src.includes('fcis-step2-extract.svg')) {
        addFcisDiagram(slide, x, y, w, h, 2);
      } else if (block.src.includes('fcis-step3-separated.svg')) {
        addFcisDiagram(slide, x, y, w, h, 3);
      }
      return y + h;
    }

    case 'columns': {
      const gap = 0.28;
      const colW = (w - gap) / 2;
      let maxEndY = y;
      block.columns.slice(0, 2).forEach((col, idx) => {
        const cx = x + idx * (colW + gap);
        let cy = y;
        col.blocks.forEach((b) => {
          cy = renderBlock(slide, b, cx, cy, colW, { ...opts, inCol: true });
          cy += 0.10 * scale;
        });
        if (cy > maxEndY) maxEndY = cy;
      });
      return maxEndY;
    }

    case 'columns-flow': {
      const arrowW = 1.45;
      const gap = 0.12;
      const leftW = (w - arrowW - gap * 2) * 0.45;
      const rightW = (w - arrowW - gap * 2) * 0.55;
      const leftX = x;
      const arrowX = leftX + leftW + gap;
      const rightX = arrowX + arrowW + gap;

      let leftEnd = y;
      (block.columns[0]?.blocks || []).forEach((b) => {
        leftEnd = renderBlock(slide, b, leftX, leftEnd, leftW, {
          ...opts,
          inCol: true,
          codeFontSize: 10.2,
        });
        leftEnd += 0.08 * scale;
      });

      let rightEnd = y;
      (block.columns[2]?.blocks || []).forEach((b) => {
        rightEnd = renderBlock(slide, b, rightX, rightEnd, rightW, {
          ...opts,
          inCol: true,
          codeFontSize: 10.2,
        });
        rightEnd += 0.08 * scale;
      });

      const maxEnd = Math.max(leftEnd, rightEnd);
      const midY = y + (maxEnd - y) / 2;

      // Render arrow column (.flow-arrow)
      const arrowRaw = block.columns[1]?.raw || '';
      const codeM = arrowRaw.match(/<code>([\s\S]*?)<\/code>/i);
      if (codeM) {
        const cmdText = codeM[1].trim();
        slide.addShape('roundRect', {
          x: arrowX,
          y: midY - 0.54,
          w: arrowW,
          h: 0.32,
          rectRadius: 0.15,
          fill: { color: THEME.codeInlineBg },
          line: { color: 'BFD8D2', width: 1 },
        });
        slide.addText(cmdText, {
          x: arrowX,
          y: midY - 0.54,
          w: arrowW,
          h: 0.32,
          fontFace: THEME.fontMono,
          fontSize: 9.5,
          bold: true,
          color: THEME.codeInlineFg,
          align: 'center',
          valign: 'middle',
          margin: 0,
        });
      }

      slide.addShape('rightArrow', {
        x: arrowX + (arrowW - 0.72) / 2,
        y: midY - 0.08,
        w: 0.72,
        h: 0.34,
        fill: { color: THEME.brand },
        line: { color: THEME.brand, width: 0 },
      });

      return maxEnd;
    }

    default:
      return y;
  }
}

// =============================================================================
// Slide Builders (Lead & Standard)
// =============================================================================

function buildLeadSlide(pptx, slideData, footerText) {
  const slide = pptx.addSlide();
  slide.background = { color: THEME.canvas };

  // Top & bottom brand bars
  slide.addShape('rect', {
    x: 0,
    y: 0,
    w: SLIDE_W,
    h: 0.11,
    fill: { color: THEME.brand },
    line: { color: THEME.brand, width: 0 },
  });
  slide.addShape('rect', {
    x: 0,
    y: SLIDE_H - 0.05,
    w: SLIDE_W,
    h: 0.05,
    fill: { color: THEME.brandBorder },
    line: { color: THEME.brandBorder, width: 0 },
  });

  // Subtle decorative corner accent
  slide.addShape('rect', {
    x: 0,
    y: 0.11,
    w: SLIDE_W,
    h: SLIDE_H - 0.16,
    fill: { color: THEME.brandSurface, transparency: 72 },
    line: { color: THEME.brandSurface, transparency: 100 },
  });

  const h1 = slideData.blocks.find((b) => b.type === 'heading' && b.level === 1);
  const paras = slideData.blocks.filter((b) => b.type === 'paragraph');

  if (h1) {
    slide.addText(
      parseInlineRuns(h1.text, {
        fontSize: 34,
        color: THEME.textHeading,
        strongColor: THEME.brand,
        bold: true,
      }),
      {
        x: 0.7,
        y: 2.05,
        w: SLIDE_W - 1.4,
        h: 1.35,
        align: 'center',
        valign: 'middle',
        lineSpacingMultiple: 1.2,
      }
    );
  }

  // Terracotta pill divider under title
  slide.addShape('roundRect', {
    x: (SLIDE_W - 0.95) / 2,
    y: 3.52,
    w: 0.95,
    h: 0.07,
    rectRadius: 0.5,
    fill: { color: THEME.brand },
    line: { color: THEME.brand, width: 0 },
  });

  if (paras[0]) {
    slide.addText(
      parseInlineRuns(paras[0].text, {
        fontSize: 19,
        color: THEME.textLead,
        strongColor: THEME.textStrong,
      }),
      {
        x: 0.9,
        y: 3.88,
        w: SLIDE_W - 1.8,
        h: 0.85,
        align: 'center',
        valign: 'middle',
      }
    );
  }

  if (paras[1]) {
    slide.addText(
      parseInlineRuns(paras[1].text, {
        fontSize: 17,
        color: THEME.textMuted,
        strongColor: THEME.textLead,
        bold: true,
      }),
      {
        x: 1.0,
        y: 4.95,
        w: SLIDE_W - 2.0,
        h: 0.5,
        align: 'center',
        valign: 'middle',
      }
    );
  }

  if (footerText) {
    slide.addText(footerText, {
      x: MARGIN_X,
      y: 7.06,
      w: CONTENT_W - 1.0,
      h: 0.28,
      fontFace: THEME.fontSans,
      fontSize: 10,
      color: THEME.textMuted,
      valign: 'middle',
      margin: 0,
    });
  }
}

function buildContentSlide(pptx, slideData, pageNum, footerText) {
  const slide = pptx.addSlide();
  slide.background = { color: THEME.canvas };

  // Top terracotta accent bar
  slide.addShape('rect', {
    x: 0,
    y: 0,
    w: SLIDE_W,
    h: 0.065,
    fill: { color: THEME.brand },
    line: { color: THEME.brand, width: 0 },
  });

  // Extract H1
  const h1Idx = slideData.blocks.findIndex((b) => b.type === 'heading' && b.level === 1);
  let bodyBlocks = slideData.blocks;
  if (h1Idx !== -1) {
    const h1 = slideData.blocks[h1Idx];
    bodyBlocks = slideData.blocks.filter((_, idx) => idx !== h1Idx);

    const titlePlain = stripTags(h1.text);
    const titleSize = visualEmWidth(titlePlain) > 34 ? 22 : 24.5;
    slide.addText(
      parseInlineRuns(h1.text, {
        fontSize: titleSize,
        color: THEME.textHeading,
        strongColor: THEME.brand,
        bold: true,
      }),
      {
        x: MARGIN_X,
        y: 0.18,
        w: CONTENT_W,
        h: 0.62,
        valign: 'middle',
        margin: [0, 0, 2, 0],
      }
    );

    // Bottom terracotta underline
    slide.addShape('line', {
      x: MARGIN_X,
      y: 0.84,
      w: CONTENT_W,
      h: 0,
      line: { color: THEME.brand, width: 2.2 },
    });
  }

  // Compute adaptive scale so content always fits cleanly above the footer
  const availableH = CONTENT_BOTTOM - CONTENT_TOP;
  const hasDiagram = bodyBlocks.some((b) => b.type === 'diagram');
  let diagramHeight = 4.65;
  if (hasDiagram) {
    const nonDiagramH = estimateBlocksHeight(
      bodyBlocks.filter((b) => b.type !== 'diagram'),
      CONTENT_W,
      { scale: 1.0 }
    );
    diagramHeight = Math.min(5.1, Math.max(3.6, availableH - nonDiagramH - 0.22));
  }

  let scale = 1.0;
  let estH = estimateBlocksHeight(bodyBlocks, CONTENT_W, { scale, diagramHeight });
  while (estH > availableH && scale > 0.72) {
    scale = Math.round((scale - 0.04) * 100) / 100;
    estH = estimateBlocksHeight(bodyBlocks, CONTENT_W, { scale, diagramHeight });
  }

  let curY = CONTENT_TOP;
  const gap = 0.12 * scale;
  bodyBlocks.forEach((block) => {
    curY = renderBlock(slide, block, MARGIN_X, curY, CONTENT_W, {
      scale,
      diagramHeight,
    });
    curY += gap;
  });

  // Footer & Page Number
  if (footerText) {
    slide.addText(footerText, {
      x: MARGIN_X,
      y: 7.08,
      w: CONTENT_W - 1.2,
      h: 0.28,
      fontFace: THEME.fontSans,
      fontSize: 10,
      color: THEME.textMuted,
      valign: 'middle',
      margin: 0,
    });
  }

  if (slideData.directives.paginate !== 'false') {
    slide.addText(String(pageNum), {
      x: SLIDE_W - MARGIN_X - 0.8,
      y: 7.08,
      w: 0.8,
      h: 0.28,
      fontFace: THEME.fontSans,
      fontSize: 11,
      bold: true,
      color: THEME.textMuted,
      align: 'right',
      valign: 'middle',
      margin: 0,
    });
  }
}

// =============================================================================
// Main Entrypoint
// =============================================================================

async function main() {
  const inputPath = path.resolve(process.argv[2] || 'slides/deck.md');
  const outputPath = path.resolve(process.argv[3] || 'dist/slides-editable.pptx');

  const markdown = fs.readFileSync(inputPath, 'utf8');
  const { frontmatter, slides } = parseMarpDeck(markdown);
  const footerText = frontmatter.footer || '';

  const pptx = new PptxGenJS();
  pptx.layout = 'LAYOUT_WIDE';
  pptx.author = 'ta-mori';
  pptx.title = '娘よ、親に向かってなんだそのオプショナル型は';
  pptx.subject = '関数型ドメインモデリング（テックカンフ 2026 冬）';
  pptx.lang = 'ja-JP';

  slides.forEach((slideData, idx) => {
    const pageNum = idx + 1;
    if (slideData.directives.class === 'lead') {
      buildLeadSlide(pptx, slideData, footerText);
    } else {
      buildContentSlide(pptx, slideData, pageNum, footerText);
    }
  });

  fs.mkdirSync(path.dirname(outputPath), { recursive: true });
  await pptx.writeFile({ fileName: outputPath });
  console.log(`Generated editable PPTX (${slides.length} slides): ${outputPath}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
