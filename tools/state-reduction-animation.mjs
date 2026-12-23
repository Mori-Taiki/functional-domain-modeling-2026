/**
 * Generates an inline animated SVG + CSS for the "状態空間を絞り、テストを減らす" (State Reduction) diagram.
 *
 * Driven purely by Marp Bespoke fragments (ArrowRight / Space / ArrowLeft):
 *   - Initial (Step 1): Top lane ("素朴なオブジェクト指向") — all 12 states (3 valid + 9 invalid
 *                       animated dashed lanes) stream continuously through tall `処理A / B / C`
 *                       boxes, each guarded by a crimson `if` wall, staying `12 パターン`.
 *   - Fragment 1 (Step 2): Bottom lane left + "型変換" funnel — the same 12 states enter at the
 *                          boundary, the terracotta funnel appears, and all 9 invalid lanes slam
 *                          into the funnel wall and are blocked with staggered crimson `×` marks.
 *   - Fragment 2 (Step 3): Narrowed 3-state downstream — ONLY the 3 valid teal lanes draw cleanly
 *                          rightwards through compact, `if`-free `処理A / B / C` boxes, ending at
 *                          the big teal `3 パターン` badge and `12 → 3 に縮小` pill.
 */

export function buildStateReductionAnimatedHtml() {
  return `<div class="sr-stage" role="img" aria-label="素朴なオブジェクト指向はずっと12通りの状態を持ち続け、関数型ドメインモデルは境界の型変換で無効な9通りを遮断し有効な3状態だけに絞り込むアニメーション図">
  <span class="sr-trigger" data-sr-step="2"></span>
  <span class="sr-trigger" data-sr-step="3"></span>
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1160 516" width="1160" height="516">
    <defs>
      <marker id="sr-arr-ok" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="4.2" markerHeight="4.2" orient="auto-start-reverse">
        <path d="M 1 1.5 L 8.5 5 L 1 8.5 z" fill="#086278"/>
      </marker>
      <marker id="sr-arr-ng" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="4.5" markerHeight="4.5" orient="auto-start-reverse">
        <path d="M 1 1.5 L 8.5 5 L 1 8.5 z" fill="#cf3b2e"/>
      </marker>
    </defs>

    <!-- Slide-matching background -->
    <rect width="1160" height="516" fill="#fffdf9"/>

    <!-- Minimal phase labels -->
    <g class="sr-sans">
      <text x="275" y="28" text-anchor="middle" class="sr-phase">入力</text>
      <text x="455" y="28" text-anchor="middle" class="sr-phase">変換</text>
      <text x="750" y="28" text-anchor="middle" class="sr-phase">後続の処理</text>
    </g>

    <!-- Vertical divider between Row Title and Diagram -->
    <line x1="215" y1="44" x2="215" y2="496" stroke="#e8dfd5" stroke-width="1.5"/>

    <!-- Horizontal divider between Naive OOP and Functional Domain Model (Step 2) -->
    <line class="sr-s2-fade" x1="28" y1="272" x2="1132" y2="272" stroke="#d8cdc0" stroke-width="2" stroke-dasharray="6 6"/>

    <!-- =========================================================
         TOP (STEP 1): 素朴なオブジェクト指向 (12 states persist all the way)
         ========================================================= -->
    <g class="sr-sans sr-top-row">
      <!-- Left label -->
      <text x="32" y="114" class="sr-title">素朴な</text>
      <text x="32" y="142" class="sr-title">オブジェクト指向</text>
      <rect x="32" y="158" width="154" height="36" rx="18" fill="#fdeceb" stroke="#e57373" stroke-width="1.5"/>
      <text x="109" y="182" text-anchor="middle" font-size="17" font-weight="800" fill="#b42318">ずっと 12</text>

      <!-- Wide 12-lane background band -->
      <rect x="240" y="56" width="760" height="190" rx="10" fill="#fdeceb" fill-opacity="0.45"/>

      <!-- Input count -->
      <text x="275" y="50" text-anchor="middle" font-size="18" font-weight="800" fill="#463a33">12</text>

      <!-- 12 continuous lines (3 valid + 9 invalid with subtle flowing dash) -->
      <line x1="250" y1="68" x2="992" y2="68" class="sr-lane-ok" marker-end="url(#sr-arr-ok)"/>
      <line x1="250" y1="83" x2="992" y2="83" class="sr-lane-ok" marker-end="url(#sr-arr-ok)"/>
      <line x1="250" y1="98" x2="992" y2="98" class="sr-lane-ok" marker-end="url(#sr-arr-ok)"/>

      <line x1="250" y1="113" x2="992" y2="113" class="sr-lane-ng sr-flow-ng" marker-end="url(#sr-arr-ng)"/>
      <line x1="250" y1="128" x2="992" y2="128" class="sr-lane-ng sr-flow-ng" marker-end="url(#sr-arr-ng)"/>
      <line x1="250" y1="143" x2="992" y2="143" class="sr-lane-ng sr-flow-ng" marker-end="url(#sr-arr-ng)"/>
      <line x1="250" y1="158" x2="992" y2="158" class="sr-lane-ng sr-flow-ng" marker-end="url(#sr-arr-ng)"/>
      <line x1="250" y1="173" x2="992" y2="173" class="sr-lane-ng sr-flow-ng" marker-end="url(#sr-arr-ng)"/>
      <line x1="250" y1="188" x2="992" y2="188" class="sr-lane-ng sr-flow-ng" marker-end="url(#sr-arr-ng)"/>
      <line x1="250" y1="203" x2="992" y2="203" class="sr-lane-ng sr-flow-ng" marker-end="url(#sr-arr-ng)"/>
      <line x1="250" y1="218" x2="992" y2="218" class="sr-lane-ng sr-flow-ng" marker-end="url(#sr-arr-ng)"/>
      <line x1="250" y1="233" x2="992" y2="233" class="sr-lane-ng sr-flow-ng" marker-end="url(#sr-arr-ng)"/>

      <!-- 3 Downstream Processing Boxes (tall, spanning all 12 states, each with red 'if' bar) -->
      <g transform="translate(560, 62)">
        <rect width="108" height="178" rx="10" fill="#ffffff" stroke="#d8cdc0" stroke-width="2"/>
        <path d="M 0 10 A 10 10 0 0 1 10 0 L 30 0 L 30 178 L 10 178 A 10 10 0 0 1 0 168 Z" fill="#b42318"/>
        <text x="15" y="95" text-anchor="middle" font-size="16" font-weight="800" fill="#ffffff" class="sr-mono">if</text>
        <text x="69" y="96" text-anchor="middle" class="sr-box-label">処理A</text>
      </g>

      <g transform="translate(700, 62)">
        <rect width="108" height="178" rx="10" fill="#ffffff" stroke="#d8cdc0" stroke-width="2"/>
        <path d="M 0 10 A 10 10 0 0 1 10 0 L 30 0 L 30 178 L 10 178 A 10 10 0 0 1 0 168 Z" fill="#b42318"/>
        <text x="15" y="95" text-anchor="middle" font-size="16" font-weight="800" fill="#ffffff" class="sr-mono">if</text>
        <text x="69" y="96" text-anchor="middle" class="sr-box-label">処理B</text>
      </g>

      <g transform="translate(840, 62)">
        <rect width="108" height="178" rx="10" fill="#ffffff" stroke="#d8cdc0" stroke-width="2"/>
        <path d="M 0 10 A 10 10 0 0 1 10 0 L 30 0 L 30 178 L 10 178 A 10 10 0 0 1 0 168 Z" fill="#b42318"/>
        <text x="15" y="95" text-anchor="middle" font-size="16" font-weight="800" fill="#ffffff" class="sr-mono">if</text>
        <text x="69" y="96" text-anchor="middle" class="sr-box-label">処理C</text>
      </g>

      <!-- Right Big Number: 12 -->
      <rect x="1022" y="96" width="110" height="110" rx="16" fill="#fdeceb" stroke="#e57373" stroke-width="2.5"/>
      <text x="1077" y="162" text-anchor="middle" font-size="44" font-weight="900" fill="#b42318">12</text>
      <text x="1077" y="188" text-anchor="middle" font-size="15" font-weight="800" fill="#b42318">パターン</text>
    </g>

    <!-- =========================================================
         BOTTOM STEP 2: 関数型ドメインモデル — 入力12 & 型変換フィルタで9つ遮断
         ========================================================= -->
    <g class="sr-sans">
      <!-- Left title (Step 2) -->
      <g class="sr-s2-fade">
        <text x="32" y="356" class="sr-title">関数型</text>
        <text x="32" y="384" class="sr-title">ドメインモデル</text>
      </g>

      <!-- Left summary pill (Step 3) -->
      <g class="sr-s3-pill">
        <rect x="32" y="402" width="154" height="36" rx="18" fill="#e5f4f8" stroke="#66b2c7" stroke-width="1.5"/>
        <text x="109" y="426" text-anchor="middle" font-size="17" font-weight="800" fill="#086278">12 → 3 に縮小</text>
      </g>

      <!-- Wide 12-lane input band + 12 input segments (Step 2) -->
      <g class="sr-s2-input">
        <rect x="240" y="302" width="128" height="190" rx="10" fill="#fdeceb" fill-opacity="0.45"/>
        <text x="275" y="296" text-anchor="middle" font-size="18" font-weight="800" fill="#463a33">12</text>

        <!-- 3 Valid input segments entering the funnel -->
        <line x1="250" y1="314" x2="368" y2="314" class="sr-lane-ok"/>
        <line x1="250" y1="329" x2="368" y2="329" class="sr-lane-ok"/>
        <line x1="250" y1="344" x2="368" y2="344" class="sr-lane-ok"/>

        <!-- 9 Invalid lines entering input, STOPPED at the funnel wall -->
        <line x1="250" y1="359" x2="368" y2="359" class="sr-lane-ng sr-flow-ng"/>
        <line x1="250" y1="374" x2="368" y2="374" class="sr-lane-ng sr-flow-ng"/>
        <line x1="250" y1="389" x2="368" y2="389" class="sr-lane-ng sr-flow-ng"/>
        <line x1="250" y1="404" x2="368" y2="404" class="sr-lane-ng sr-flow-ng"/>
        <line x1="250" y1="419" x2="368" y2="419" class="sr-lane-ng sr-flow-ng"/>
        <line x1="250" y1="434" x2="368" y2="434" class="sr-lane-ng sr-flow-ng"/>
        <line x1="250" y1="449" x2="368" y2="449" class="sr-lane-ng sr-flow-ng"/>
        <line x1="250" y1="464" x2="368" y2="464" class="sr-lane-ng sr-flow-ng"/>
        <line x1="250" y1="479" x2="368" y2="479" class="sr-lane-ng sr-flow-ng"/>
      </g>

      <!-- =========================================================
           BOTTOM STEP 3: 3 valid lanes emerging -> compact boxes -> 3 パターン
           ========================================================= -->
      <!-- Narrow 3-lane band AFTER conversion -->
      <g class="sr-s3-band">
        <rect x="524" y="302" width="476" height="80" rx="10" fill="#e5f4f8" fill-opacity="0.85"/>
        <text x="536" y="296" text-anchor="middle" font-size="18" font-weight="800" fill="#086278">3</text>
      </g>

      <!-- 3 Valid lines emerging cleanly from funnel -> right end -->
      <path class="sr-lane-ok sr-out-line sr-out-1" pathLength="100" d="M 368 314 L 992 314" marker-end="url(#sr-arr-ok)"/>
      <path class="sr-lane-ok sr-out-line sr-out-2" pathLength="100" d="M 368 329 L 992 329" marker-end="url(#sr-arr-ok)"/>
      <path class="sr-lane-ok sr-out-line sr-out-3" pathLength="100" d="M 368 344 L 992 344" marker-end="url(#sr-arr-ok)"/>

      <!-- Funnel / Filter Shape (rendered above lines so lines emerge from behind it cleanly) -->
      <g class="sr-funnel">
        <polygon points="368,298 524,302 524,382 368,502" fill="#fdf2e9" fill-opacity="0.96" stroke="#cf4a24" stroke-width="3" stroke-linejoin="round"/>
        <rect x="404" y="324" width="84" height="36" rx="8" fill="#fdf2e9" fill-opacity="0.95"/>
        <text x="446" y="349" text-anchor="middle" font-size="20" font-weight="800" fill="#b03a18">型変換</text>
      </g>

      <!-- Red X marks showing invalid 9 states blocked inside the funnel -->
      <g class="sr-x-marks" fill="#cf3b2e" font-size="14" font-weight="900" text-anchor="middle">
        <text class="sr-x sr-x1" x="388" y="364">×</text>
        <text class="sr-x sr-x2" x="388" y="379">×</text>
        <text class="sr-x sr-x3" x="388" y="394">×</text>
        <text class="sr-x sr-x4" x="388" y="409">×</text>
        <text class="sr-x sr-x5" x="388" y="424">×</text>
        <text class="sr-x sr-x6" x="388" y="439">×</text>
        <text class="sr-x sr-x7" x="388" y="454">×</text>
        <text class="sr-x sr-x8" x="388" y="469">×</text>
        <text class="sr-x sr-x9" x="388" y="484">×</text>
      </g>

      <!-- 3 Compact Downstream Processing Boxes (NO 'if' bars, compact height!) -->
      <g class="sr-box sr-box-a" transform="translate(560, 306)">
        <rect width="108" height="72" rx="10" fill="#ffffff" stroke="#086278" stroke-width="2.2"/>
        <text x="54" y="43" text-anchor="middle" class="sr-box-label">処理A</text>
      </g>

      <g class="sr-box sr-box-b" transform="translate(700, 306)">
        <rect width="108" height="72" rx="10" fill="#ffffff" stroke="#086278" stroke-width="2.2"/>
        <text x="54" y="43" text-anchor="middle" class="sr-box-label">処理B</text>
      </g>

      <g class="sr-box sr-box-c" transform="translate(840, 306)">
        <rect width="108" height="72" rx="10" fill="#ffffff" stroke="#086278" stroke-width="2.2"/>
        <text x="54" y="43" text-anchor="middle" class="sr-box-label">処理C</text>
      </g>

      <!-- Right Big Number: 3 -->
      <g class="sr-big-3">
        <rect x="1022" y="287" width="110" height="110" rx="16" fill="#e5f4f8" stroke="#086278" stroke-width="2.5"/>
        <text x="1077" y="353" text-anchor="middle" font-size="44" font-weight="900" fill="#086278">3</text>
        <text x="1077" y="379" text-anchor="middle" font-size="15" font-weight="800" fill="#086278">パターン</text>
      </g>
    </g>

    <!-- Minimal 2-word legend at bottom right (always visible) -->
    <g transform="translate(620, 498)" class="sr-sans" font-size="14" font-weight="700" fill="#463a33">
      <line x1="0" y1="-5" x2="36" y2="-5" class="sr-lane-ok"/>
      <text x="46" y="0">有効な状態 (3)</text>

      <line x1="190" y1="-5" x2="226" y2="-5" class="sr-lane-ng"/>
      <text x="236" y="0">無効な状態 (9)</text>
    </g>
  </svg>
</div>`;
}

