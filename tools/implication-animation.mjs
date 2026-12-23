/**
 * Generates inline animated SVGs + CSS for Slide 15 ("「ならば」は関数で表せる"):
 *   1. Implication as a Function (`implication-function.svg`):
 *      - Initial (Step 1): Input pair「かつ」(`入眠のみ記録` + `起床時刻`) and center function
 *                          `ならば / 起床を記録する` are presented.
 *      - Fragment 1 (Step 2): The input arrow draws into the function, the function illuminates,
 *                             and the two output paths branch smoothly into `記録完了` (teal)
 *                             「または」 `時刻逆転` (crimson).
 *   2. Function Composition (`function-composition.svg`):
 *      - Entry (when diagram fragment becomes active): `記録完了` -> `睡眠時間` -> `表示文字列`
 *        chains smoothly left-to-right with staggered arrow draw-in.
 *      - Next Fragment (Compose step): The terracotta composed arc (`2つをつないだ関数`) draws
 *        smoothly from `記録完了` directly to `表示文字列`, while the intermediate `睡眠時間`
 *        softly recedes so `A → C` pops out intuitively.
 */

export function buildImplicationAnimatedHtml() {
  return `<div class="imp-stage" role="img" aria-label="入眠のみ記録かつ起床時刻から関数「起床を記録する（ならば）」を経て、記録完了または時刻逆転へ分岐するアニメーション図">
  <span class="imp-trigger" data-imp-step="2"></span>
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1160 188" width="1160" height="188">
    <defs>
      <marker id="imp-arr-ink" viewBox="0 0 10 10" refX="7.5" refY="5" markerWidth="5.2" markerHeight="5.2" orient="auto">
        <path d="M 1 1.5 L 8.5 5 L 1 8.5 z" fill="#463a33"/>
      </marker>
      <marker id="imp-arr-teal" viewBox="0 0 10 10" refX="7.5" refY="5" markerWidth="5.2" markerHeight="5.2" orient="auto">
        <path d="M 1 1.5 L 8.5 5 L 1 8.5 z" fill="#086278"/>
      </marker>
      <marker id="imp-arr-red" viewBox="0 0 10 10" refX="7.5" refY="5" markerWidth="5.2" markerHeight="5.2" orient="auto">
        <path d="M 1 1.5 L 8.5 5 L 1 8.5 z" fill="#b42318"/>
      </marker>
    </defs>

    <rect width="1160" height="188" fill="#fffdf9"/>

    <g class="imp-sans">
      <!-- Left Input Pair enclosed as one 「かつ」 group -->
      <g class="imp-input-group">
        <rect x="24" y="8" width="286" height="172" rx="18" fill="#f9f5ef" stroke="#8c7d73" stroke-width="2"/>

        <rect x="42" y="20" width="250" height="80" rx="12" fill="#fdf2e9" stroke="#cf4a24" stroke-width="2.2"/>
        <text x="167" y="45" text-anchor="middle" font-size="16.5" font-weight="800" fill="#b03a18">入眠のみ記録</text>
        <rect x="64" y="55" width="206" height="34" rx="8" fill="#ffffff" stroke="#e0a986" stroke-width="1.8"/>
        <text x="167" y="77.5" text-anchor="middle" font-size="14.5" font-weight="800" fill="#463a33">入眠時刻</text>

        <text x="167" y="118" text-anchor="middle" font-size="13.5" font-weight="800" fill="#463a33">かつ</text>

        <rect x="42" y="126" width="250" height="42" rx="12" fill="#ffffff" stroke="#8c7d73" stroke-width="2"/>
        <text x="167" y="153" text-anchor="middle" font-size="17" font-weight="800" fill="#463a33">起床時刻</text>
      </g>

      <!-- Single straight arrow from 「かつ」 group into function -->
      <path class="imp-in-arrow" pathLength="100" d="M 312 94 L 434 94" fill="none" stroke="#463a33" stroke-width="3.2" marker-end="url(#imp-arr-ink)"/>

      <!-- Center Function Node with 「ならば」 label -->
      <g class="imp-fn-node">
        <rect class="imp-fn-bg" x="444" y="50" width="252" height="88" rx="44" fill="#ffffff" stroke="#cf4a24" stroke-width="2.4"/>
        <text x="570" y="78" text-anchor="middle" font-size="14" font-weight="800" fill="#cf4a24">ならば</text>
        <text x="570" y="110" text-anchor="middle" font-size="19.5" font-weight="800" fill="#181210">起床を記録する</text>
      </g>

      <!-- Diverging arrows out of function (= または) -->
      <path class="imp-out-ok" pathLength="100" d="M 696 94 C 766 94, 778 56, 854 56" fill="none" stroke="#086278" stroke-width="3.2" stroke-linecap="round" marker-end="url(#imp-arr-teal)"/>
      <path class="imp-out-ng" d="M 696 94 C 766 94, 778 146, 854 146" fill="none" stroke="#b42318" stroke-width="3" stroke-dasharray="6 4" stroke-linecap="round" marker-end="url(#imp-arr-red)"/>

      <!-- Right Output 1: 記録完了 -->
      <g class="imp-res-ok">
        <rect x="866" y="16" width="270" height="80" rx="12" fill="#e5f4f8" stroke="#086278" stroke-width="2.2"/>
        <text x="1001" y="41" text-anchor="middle" font-size="16.5" font-weight="800" fill="#086278">記録完了</text>
        <rect x="882" y="51" width="114" height="34" rx="8" fill="#ffffff" stroke="#66b2c7" stroke-width="1.8"/>
        <text x="939" y="73.5" text-anchor="middle" font-size="14" font-weight="800" fill="#463a33">入眠時刻</text>
        <rect x="1006" y="51" width="114" height="34" rx="8" fill="#ffffff" stroke="#66b2c7" stroke-width="1.8"/>
        <text x="1063" y="73.5" text-anchor="middle" font-size="14" font-weight="800" fill="#463a33">起床時刻</text>
      </g>

      <text class="imp-or-label" x="1001" y="114" text-anchor="middle" font-size="13.5" font-weight="800" fill="#6e625a">または</text>

      <!-- Right Output 2: 時刻逆転 -->
      <g class="imp-res-ng">
        <rect x="866" y="122" width="270" height="48" rx="12" fill="#fdeceb" stroke="#b42318" stroke-width="2.2"/>
        <text x="1001" y="153" text-anchor="middle" font-size="18" font-weight="800" fill="#b42318">時刻逆転</text>
      </g>
    </g>
  </svg>
</div>`;
}

