/**
 * Generates an inline animated SVG + CSS for the Functional Core, Imperative Shell diagram.
 *
 * Driven purely by Marp Bespoke fragments (ArrowRight / Space / ArrowLeft):
 *   - Initial (Step 1): Mixed procedure (6 cards + axis + legend)
 *   - Fragment 1 (Step 2): Extraction guide arrows & mutable -> immutable cue
 *   - Fragment 2 (Step 3): Cards smoothly slide into Top Shell / Middle Core / Bottom Shell,
 *                          and card 4 morphs from mutable -> immutable.
 */

export function buildFcisAnimatedHtml() {
  return `<div class="fcis-stage" role="img" aria-label="Functional Core, Imperative Shell への分離アニメーション（混在 → 移設ガイド → 3層分離）">
  <span class="fcis-trigger" data-fcis-step="2"></span>
  <span class="fcis-trigger" data-fcis-step="3"></span>
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1160 516" width="1160" height="516">
    <defs>
      <marker id="fcis-arr-axis" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto">
        <path d="M 1 1.5 L 8.5 5 L 1 8.5 z" fill="#6e625a"/>
      </marker>
      <marker id="fcis-arr-red" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto">
        <path d="M 1 1.5 L 8.5 5 L 1 8.5 z" fill="#b42318"/>
      </marker>
      <marker id="fcis-arr-teal" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto">
        <path d="M 1 1.5 L 8.5 5 L 1 8.5 z" fill="#086278"/>
      </marker>
      <marker id="fcis-arr-zone" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto">
        <path d="M 1 1.5 L 8.5 5 L 1 8.5 z" fill="#463a33"/>
      </marker>
    </defs>

    <rect width="1160" height="516" fill="#fffdf9"/>

    <!-- =========================================================
         STEP 1 LAYER: Axis, single mixed container, legend
         ========================================================= -->
    <g class="fcis-layer fcis-layer-step1">
      <g class="fcis-sans">
        <text x="150" y="34" text-anchor="middle" class="fcis-axis-label">先頭</text>
        <line x1="150" y1="48" x2="150" y2="458" stroke="#6e625a" stroke-width="2.5" marker-end="url(#fcis-arr-axis)"/>
        <text x="150" y="492" text-anchor="middle" class="fcis-axis-label">末尾</text>
      </g>

      <rect x="220" y="24" width="640" height="468" rx="16" fill="#f9f5ef" stroke="#d8cdc0" stroke-width="2" stroke-dasharray="8 6"/>

      <g transform="translate(904, 184)" class="fcis-sans">
        <rect width="24" height="24" rx="6" fill="#b42318"/>
        <text x="36" y="18" class="fcis-legend-text">I/O・外界依存</text>

        <rect y="48" width="24" height="24" rx="6" fill="#b03a18"/>
        <text x="36" y="66" class="fcis-legend-text">mutable 変更</text>

        <rect y="96" width="24" height="24" rx="6" fill="#086278"/>
        <text x="36" y="114" class="fcis-legend-text">純粋な判断</text>
      </g>
    </g>

    <!-- =========================================================
         STEP 2 LAYER: Target zone hints, curved arrows, immutable cue
         ========================================================= -->
    <g class="fcis-layer fcis-layer-step2">
      <rect x="220" y="24" width="640" height="92" rx="14" fill="#fdeceb" fill-opacity="0.45" stroke="#e57373" stroke-width="2" stroke-dasharray="7 5"/>
      <rect x="220" y="396" width="640" height="92" rx="14" fill="#fdeceb" fill-opacity="0.45" stroke="#e57373" stroke-width="2" stroke-dasharray="7 5"/>

      <!-- Curved arrow: 3 (現在時刻を取得) -> TOP -->
      <path class="fcis-guide-arrow fcis-guide-up" pathLength="100" d="M 248 220 C 138 220, 138 92, 236 92" fill="none" stroke="#b42318" stroke-width="4.5" marker-end="url(#fcis-arr-red)"/>
      <g class="fcis-guide-tag">
        <rect x="52" y="132" width="112" height="44" rx="10" fill="#fdeceb" stroke="#e57373" stroke-width="1.8"/>
        <text x="108" y="160" text-anchor="middle" class="fcis-sans fcis-move-tag">先頭へ ↑</text>
      </g>

      <!-- Curved arrow: 5 (DB保存) -> BOTTOM -->
      <path class="fcis-guide-arrow fcis-guide-down" pathLength="100" d="M 248 364 C 138 364, 138 456, 236 456" fill="none" stroke="#b42318" stroke-width="4.5" marker-end="url(#fcis-arr-red)"/>
      <g class="fcis-guide-tag fcis-guide-tag-2">
        <rect x="52" y="388" width="112" height="44" rx="10" fill="#fdeceb" stroke="#e57373" stroke-width="1.8"/>
        <text x="108" y="416" text-anchor="middle" class="fcis-sans fcis-move-tag">末尾へ ↓</text>
      </g>

      <!-- Right conversion cue for mutable -> immutable -->
      <path class="fcis-guide-arrow fcis-guide-imm" pathLength="100" d="M 836 292 L 884 292" fill="none" stroke="#086278" stroke-width="3.5" marker-end="url(#fcis-arr-teal)"/>
      <g class="fcis-guide-tag fcis-guide-tag-3">
        <rect x="896" y="264" width="224" height="56" rx="11" fill="#e5f4f8" stroke="#086278" stroke-width="2.2"/>
        <text x="1008" y="298" text-anchor="middle" class="fcis-sans fcis-imm-tag">不変な新しい値を返す</text>
      </g>
    </g>

    <!-- =========================================================
         STEP 3 LAYER: 3 separated zones + labels + right callout
         ========================================================= -->
    <g class="fcis-layer fcis-layer-step3">
      <!-- ZONE 1 (TOP): Imperative Shell -->
      <rect x="220" y="14" width="640" height="148" rx="16" fill="#fdeceb" fill-opacity="0.55" stroke="#e57373" stroke-width="2.2"/>
      <g class="fcis-sans">
        <text x="196" y="78" text-anchor="end" class="fcis-zone-shell">Imperative Shell</text>
        <text x="196" y="104" text-anchor="end" class="fcis-zone-sub">先頭：入力を集める</text>
      </g>

      <path class="fcis-zone-arrow" pathLength="100" d="M 540 162 L 540 184" fill="none" stroke="#463a33" stroke-width="3" marker-end="url(#fcis-arr-zone)"/>

      <!-- ZONE 2 (MIDDLE): Functional Core -->
      <rect x="220" y="188" width="640" height="208" rx="16" fill="#e5f4f8" fill-opacity="0.9" stroke="#086278" stroke-width="3.2"/>
      <g class="fcis-sans">
        <text x="196" y="284" text-anchor="end" class="fcis-zone-core">Functional Core</text>
        <text x="196" y="312" text-anchor="end" class="fcis-zone-sub">中央：純粋関数</text>
      </g>

      <g class="fcis-core-callout" transform="translate(892, 250)">
        <g class="fcis-sans">
          <rect width="228" height="84" rx="14" fill="#e5f4f8" stroke="#086278" stroke-width="2.2"/>
          <text x="114" y="36" text-anchor="middle" class="fcis-pill-core">入力 → 出力 だけ</text>
          <text x="114" y="64" text-anchor="middle" class="fcis-zone-sub">DB・モック不要で高速</text>
        </g>
      </g>

      <path class="fcis-zone-arrow fcis-zone-arrow-2" pathLength="100" d="M 540 396 L 540 418" fill="none" stroke="#463a33" stroke-width="3" marker-end="url(#fcis-arr-zone)"/>

      <!-- ZONE 3 (BOTTOM): Imperative Shell -->
      <rect x="220" y="422" width="640" height="82" rx="16" fill="#fdeceb" fill-opacity="0.55" stroke="#e57373" stroke-width="2.2"/>
      <g class="fcis-sans">
        <text x="196" y="458" text-anchor="end" class="fcis-zone-shell">Imperative Shell</text>
        <text x="196" y="484" text-anchor="end" class="fcis-zone-sub">末尾：結果を反映する</text>
      </g>
    </g>

    <!-- =========================================================
         ANIMATED CARDS (fixed X=252 via parent group; Y driven by CSS)
         ========================================================= -->
    <g transform="translate(252, 0)">
      <!-- 1. I/O: DB読込 -->
      <g class="fcis-card fcis-c1 fcis-kind-io">
        <rect class="fcis-card-bg" width="576" height="54" rx="11"/>
        <rect class="fcis-card-badge" x="14" y="11" width="108" height="32" rx="7"/>
        <text x="68" y="32" text-anchor="middle" class="fcis-sans fcis-badge-text">I/O</text>
        <text x="144" y="34" class="fcis-sans fcis-card-title">DB読込</text>
      </g>

      <!-- 2. 純粋: 時刻チェック -->
      <g class="fcis-card fcis-c2 fcis-kind-pure">
        <rect class="fcis-card-bg" width="576" height="54" rx="11"/>
        <rect class="fcis-card-badge" x="14" y="11" width="108" height="32" rx="7"/>
        <text x="68" y="32" text-anchor="middle" class="fcis-sans fcis-badge-text">判断</text>
        <text x="144" y="34" class="fcis-sans fcis-card-title">時刻チェック</text>
      </g>

      <!-- 3. I/O・外界: 現在時刻を取得 -->
      <g class="fcis-card fcis-c3 fcis-kind-io fcis-moving">
        <rect class="fcis-card-bg" width="576" height="54" rx="11"/>
        <rect class="fcis-card-badge" x="14" y="11" width="108" height="32" rx="7"/>
        <text x="68" y="32" text-anchor="middle" class="fcis-sans fcis-badge-text">I/O・外界</text>
        <text x="144" y="34" class="fcis-sans fcis-card-title">現在時刻を取得</text>
      </g>

      <!-- 4. mutable -> 不変値: 状態を書き換え -> 新しい値を返す -->
      <g class="fcis-card fcis-c4 fcis-kind-mut">
        <rect class="fcis-card-bg" width="576" height="54" rx="11"/>
        <rect class="fcis-card-badge" x="14" y="11" width="108" height="32" rx="7"/>
        <g class="fcis-mut-before">
          <text x="68" y="32" text-anchor="middle" class="fcis-sans fcis-badge-text">mutable</text>
          <text x="144" y="34" class="fcis-sans fcis-card-title">状態を書き換え</text>
        </g>
        <g class="fcis-mut-after">
          <text x="68" y="32" text-anchor="middle" class="fcis-sans fcis-badge-text">不変値</text>
          <text x="144" y="34" class="fcis-sans fcis-card-title">新しい値を返す</text>
        </g>
      </g>

      <!-- 5. I/O: DB保存 -->
      <g class="fcis-card fcis-c5 fcis-kind-io fcis-moving">
        <rect class="fcis-card-bg" width="576" height="54" rx="11"/>
        <rect class="fcis-card-badge" x="14" y="11" width="108" height="32" rx="7"/>
        <text x="68" y="32" text-anchor="middle" class="fcis-sans fcis-badge-text">I/O</text>
        <text x="144" y="34" class="fcis-sans fcis-card-title">DB保存</text>
      </g>

      <!-- 6. 純粋: 結果メッセージ生成 -->
      <g class="fcis-card fcis-c6 fcis-kind-pure">
        <rect class="fcis-card-bg" width="576" height="54" rx="11"/>
        <rect class="fcis-card-badge" x="14" y="11" width="108" height="32" rx="7"/>
        <text x="68" y="32" text-anchor="middle" class="fcis-sans fcis-badge-text">判断</text>
        <text x="144" y="34" class="fcis-sans fcis-card-title">結果メッセージ生成</text>
      </g>
    </g>
  </svg>
</div>`;
}

