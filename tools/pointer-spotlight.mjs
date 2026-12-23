/**
 * Interactive Laser Pointer & Hover Element Highlight for Marp HTML presentations.
 *
 * Features:
 *   - Optical red laser dot with smooth fading motion trail & click pulse ripple.
 *   - Automatically highlights the slide element currently under the cursor
 *     (table rows, code lines, list items, cards, callouts, subheadings, paragraphs, diagrams).
 *   - Temporarily brings dimmed past/inactive spotlight items back to full clarity while hovered.
 *   - Keyboard toggles (non-conflicting with Marp Bespoke shortcuts):
 *       L : toggle laser pointer
 *       H : toggle hover element highlight
 *   - Automatically disabled in Marp overview / presenter / print views and over OSC controls.
 */

export function buildPointerSpotlightCss() {
  return `
/* === Interactive Laser Pointer & Hover Element Highlight === */
@media screen {
  body.marp-laser-active:not([data-bespoke-view="overview"]):not([data-bespoke-view="presenter"]):not([data-bespoke-view="next"]) {
    cursor: none !important;
  }
  body.marp-laser-active:not([data-bespoke-view="overview"]):not([data-bespoke-view="presenter"]):not([data-bespoke-view="next"]) * {
    cursor: none !important;
  }
  body.marp-laser-active .bespoke-marp-osc,
  body.marp-laser-active .bespoke-marp-osc * {
    cursor: pointer !important;
  }

  .marp-laser-canvas {
    position: fixed;
    inset: 0;
    width: 100vw;
    height: 100vh;
    pointer-events: none;
    z-index: 99998;
  }

  .marp-laser-dot {
    position: fixed;
    top: 0;
    left: 0;
    width: 16px;
    height: 16px;
    margin-left: -8px;
    margin-top: -8px;
    border-radius: 50%;
    pointer-events: none;
    z-index: 99999;
    opacity: 0;
    background: radial-gradient(circle, #ffffff 0%, #ff5a52 38%, #e61919 72%, rgba(230, 25, 25, 0) 100%);
    box-shadow:
      0 0 8px 3px rgba(255, 36, 36, 0.85),
      0 0 22px 8px rgba(255, 36, 36, 0.36);
    will-change: transform, opacity;
    transition: opacity 120ms ease;
  }
  .marp-laser-dot.is-visible {
    opacity: 1;
  }

  .marp-pointer-toast {
    position: fixed;
    top: 18px;
    right: 22px;
    padding: 8px 14px;
    border-radius: 999px;
    background: rgba(24, 18, 16, 0.86);
    color: #fffdf9;
    font-family: 'BIZ UDPGothic', 'Noto Sans JP', sans-serif;
    font-size: 13px;
    font-weight: 700;
    letter-spacing: 0.02em;
    pointer-events: none;
    z-index: 100000;
    opacity: 0;
    transform: translateY(-6px);
    transition: opacity 180ms ease, transform 180ms ease;
    box-shadow: 0 4px 16px rgba(0, 0, 0, 0.25);
  }
  .marp-pointer-toast.is-visible {
    opacity: 1;
    transform: translateY(0);
  }

  /* Hide overlay elements in overview / presenter / next views */
  body[data-bespoke-view="overview"] .marp-laser-canvas,
  body[data-bespoke-view="overview"] .marp-laser-dot,
  body[data-bespoke-view="presenter"] .marp-laser-canvas,
  body[data-bespoke-view="presenter"] .marp-laser-dot,
  body[data-bespoke-view="next"] .marp-laser-canvas,
  body[data-bespoke-view="next"] .marp-laser-dot {
    display: none !important;
  }

  /* === Hover Element Highlight Styles === */
  /* Bring dimmed ancestors back to full opacity when hovering inside them */
  [data-pointer-hover-ancestor="true"] {
    opacity: 1 !important;
  }

  /* List items */
  li[data-pointer-hover="true"] {
    opacity: 1 !important;
    background-color: rgba(230, 138, 69, 0.14);
    border-radius: 6px;
    box-shadow: -5px 0 0 var(--color-brand);
    transition: background-color 140ms ease, box-shadow 140ms ease, opacity 140ms ease;
  }

  /* Table rows */
  tbody tr[data-pointer-hover="true"] {
    opacity: 1 !important;
    background-color: rgba(230, 138, 69, 0.22) !important;
    transition: background-color 140ms ease, opacity 140ms ease;
  }
  tbody tr[data-pointer-hover="true"] td:first-child {
    box-shadow: inset 5px 0 0 var(--color-brand);
  }
  section.focus-last-col tbody tr[data-pointer-hover="true"] td:last-child {
    background-color: #f6d8bd;
  }
  table:has(tbody tr[data-pointer-hover="true"]) tbody tr:not([data-pointer-hover="true"]):not([data-bespoke-marp-current-fragment="current"]) {
    opacity: 0.45;
    transition: opacity 160ms ease;
  }

  /* Code block lines */
  :is(pre, marp-pre).has-code-lines .code-line[data-pointer-hover="true"] {
    opacity: 1 !important;
    background-color: rgba(255, 196, 128, 0.24) !important;
    border-left-color: #ff6b4a !important;
    box-shadow: 0 0 0 1px rgba(255, 138, 101, 0.32);
  }

  /* Cards */
  .pillar-card[data-pointer-hover="true"],
  .metric-card[data-pointer-hover="true"] {
    opacity: 1 !important;
    border-color: var(--color-brand) !important;
    box-shadow: 0 8px 22px rgba(207, 74, 36, 0.24) !important;
    transform: translateY(-2px);
    transition: transform 140ms ease, box-shadow 140ms ease, border-color 140ms ease, opacity 140ms ease;
  }

  /* Callouts */
  blockquote[data-pointer-hover="true"] {
    opacity: 1 !important;
    box-shadow: inset 3px 0 0 var(--color-brand-strong), 0 4px 16px rgba(207, 74, 36, 0.18);
    transition: box-shadow 140ms ease, opacity 140ms ease;
  }

  /* Paragraphs & subheadings */
  p[data-pointer-hover="true"],
  h2[data-pointer-hover="true"] {
    opacity: 1 !important;
    background-color: rgba(230, 138, 69, 0.13);
    border-radius: 6px;
    box-shadow: -4px 0 0 var(--color-brand);
    transition: background-color 140ms ease, box-shadow 140ms ease, opacity 140ms ease;
  }

  /* Diagrams */
  .diagram[data-pointer-hover="true"] {
    opacity: 1 !important;
    outline: 2px solid rgba(207, 74, 36, 0.42);
    outline-offset: 6px;
    border-radius: 12px;
    transition: outline-color 140ms ease, opacity 140ms ease;
  }
}

@media print {
  .marp-laser-canvas,
  .marp-laser-dot,
  .marp-pointer-toast {
    display: none !important;
  }
}

@media (prefers-reduced-motion: reduce) {
  .pillar-card[data-pointer-hover="true"],
  .metric-card[data-pointer-hover="true"] {
    transform: none;
  }
}
`;
}