export function buildCompositionAnimatedHtml() {
  return `<div class="comp-stage" role="img" aria-label="記録完了から睡眠時間、さらに表示文字列へ遷移する2つの関数をつなぐ関数合成のアニメーション図">
  <span class="comp-trigger" data-comp-step="1"></span>
  <span class="comp-trigger" data-comp-step="2"></span>
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1160 178" width="1160" height="178">
    <defs>
      <marker id="comp-arr-ink" viewBox="0 0 10 10" refX="7.5" refY="5" markerWidth="5.2" markerHeight="5.2" orient="auto">
        <path d="M 1 1.5 L 8.5 5 L 1 8.5 z" fill="#463a33"/>
      </marker>
      <marker id="comp-arr-terra" viewBox="0 0 10 10" refX="7.5" refY="5" markerWidth="5.2" markerHeight="5.2" orient="auto">
        <path d="M 1 1.5 L 8.5 5 L 1 8.5 z" fill="#cf4a24"/>
      </marker>
    </defs>

    <rect width="1160" height="178" fill="#fffdf9"/>

    <g class="comp-sans">
      <!-- Type 1: 記録完了 -->
      <g class="comp-node comp-node-1" transform="translate(46, 12)">
        <rect class="comp-card-1" width="268" height="84" rx="12" fill="#e5f4f8" stroke="#086278" stroke-width="2.2"/>
        <text x="134" y="30" text-anchor="middle" font-size="17.5" font-weight="800" fill="#086278">記録完了</text>
        <rect x="16" y="40" width="112" height="32" rx="8" fill="#ffffff" stroke="#66b2c7" stroke-width="1.6"/>
        <text x="72" y="61" text-anchor="middle" font-size="13.5" font-weight="800" fill="#463a33">入眠時刻</text>
        <rect x="140" y="40" width="112" height="32" rx="8" fill="#ffffff" stroke="#66b2c7" stroke-width="1.6"/>
        <text x="196" y="61" text-anchor="middle" font-size="13.5" font-weight="800" fill="#463a33">起床時刻</text>
      </g>

      <!-- Transition 1 -->
      <g class="comp-link comp-link-1">
        <path class="comp-arrow-1" pathLength="100" d="M 324 54 L 460 54" fill="none" stroke="#463a33" stroke-width="3.2" marker-end="url(#comp-arr-ink)"/>
        <text x="392" y="42" text-anchor="middle" font-size="14" font-weight="700" fill="#6e625a">ならば</text>
      </g>

      <!-- Type 2: 睡眠時間（intermediate） -->
      <g class="comp-node comp-node-2" transform="translate(470, 12)">
        <rect width="220" height="84" rx="12" fill="#fdf2e9" stroke="#cf4a24" stroke-width="2.2"/>
        <text x="110" y="30" text-anchor="middle" font-size="17.5" font-weight="800" fill="#b03a18">睡眠時間</text>
        <rect x="28" y="40" width="164" height="32" rx="8" fill="#ffffff" stroke="#e0a986" stroke-width="1.6"/>
        <text x="110" y="61" text-anchor="middle" font-size="14" font-weight="800" fill="#463a33" class="comp-mono">TimeSpan</text>
      </g>

      <!-- Transition 2 -->
      <g class="comp-link comp-link-2">
        <path class="comp-arrow-2" pathLength="100" d="M 700 54 L 836 54" fill="none" stroke="#463a33" stroke-width="3.2" marker-end="url(#comp-arr-ink)"/>
        <text x="768" y="42" text-anchor="middle" font-size="14" font-weight="700" fill="#6e625a">ならば</text>
      </g>

      <!-- Type 3: 表示文字列 -->
      <g class="comp-node comp-node-3" transform="translate(846, 12)">
        <rect class="comp-card-3" width="220" height="84" rx="12" fill="#f9f5ef" stroke="#463a33" stroke-width="2.2"/>
        <text x="110" y="30" text-anchor="middle" font-size="17.5" font-weight="800" fill="#221b18">表示文字列</text>
        <rect x="28" y="40" width="164" height="32" rx="8" fill="#ffffff" stroke="#8c7d73" stroke-width="1.6"/>
        <text x="110" y="61" text-anchor="middle" font-size="14" font-weight="800" fill="#463a33" class="comp-mono">string</text>
      </g>

      <!-- Composed Transition underneath (Step 2) -->
      <path class="comp-arc" pathLength="100"
            d="M 180 102 L 180 142 Q 180 154 192 154 L 944 154 Q 956 154 956 142 L 956 108"
            fill="none" stroke="#cf4a24" stroke-width="3.6" stroke-linecap="round" marker-end="url(#comp-arr-terra)"/>
      <g class="comp-arc-label">
        <rect x="446" y="136" width="244" height="34" rx="17" fill="#fffdf9" stroke="#f0dfd0" stroke-width="1.6"/>
        <text x="568" y="159" text-anchor="middle" font-size="16.5" font-weight="800" fill="#b03a18">2つをつないだ関数</text>
      </g>
    </g>
  </svg>
</div>`;
}