export function buildFcisAnimationCss() {
  return `
/* === Functional Core, Imperative Shell Interactive Animation === */
.fcis-stage {
  position: relative;
  display: flex;
  justify-content: center;
  align-items: center;
  width: 100%;
}

.fcis-stage > svg {
  display: block;
  margin: 0.15em auto 0;
  max-height: 400px;
  max-width: 100%;
  width: auto;
  height: auto;
}

.fcis-trigger {
  position: absolute;
  width: 0;
  height: 0;
  overflow: hidden;
  pointer-events: none;
  opacity: 0 !important;
}

.fcis-sans {
  font-family: 'BIZ UDPGothic', 'Noto Sans CJK JP', 'Noto Sans JP', 'Hiragino Sans', sans-serif;
}
.fcis-axis-label { font-size: 16px; font-weight: 800; fill: #6e625a; }
.fcis-card-title { font-size: 21px; font-weight: 700; fill: #181210; }
.fcis-badge-text { font-size: 15px; font-weight: 800; fill: #ffffff; }
.fcis-legend-text { font-size: 17px; font-weight: 700; fill: #221b18; }
.fcis-move-tag { font-size: 16px; font-weight: 800; fill: #b42318; }
.fcis-imm-tag { font-size: 16px; font-weight: 800; fill: #086278; }
.fcis-zone-shell { font-size: 19px; font-weight: 800; fill: #b42318; }
.fcis-zone-core { font-size: 21px; font-weight: 800; fill: #086278; }
.fcis-zone-sub { font-size: 15px; font-weight: 700; fill: #6e625a; }
.fcis-pill-core { font-size: 16px; font-weight: 800; fill: #086278; }

/* Layer visibility */
.fcis-layer {
  transition: opacity 380ms ease;
}
.fcis-layer-step1 { opacity: 1; }
.fcis-layer-step2 { opacity: 0; }
.fcis-layer-step3 { opacity: 0; }

/* Card base styles & smooth motion */
.fcis-card {
  transition: transform 680ms cubic-bezier(0.22, 1, 0.36, 1);
}
.fcis-card-bg {
  stroke-width: 2.2;
  transition: fill 450ms ease, stroke 450ms ease;
}
.fcis-card-badge {
  transition: fill 450ms ease;
}

.fcis-kind-io .fcis-card-bg { fill: #fdeceb; stroke: #e57373; }
.fcis-kind-io .fcis-card-badge { fill: #b42318; }

.fcis-kind-pure .fcis-card-bg { fill: #e5f4f8; stroke: #086278; }
.fcis-kind-pure .fcis-card-badge { fill: #086278; }

.fcis-kind-mut .fcis-card-bg { fill: #fdf2e9; stroke: #cf4a24; }
.fcis-kind-mut .fcis-card-badge { fill: #b03a18; }

.fcis-mut-before { opacity: 1; transition: opacity 320ms ease; }
.fcis-mut-after { opacity: 0; transition: opacity 320ms ease; }

/* Step 1 positions (mixed) */
.fcis-c1 { transform: translateY(48px); }
.fcis-c2 { transform: translateY(120px); }
.fcis-c3 { transform: translateY(192px); }
.fcis-c4 { transform: translateY(264px); }
.fcis-c5 { transform: translateY(336px); }
.fcis-c6 { transform: translateY(408px); }

/* Step 2 guide arrows draw in smoothly */
.fcis-guide-arrow {
  stroke-dasharray: 100;
  stroke-dashoffset: 100;
  transition: stroke-dashoffset 520ms cubic-bezier(0.22, 1, 0.36, 1);
}
.fcis-guide-down { transition-delay: 90ms; }
.fcis-guide-imm { transition-delay: 180ms; }

.fcis-guide-tag {
  opacity: 0;
  transform: scale(0.9);
  transform-box: fill-box;
  transform-origin: center;
  transition: opacity 340ms ease 160ms, transform 400ms cubic-bezier(0.22, 1, 0.36, 1) 160ms;
}
.fcis-guide-tag-2 { transition-delay: 240ms; }
.fcis-guide-tag-3 { transition-delay: 320ms; }

/* Step 3 zone connectors & right callout */
.fcis-zone-arrow {
  stroke-dasharray: 100;
  stroke-dashoffset: 100;
  transition: stroke-dashoffset 360ms cubic-bezier(0.22, 1, 0.36, 1) 420ms;
}
.fcis-zone-arrow-2 { transition-delay: 520ms; }

.fcis-core-callout {
  opacity: 0;
  transform: translate(876px, 250px);
  transition: opacity 420ms ease 380ms, transform 480ms cubic-bezier(0.22, 1, 0.36, 1) 380ms;
}

/* Step 2 state (extract guide) */
.fcis-stage:has([data-fcis-step="2"][data-bespoke-marp-fragment="active"]):not(:has([data-fcis-step="3"][data-bespoke-marp-fragment="active"])) .fcis-layer-step1 {
  opacity: 0;
}
.fcis-stage:has([data-fcis-step="2"][data-bespoke-marp-fragment="active"]):not(:has([data-fcis-step="3"][data-bespoke-marp-fragment="active"])) .fcis-layer-step2 {
  opacity: 1;
}
.fcis-stage:has([data-fcis-step="2"][data-bespoke-marp-fragment="active"]):not(:has([data-fcis-step="3"][data-bespoke-marp-fragment="active"])) .fcis-guide-arrow {
  stroke-dashoffset: 0;
}
.fcis-stage:has([data-fcis-step="2"][data-bespoke-marp-fragment="active"]):not(:has([data-fcis-step="3"][data-bespoke-marp-fragment="active"])) .fcis-guide-tag {
  opacity: 1;
  transform: scale(1);
}
.fcis-stage:has([data-fcis-step="2"][data-bespoke-marp-fragment="active"]):not(:has([data-fcis-step="3"][data-bespoke-marp-fragment="active"])) .fcis-c1 {
  transform: translateY(42px);
}
.fcis-stage:has([data-fcis-step="2"][data-bespoke-marp-fragment="active"]):not(:has([data-fcis-step="3"][data-bespoke-marp-fragment="active"])) .fcis-moving .fcis-card-bg {
  stroke: #b42318;
  stroke-width: 2.6;
  stroke-dasharray: 8 5;
}

/* Step 3 state (separated into Top Shell / Middle Core / Bottom Shell) */
.fcis-stage:has([data-fcis-step="3"][data-bespoke-marp-fragment="active"]) .fcis-layer-step1,
.fcis-stage:has([data-fcis-step="3"][data-bespoke-marp-fragment="active"]) .fcis-layer-step2 {
  opacity: 0;
}
.fcis-stage:has([data-fcis-step="3"][data-bespoke-marp-fragment="active"]) .fcis-layer-step3 {
  opacity: 1;
  transition: opacity 480ms ease 200ms;
}
.fcis-stage:has([data-fcis-step="3"][data-bespoke-marp-fragment="active"]) .fcis-zone-arrow {
  stroke-dashoffset: 0;
}
.fcis-stage:has([data-fcis-step="3"][data-bespoke-marp-fragment="active"]) .fcis-core-callout {
  opacity: 1;
  transform: translate(892px, 250px);
}

.fcis-stage:has([data-fcis-step="3"][data-bespoke-marp-fragment="active"]) .fcis-c1 { transform: translateY(28px); }
.fcis-stage:has([data-fcis-step="3"][data-bespoke-marp-fragment="active"]) .fcis-c3 { transform: translateY(94px); }
.fcis-stage:has([data-fcis-step="3"][data-bespoke-marp-fragment="active"]) .fcis-c2 { transform: translateY(202px); }
.fcis-stage:has([data-fcis-step="3"][data-bespoke-marp-fragment="active"]) .fcis-c4 { transform: translateY(266px); }
.fcis-stage:has([data-fcis-step="3"][data-bespoke-marp-fragment="active"]) .fcis-c6 { transform: translateY(330px); }
.fcis-stage:has([data-fcis-step="3"][data-bespoke-marp-fragment="active"]) .fcis-c5 { transform: translateY(436px); }

.fcis-stage:has([data-fcis-step="3"][data-bespoke-marp-fragment="active"]) .fcis-card-bg {
  fill: #ffffff;
  stroke-dasharray: none;
}
.fcis-stage:has([data-fcis-step="3"][data-bespoke-marp-fragment="active"]) .fcis-kind-mut .fcis-card-bg {
  stroke: #086278;
}
.fcis-stage:has([data-fcis-step="3"][data-bespoke-marp-fragment="active"]) .fcis-kind-mut .fcis-card-badge {
  fill: #086278;
}
.fcis-stage:has([data-fcis-step="3"][data-bespoke-marp-fragment="active"]) .fcis-mut-before {
  opacity: 0;
}
.fcis-stage:has([data-fcis-step="3"][data-bespoke-marp-fragment="active"]) .fcis-mut-after {
  opacity: 1;
  transition: opacity 360ms ease 180ms;
}

/* Overview & Print: show final separated state immediately */
body[data-bespoke-view="overview"] .fcis-layer-step1,
body[data-bespoke-view="overview"] .fcis-layer-step2 { opacity: 0; transition: none; }
body[data-bespoke-view="overview"] .fcis-layer-step3 { opacity: 1; transition: none; }
body[data-bespoke-view="overview"] .fcis-zone-arrow { stroke-dashoffset: 0; transition: none; }
body[data-bespoke-view="overview"] .fcis-core-callout { opacity: 1; transform: translate(892px, 250px); transition: none; }
body[data-bespoke-view="overview"] .fcis-card { transition: none; }
body[data-bespoke-view="overview"] .fcis-c1 { transform: translateY(28px); }
body[data-bespoke-view="overview"] .fcis-c3 { transform: translateY(94px); }
body[data-bespoke-view="overview"] .fcis-c2 { transform: translateY(202px); }
body[data-bespoke-view="overview"] .fcis-c4 { transform: translateY(266px); }
body[data-bespoke-view="overview"] .fcis-c6 { transform: translateY(330px); }
body[data-bespoke-view="overview"] .fcis-c5 { transform: translateY(436px); }
body[data-bespoke-view="overview"] .fcis-card-bg { fill: #ffffff; }
body[data-bespoke-view="overview"] .fcis-kind-mut .fcis-card-bg { stroke: #086278; }
body[data-bespoke-view="overview"] .fcis-kind-mut .fcis-card-badge { fill: #086278; }
body[data-bespoke-view="overview"] .fcis-mut-before { opacity: 0; }
body[data-bespoke-view="overview"] .fcis-mut-after { opacity: 1; }

@media print {
  .fcis-layer-step1, .fcis-layer-step2 { opacity: 0 !important; }
  .fcis-layer-step3 { opacity: 1 !important; }
  .fcis-zone-arrow { stroke-dashoffset: 0 !important; }
  .fcis-core-callout { opacity: 1 !important; transform: translate(892px, 250px) !important; }
  .fcis-c1 { transform: translateY(28px) !important; }
  .fcis-c3 { transform: translateY(94px) !important; }
  .fcis-c2 { transform: translateY(202px) !important; }
  .fcis-c4 { transform: translateY(266px) !important; }
  .fcis-c6 { transform: translateY(330px) !important; }
  .fcis-c5 { transform: translateY(436px) !important; }
  .fcis-card-bg { fill: #ffffff !important; }
  .fcis-kind-mut .fcis-card-bg { stroke: #086278 !important; }
  .fcis-kind-mut .fcis-card-badge { fill: #086278 !important; }
  .fcis-mut-before { opacity: 0 !important; }
  .fcis-mut-after { opacity: 1 !important; }
}

@media (prefers-reduced-motion: reduce) {
  .fcis-layer, .fcis-card, .fcis-card-bg, .fcis-card-badge, .fcis-mut-before, .fcis-mut-after,
  .fcis-guide-arrow, .fcis-guide-tag, .fcis-zone-arrow, .fcis-core-callout {
    transition: none !important;
  }
}
`;
}