export function buildStateReductionAnimationCss() {
  return `
/* === State Reduction (12 -> 3) Interactive Animation === */
.sr-stage {
  position: relative;
  display: flex;
  justify-content: center;
  align-items: center;
  width: 100%;
}

.sr-stage > svg {
  display: block;
  margin: 0.12em auto 0;
  max-height: 460px;
  max-width: 100%;
  width: auto;
  height: auto;
}

.sr-trigger {
  position: absolute;
  width: 0;
  height: 0;
  overflow: hidden;
  pointer-events: none;
  opacity: 0 !important;
}

.sr-sans { font-family: 'BIZ UDPGothic', 'Noto Sans CJK JP', 'Noto Sans JP', 'Hiragino Sans', sans-serif; }
.sr-mono { font-family: 'Cascadia Code', 'Noto Sans Mono CJK JP', 'Consolas', monospace; }
.sr-phase { font-size: 16px; font-weight: 700; fill: #6e625a; }
.sr-title { font-size: 21px; font-weight: 800; fill: #181210; }
.sr-box-label { font-size: 18px; font-weight: 700; fill: #181210; }
.sr-lane-ok { fill: none; stroke: #086278; stroke-width: 4.5; stroke-linecap: round; }
.sr-lane-ng { fill: none; stroke: #cf3b2e; stroke-width: 3.5; stroke-dasharray: 8 7; stroke-linecap: round; }

/* Subtle continuous march on the 9 invalid dashed lanes to evoke leaking invalid states */
@keyframes sr-dash-march {
  from { stroke-dashoffset: 0; }
  to   { stroke-dashoffset: -30; }
}
@media screen {
  .sr-flow-ng {
    animation: sr-dash-march 1.8s linear infinite;
  }
}

/* === STEP 2 ELEMENTS (hidden initially) === */
.sr-s2-fade {
  opacity: 0;
  transition: opacity 380ms ease;
}
.sr-s2-input {
  opacity: 0;
  transform: translateX(-18px);
  transition: opacity 400ms ease 60ms, transform 460ms cubic-bezier(0.22, 1, 0.36, 1) 60ms;
}
.sr-funnel {
  opacity: 0;
  transform: scale(0.92);
  transform-box: fill-box;
  transform-origin: center;
  transition: opacity 420ms ease 140ms, transform 480ms cubic-bezier(0.22, 1, 0.36, 1) 140ms;
}
.sr-x {
  opacity: 0;
  transform: scale(0.4);
  transform-box: fill-box;
  transform-origin: center;
  transition: opacity 220ms ease, transform 300ms cubic-bezier(0.22, 1, 0.36, 1);
}

/* === STEP 3 ELEMENTS (hidden initially) === */
.sr-s3-band {
  opacity: 0;
  transition: opacity 420ms ease 80ms;
}
.sr-out-line {
  stroke-dasharray: 100;
  stroke-dashoffset: 100;
  opacity: 0;
  transition: stroke-dashoffset 640ms cubic-bezier(0.22, 1, 0.36, 1), opacity 160ms ease;
}
.sr-box {
  opacity: 0;
  transition: opacity 360ms ease, transform 440ms cubic-bezier(0.22, 1, 0.36, 1);
}
.sr-box-a { transform: translate(560px, 316px); }
.sr-box-b { transform: translate(700px, 316px); }
.sr-box-c { transform: translate(840px, 316px); }

.sr-big-3 {
  opacity: 0;
  transform: scale(0.84);
  transform-box: fill-box;
  transform-origin: center;
  transition: opacity 420ms ease 460ms, transform 520ms cubic-bezier(0.22, 1, 0.36, 1) 460ms;
}
.sr-s3-pill {
  opacity: 0;
  transform: scale(0.88);
  transform-box: fill-box;
  transform-origin: center;
  transition: opacity 380ms ease 520ms, transform 460ms cubic-bezier(0.22, 1, 0.36, 1) 520ms;
}

/* === STEP 2 ACTIVE: Funnel blocks 9 invalid states === */
.sr-stage:has([data-sr-step="2"][data-bespoke-marp-fragment="active"]) .sr-s2-fade {
  opacity: 1;
}
.sr-stage:has([data-sr-step="2"][data-bespoke-marp-fragment="active"]) .sr-s2-input {
  opacity: 1;
  transform: translateX(0);
}
.sr-stage:has([data-sr-step="2"][data-bespoke-marp-fragment="active"]) .sr-funnel {
  opacity: 1;
  transform: scale(1);
}
.sr-stage:has([data-sr-step="2"][data-bespoke-marp-fragment="active"]) .sr-x {
  opacity: 1;
  transform: scale(1);
}
.sr-stage:has([data-sr-step="2"][data-bespoke-marp-fragment="active"]) .sr-x1 { transition-delay: 260ms; }
.sr-stage:has([data-sr-step="2"][data-bespoke-marp-fragment="active"]) .sr-x2 { transition-delay: 295ms; }
.sr-stage:has([data-sr-step="2"][data-bespoke-marp-fragment="active"]) .sr-x3 { transition-delay: 330ms; }
.sr-stage:has([data-sr-step="2"][data-bespoke-marp-fragment="active"]) .sr-x4 { transition-delay: 365ms; }
.sr-stage:has([data-sr-step="2"][data-bespoke-marp-fragment="active"]) .sr-x5 { transition-delay: 400ms; }
.sr-stage:has([data-sr-step="2"][data-bespoke-marp-fragment="active"]) .sr-x6 { transition-delay: 435ms; }
.sr-stage:has([data-sr-step="2"][data-bespoke-marp-fragment="active"]) .sr-x7 { transition-delay: 470ms; }
.sr-stage:has([data-sr-step="2"][data-bespoke-marp-fragment="active"]) .sr-x8 { transition-delay: 505ms; }
.sr-stage:has([data-sr-step="2"][data-bespoke-marp-fragment="active"]) .sr-x9 { transition-delay: 540ms; }

/* === STEP 3 ACTIVE: Only 3 valid lanes emerge into compact boxes === */
.sr-stage:has([data-sr-step="3"][data-bespoke-marp-fragment="active"]) .sr-s3-band {
  opacity: 1;
}
.sr-stage:has([data-sr-step="3"][data-bespoke-marp-fragment="active"]) .sr-out-line {
  stroke-dashoffset: 0;
  opacity: 1;
}
.sr-stage:has([data-sr-step="3"][data-bespoke-marp-fragment="active"]) .sr-out-2 { transition-delay: 55ms; }
.sr-stage:has([data-sr-step="3"][data-bespoke-marp-fragment="active"]) .sr-out-3 { transition-delay: 110ms; }

.sr-stage:has([data-sr-step="3"][data-bespoke-marp-fragment="active"]) .sr-box-a {
  opacity: 1;
  transform: translate(560px, 306px);
  transition-delay: 180ms;
}
.sr-stage:has([data-sr-step="3"][data-bespoke-marp-fragment="active"]) .sr-box-b {
  opacity: 1;
  transform: translate(700px, 306px);
  transition-delay: 290ms;
}
.sr-stage:has([data-sr-step="3"][data-bespoke-marp-fragment="active"]) .sr-box-c {
  opacity: 1;
  transform: translate(840px, 306px);
  transition-delay: 400ms;
}
.sr-stage:has([data-sr-step="3"][data-bespoke-marp-fragment="active"]) .sr-big-3,
.sr-stage:has([data-sr-step="3"][data-bespoke-marp-fragment="active"]) .sr-s3-pill {
  opacity: 1;
  transform: scale(1);
}

/* Overview & Print: show complete final state */
body[data-bespoke-view="overview"] .sr-flow-ng { animation: none; }
body[data-bespoke-view="overview"] .sr-s2-fade,
body[data-bespoke-view="overview"] .sr-s2-input,
body[data-bespoke-view="overview"] .sr-funnel,
body[data-bespoke-view="overview"] .sr-x,
body[data-bespoke-view="overview"] .sr-s3-band,
body[data-bespoke-view="overview"] .sr-big-3,
body[data-bespoke-view="overview"] .sr-s3-pill {
  opacity: 1;
  transform: none;
  transition: none;
}
body[data-bespoke-view="overview"] .sr-out-line {
  stroke-dashoffset: 0;
  opacity: 1;
  transition: none;
}
body[data-bespoke-view="overview"] .sr-box-a { opacity: 1; transform: translate(560px, 306px); transition: none; }
body[data-bespoke-view="overview"] .sr-box-b { opacity: 1; transform: translate(700px, 306px); transition: none; }
body[data-bespoke-view="overview"] .sr-box-c { opacity: 1; transform: translate(840px, 306px); transition: none; }

@media print {
  .sr-flow-ng { animation: none !important; }
  .sr-s2-fade, .sr-s2-input, .sr-funnel, .sr-x, .sr-s3-band, .sr-big-3, .sr-s3-pill {
    opacity: 1 !important;
    transform: none !important;
  }
  .sr-out-line { stroke-dashoffset: 0 !important; opacity: 1 !important; }
  .sr-box-a { opacity: 1 !important; transform: translate(560px, 306px) !important; }
  .sr-box-b { opacity: 1 !important; transform: translate(700px, 306px) !important; }
  .sr-box-c { opacity: 1 !important; transform: translate(840px, 306px) !important; }
}

@media (prefers-reduced-motion: reduce) {
  .sr-flow-ng { animation: none !important; }
  .sr-s2-fade, .sr-s2-input, .sr-funnel, .sr-x, .sr-s3-band,
  .sr-out-line, .sr-box, .sr-big-3, .sr-s3-pill {
    transition: none !important;
  }
}
`;
}