export function buildImplicationAnimationCss() {
  return `
/* === Implication & Function Composition Interactive Animations === */
.imp-stage,
.comp-stage {
  position: relative;
  display: flex;
  justify-content: center;
  align-items: center;
  width: 100%;
}

.imp-stage > svg {
  display: block;
  margin: 0.15em auto 0;
  max-height: 184px;
  max-width: 100%;
  width: auto;
  height: auto;
}

.comp-stage > svg {
  display: block;
  margin: 0.12em auto 0;
  max-height: 174px;
  max-width: 100%;
  width: auto;
  height: auto;
}

.imp-trigger,
.comp-trigger {
  position: absolute;
  width: 0;
  height: 0;
  overflow: hidden;
  pointer-events: none;
  opacity: 0 !important;
}

.imp-sans,
.comp-sans {
  font-family: 'BIZ UDPGothic', 'Noto Sans CJK JP', 'Noto Sans JP', 'Hiragino Sans', sans-serif;
}
.comp-mono {
  font-family: 'Cascadia Code', 'Noto Sans Mono CJK JP', 'Consolas', monospace;
}

/* --- 1. Implication Function --- */
.imp-in-arrow {
  stroke-dasharray: 100;
  stroke-dashoffset: 0;
  opacity: 0.55;
  transition: opacity 320ms ease, stroke-width 320ms ease;
}
.imp-fn-bg {
  transition: fill 360ms ease, stroke-width 360ms ease;
}
.imp-out-ok {
  stroke-dasharray: 100;
  stroke-dashoffset: 100;
  opacity: 0;
  transition: stroke-dashoffset 480ms cubic-bezier(0.22, 1, 0.36, 1) 120ms, opacity 180ms ease 120ms;
}
.imp-out-ng {
  opacity: 0;
  transform: translateX(-14px);
  transition: opacity 420ms ease 220ms, transform 480ms cubic-bezier(0.22, 1, 0.36, 1) 220ms;
}
.imp-res-ok {
  opacity: 0;
  transform: translateX(-16px);
  transition: opacity 420ms ease 260ms, transform 480ms cubic-bezier(0.22, 1, 0.36, 1) 260ms;
}
.imp-or-label {
  opacity: 0;
  transition: opacity 320ms ease 320ms;
}
.imp-res-ng {
  opacity: 0;
  transform: translateX(-16px);
  transition: opacity 420ms ease 360ms, transform 480ms cubic-bezier(0.22, 1, 0.36, 1) 360ms;
}

/* Step 2: Output branches appear */
.imp-stage:has([data-imp-step="2"][data-bespoke-marp-fragment="active"]) .imp-in-arrow {
  opacity: 1;
}
.imp-stage:has([data-imp-step="2"][data-bespoke-marp-fragment="active"]) .imp-fn-bg {
  fill: #fdf2e9;
  stroke-width: 3.2;
}
.imp-stage:has([data-imp-step="2"][data-bespoke-marp-fragment="active"]) .imp-out-ok {
  stroke-dashoffset: 0;
  opacity: 1;
}
.imp-stage:has([data-imp-step="2"][data-bespoke-marp-fragment="active"]) .imp-out-ng,
.imp-stage:has([data-imp-step="2"][data-bespoke-marp-fragment="active"]) .imp-res-ok,
.imp-stage:has([data-imp-step="2"][data-bespoke-marp-fragment="active"]) .imp-or-label,
.imp-stage:has([data-imp-step="2"][data-bespoke-marp-fragment="active"]) .imp-res-ng {
  opacity: 1;
  transform: translateX(0);
}

/* --- 2. Function Composition --- */
/* Initial: hidden until comp-step="1" activates */
.comp-node {
  opacity: 0;
  transition: opacity 380ms ease, transform 460ms cubic-bezier(0.22, 1, 0.36, 1);
}
.comp-node-1 { transform: translate(32px, 12px); }
.comp-node-2 { transform: translate(456px, 12px); }
.comp-node-3 { transform: translate(832px, 12px); }

.comp-link {
  opacity: 0;
  transition: opacity 320ms ease;
}
.comp-arrow-1,
.comp-arrow-2 {
  stroke-dasharray: 100;
  stroke-dashoffset: 100;
  transition: stroke-dashoffset 420ms cubic-bezier(0.22, 1, 0.36, 1);
}

.comp-card-1,
.comp-card-3 {
  transition: stroke-width 360ms ease, stroke 360ms ease;
}

.comp-arc {
  stroke-dasharray: 100;
  stroke-dashoffset: 100;
  opacity: 0;
  transition: stroke-dashoffset 660ms cubic-bezier(0.22, 1, 0.36, 1), opacity 180ms ease;
}
.comp-arc-label {
  opacity: 0;
  transform: scale(0.88);
  transform-box: fill-box;
  transform-origin: center;
  transition: opacity 360ms ease 360ms, transform 420ms cubic-bezier(0.22, 1, 0.36, 1) 360ms;
}

/* Sync lead-in paragraph right before .composition-animated with Step 1 */
section:has(.comp-stage) p:has(+ .composition-animated) {
  opacity: 0;
  transform: translateY(6px);
  pointer-events: none;
  transition: none;
}
section:has(.comp-stage [data-comp-step="1"][data-bespoke-marp-fragment="active"]) p:has(+ .composition-animated) {
  opacity: 1;
  transform: translateY(0);
  pointer-events: auto;
  transition: opacity 320ms ease, transform 380ms cubic-bezier(0.22, 1, 0.36, 1);
}

/* Step 1: Left-to-right chain 記録完了 -> 睡眠時間 -> 表示文字列 */
.comp-stage:has([data-comp-step="1"][data-bespoke-marp-fragment="active"]) .comp-node-1 {
  opacity: 1;
  transform: translate(46px, 12px);
}
.comp-stage:has([data-comp-step="1"][data-bespoke-marp-fragment="active"]) .comp-link-1 {
  opacity: 1;
  transition-delay: 140ms;
}
.comp-stage:has([data-comp-step="1"][data-bespoke-marp-fragment="active"]) .comp-arrow-1 {
  stroke-dashoffset: 0;
  transition-delay: 140ms;
}
.comp-stage:has([data-comp-step="1"][data-bespoke-marp-fragment="active"]) .comp-node-2 {
  opacity: 1;
  transform: translate(470px, 12px);
  transition-delay: 280ms;
}
.comp-stage:has([data-comp-step="1"][data-bespoke-marp-fragment="active"]) .comp-link-2 {
  opacity: 1;
  transition-delay: 420ms;
}
.comp-stage:has([data-comp-step="1"][data-bespoke-marp-fragment="active"]) .comp-arrow-2 {
  stroke-dashoffset: 0;
  transition-delay: 420ms;
}
.comp-stage:has([data-comp-step="1"][data-bespoke-marp-fragment="active"]) .comp-node-3 {
  opacity: 1;
  transform: translate(846px, 12px);
  transition-delay: 560ms;
}

/* Step 2: Composed arc draws A -> C while intermediate recedes softly */
.comp-stage:has([data-comp-step="2"][data-bespoke-marp-fragment="active"]) .comp-arc {
  stroke-dashoffset: 0;
  opacity: 1;
}
.comp-stage:has([data-comp-step="2"][data-bespoke-marp-fragment="active"]) .comp-arc-label {
  opacity: 1;
  transform: scale(1);
}
.comp-stage:has([data-comp-step="2"][data-bespoke-marp-fragment="active"]) .comp-node-2,
.comp-stage:has([data-comp-step="2"][data-bespoke-marp-fragment="active"]) .comp-link-1,
.comp-stage:has([data-comp-step="2"][data-bespoke-marp-fragment="active"]) .comp-link-2 {
  opacity: 0.45;
  transition-delay: 0ms;
}
.comp-stage:has([data-comp-step="2"][data-bespoke-marp-fragment="active"]) .comp-card-1 {
  stroke-width: 3.2;
}
.comp-stage:has([data-comp-step="2"][data-bespoke-marp-fragment="active"]) .comp-card-3 {
  stroke: #cf4a24;
  stroke-width: 3.2;
}

/* Overview & Print: show complete final states */
body[data-bespoke-view="overview"] .imp-in-arrow,
body[data-bespoke-view="overview"] .imp-out-ok,
body[data-bespoke-view="overview"] .imp-out-ng,
body[data-bespoke-view="overview"] .imp-res-ok,
body[data-bespoke-view="overview"] .imp-or-label,
body[data-bespoke-view="overview"] .imp-res-ng,
body[data-bespoke-view="overview"] .comp-link,
body[data-bespoke-view="overview"] .comp-arc,
body[data-bespoke-view="overview"] .comp-arc-label,
body[data-bespoke-view="overview"] p:has(+ .composition-animated) {
  opacity: 1 !important;
  stroke-dashoffset: 0;
  transform: none;
  transition: none;
}
body[data-bespoke-view="overview"] .comp-arrow-1,
body[data-bespoke-view="overview"] .comp-arrow-2 {
  stroke-dashoffset: 0;
  transition: none;
}
body[data-bespoke-view="overview"] .comp-node-1 { opacity: 1; transform: translate(46px, 12px); transition: none; }
body[data-bespoke-view="overview"] .comp-node-2 { opacity: 1; transform: translate(470px, 12px); transition: none; }
body[data-bespoke-view="overview"] .comp-node-3 { opacity: 1; transform: translate(846px, 12px); transition: none; }

@media print {
  .imp-in-arrow, .imp-out-ok, .imp-out-ng, .imp-res-ok, .imp-or-label, .imp-res-ng,
  .comp-link, .comp-arc, .comp-arc-label, p:has(+ .composition-animated) {
    opacity: 1 !important;
    stroke-dashoffset: 0 !important;
    transform: none !important;
  }
  .comp-arrow-1, .comp-arrow-2 { stroke-dashoffset: 0 !important; }
  .comp-node-1 { opacity: 1 !important; transform: translate(46px, 12px) !important; }
  .comp-node-2 { opacity: 1 !important; transform: translate(470px, 12px) !important; }
  .comp-node-3 { opacity: 1 !important; transform: translate(846px, 12px) !important; }
}

@media (prefers-reduced-motion: reduce) {
  .imp-in-arrow, .imp-fn-bg, .imp-out-ok, .imp-out-ng, .imp-res-ok, .imp-or-label, .imp-res-ng,
  .comp-node, .comp-link, .comp-arrow-1, .comp-arrow-2, .comp-card-1, .comp-card-3,
  .comp-arc, .comp-arc-label {
    transition: none !important;
  }
}
`;
}