export function buildPointerSpotlightScript(options = {}) {
  const cfg = {
    laser: options.laser !== false,
    hoverHighlight: options.hoverHighlight !== false,
    trail: options.trail !== false,
  };

  const configJson = JSON.stringify(cfg);

  return `<script data-marp-pointer-spotlight="true">
(function () {
  if (window.__marpPointerSpotlightInit) return;
  window.__marpPointerSpotlightInit = true;

  var cfg = ${configJson};
  var state = {
    laser: !!cfg.laser,
    hoverHighlight: !!cfg.hoverHighlight,
    trail: !!cfg.trail,
    visible: false,
    x: -100,
    y: -100,
    points: [],
    pulses: [],
    rafId: 0,
    hoveredEl: null,
    hoveredAncestors: []
  };

  var TRAIL_MS = 220;
  var PULSE_MS = 380;
  var HOVER_SELECTOR = [
    '.code-line',
    'tbody tr',
    '.pillar-card',
    '.metric-card',
    'li',
    'blockquote',
    'h2',
    'p',
    '.diagram'
  ].join(', ');

  function isPresentationView() {
    var view = document.body.getAttribute('data-bespoke-view') || '';
    return view === '' || view === 'normal';
  }

  function isOverOsc(target) {
    return !!(target && target.closest && target.closest('.bespoke-marp-osc'));
  }

  var canvas = document.createElement('canvas');
  canvas.className = 'marp-laser-canvas';
  var ctx = canvas.getContext('2d');

  var dot = document.createElement('div');
  dot.className = 'marp-laser-dot';

  var toast = document.createElement('div');
  toast.className = 'marp-pointer-toast';
  var toastTimer = 0;

  function mount() {
    if (!document.body) return;
    document.body.appendChild(canvas);
    document.body.appendChild(dot);
    document.body.appendChild(toast);
    resizeCanvas();
    syncBodyClass();
  }

  function resizeCanvas() {
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(window.innerWidth * dpr);
    canvas.height = Math.floor(window.innerHeight * dpr);
    if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function syncBodyClass() {
    if (!document.body) return;
    var active = state.laser && isPresentationView();
    document.body.classList.toggle('marp-laser-active', active);
    if (!active) {
      dot.classList.remove('is-visible');
      state.points.length = 0;
      state.pulses.length = 0;
      clearCanvas();
    }
  }

  function clearCanvas() {
    if (ctx) {
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    }
  }

  function showToast(message) {
    toast.textContent = message;
    toast.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toast.classList.remove('is-visible');
    }, 1300);
  }

  function clearHover() {
    if (state.hoveredEl) {
      state.hoveredEl.removeAttribute('data-pointer-hover');
      state.hoveredEl = null;
    }
    for (var i = 0; i < state.hoveredAncestors.length; i++) {
      state.hoveredAncestors[i].removeAttribute('data-pointer-hover-ancestor');
    }
    state.hoveredAncestors.length = 0;
  }

  function findHighlightTarget(el) {
    if (!el || !el.closest) return null;
    var section = el.closest('section');
    if (!section || section.classList.contains('lead')) return null;

    var candidate = el.closest(HOVER_SELECTOR);
    if (!candidate || !section.contains(candidate)) return null;

    // Skip hidden/inactive fragments (unless it's a visible table spotlight row)
    var fragOwner = candidate.closest('[data-bespoke-marp-fragment="inactive"]');
    if (fragOwner && !(fragOwner.tagName === 'TR' && fragOwner.closest('table.spotlight-table'))) {
      return null;
    }

    // Skip standalone demo badge paragraphs or empty spacer paragraphs
    if (candidate.tagName === 'P') {
      if (candidate.querySelector('.demo-badge') || !candidate.textContent.trim()) {
        return null;
      }
      // If paragraph is inside a blockquote, card, or list item, prefer that container
      var container = candidate.closest('blockquote, .pillar-card, .metric-card, li');
      if (container && section.contains(container)) {
        candidate = container;
      }
    }

    // Skip decorative arrow/icon-only paragraphs
    if (candidate.closest('.flow-arrow')) return null;

    return candidate;
  }

  function updateHover(target) {
    if (!state.hoverHighlight || !isPresentationView() || isOverOsc(target)) {
      clearHover();
      return;
    }

    var next = findHighlightTarget(target);
    if (next === state.hoveredEl) return;

    clearHover();
    if (!next) return;

    next.setAttribute('data-pointer-hover', 'true');
    state.hoveredEl = next;

    // Ensure dimmed parent spotlight items or spotlight tables stay legible while hovering inside them
    var parent = next.parentElement;
    while (parent && parent.tagName !== 'SECTION') {
      if (
        parent.hasAttribute('data-spotlight-item') ||
        (parent.tagName === 'TABLE' && parent.classList.contains('spotlight-table'))
      ) {
        parent.setAttribute('data-pointer-hover-ancestor', 'true');
        state.hoveredAncestors.push(parent);
      }
      parent = parent.parentElement;
    }
  }

  function scheduleRender() {
    if (!state.rafId) {
      state.rafId = requestAnimationFrame(renderFrame);
    }
  }

  function renderFrame(now) {
    state.rafId = 0;
    if (!ctx) return;
    clearCanvas();

    if (!state.laser || !isPresentationView()) {
      state.points.length = 0;
      state.pulses.length = 0;
      return;
    }

    // Prune expired trail points
    while (state.points.length > 0 && now - state.points[0].t > TRAIL_MS) {
      state.points.shift();
    }

    // Draw smooth red laser trail
    if (state.trail && state.points.length > 1) {
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      for (var i = 1; i < state.points.length; i++) {
        var p0 = state.points[i - 1];
        var p1 = state.points[i];
        var age = (now - p1.t) / TRAIL_MS;
        var alpha = Math.max(0, 1 - age);
        var width = 2 + alpha * 6.5;

        ctx.beginPath();
        ctx.moveTo(p0.x, p0.y);
        ctx.lineTo(p1.x, p1.y);
        ctx.strokeStyle = 'rgba(255, 42, 36, ' + (alpha * 0.42).toFixed(3) + ')';
        ctx.lineWidth = width;
        ctx.stroke();
      }
    }

    // Draw click pulse ripples
    for (var j = state.pulses.length - 1; j >= 0; j--) {
      var pulse = state.pulses[j];
      var progress = (now - pulse.t) / PULSE_MS;
      if (progress >= 1) {
        state.pulses.splice(j, 1);
        continue;
      }
      var radius = 10 + progress * 30;
      var pAlpha = (1 - progress) * 0.72;
      ctx.beginPath();
      ctx.arc(pulse.x, pulse.y, radius, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(255, 48, 36, ' + pAlpha.toFixed(3) + ')';
      ctx.lineWidth = 3 * (1 - progress * 0.6);
      ctx.stroke();
    }

    if (state.points.length > 0 || state.pulses.length > 0) {
      scheduleRender();
    }
  }

  document.addEventListener('pointermove', function (e) {
    if (e.pointerType === 'touch') return;
    state.x = e.clientX;
    state.y = e.clientY;

    var overOsc = isOverOsc(e.target);
    if (state.laser && isPresentationView() && !overOsc) {
      dot.style.transform = 'translate3d(' + e.clientX + 'px, ' + e.clientY + 'px, 0)';
      dot.classList.add('is-visible');
      state.visible = true;
      if (state.trail) {
        state.points.push({ x: e.clientX, y: e.clientY, t: performance.now() });
        if (state.points.length > 36) state.points.shift();
        scheduleRender();
      }
    } else {
      dot.classList.remove('is-visible');
      state.visible = false;
    }

    updateHover(e.target);
  }, { passive: true });

  document.addEventListener('pointerdown', function (e) {
    if (e.pointerType === 'touch' || e.button !== 0) return;
    if (!state.laser || !isPresentationView() || isOverOsc(e.target)) return;
    state.pulses.push({ x: e.clientX, y: e.clientY, t: performance.now() });
    scheduleRender();
  }, { passive: true });

  document.addEventListener('pointerleave', function () {
    dot.classList.remove('is-visible');
    state.visible = false;
    clearHover();
  });

  window.addEventListener('blur', function () {
    dot.classList.remove('is-visible');
    state.visible = false;
    clearHover();
  });

  window.addEventListener('resize', resizeCanvas);

  // Clear stale hover state when changing slides or fragments via keyboard
  document.addEventListener('keydown', function (e) {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    var tag = e.target && e.target.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || (e.target && e.target.isContentEditable)) return;

    var key = (e.key || '').toLowerCase();
    if (key === 'l') {
      state.laser = !state.laser;
      syncBodyClass();
      showToast(state.laser ? '🔴 レーザーポインタ: ON (L)' : 'レーザーポインタ: OFF (L)');
      return;
    }
    if (key === 'h') {
      state.hoverHighlight = !state.hoverHighlight;
      if (!state.hoverHighlight) clearHover();
      showToast(state.hoverHighlight ? '✨ 要素ホバー強調: ON (H)' : '要素ホバー強調: OFF (H)');
      return;
    }

    // Re-evaluate view mode / clear hover on navigation keys
    setTimeout(function () {
      syncBodyClass();
      clearHover();
    }, 0);
  });

  // Watch body[data-bespoke-view] changes (e.g. toggling overview / presenter view)
  function startObserver() {
    if (!document.body || typeof MutationObserver === 'undefined') return;
    var obs = new MutationObserver(function () {
      syncBodyClass();
      if (!isPresentationView()) clearHover();
    });
    obs.observe(document.body, { attributes: true, attributeFilter: ['data-bespoke-view'] });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () {
      mount();
      startObserver();
    });
  } else {
    mount();
    startObserver();
  }
})();
</script>`;
}
