/**
 * Generates an inline animated SVG + CSS for the "値の集合と文脈" (Set of Values & Context) diagram.
 *
 * Driven purely by Marp Bespoke fragments (ArrowRight / Space / ArrowLeft):
 *   - Initial (Step 1): Outer `string` set — all strings (invalid + valid datetime strings)
 *                       coexist indiscriminately inside the dashed crimson `string` space.
 *   - Fragment 1 (Step 2): Invariant narrowing — the teal `DateTimeOffset` subset boundary
 *                          draws/scales in around the valid datetimes, turning them teal while
 *                          the invalid strings recede outside the boundary.
 *   - Fragment 2 (Step 3): Context assignment — curved branching arrows draw rightward from
 *                          `DateTimeOffset` into two distinct context types (`入眠時刻` & `起床時刻`),
 *                          and the crimson `≠ 別の型` barrier locks in between them.
 */

export function buildTypeSetAnimatedHtml() {
  return `<div class="ts-stage" role="img" aria-label="型は値の集合（不変条件による絞り込み）と文脈（入眠時刻・起床時刻などの意味付け）を表現するアニメーション図">
  <span class="ts-trigger" data-ts-step="2"></span>
  <span class="ts-trigger" data-ts-step="3"></span>
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1160 470" width="1160" height="470">
    <defs>
      <marker id="ts-arr-teal" viewBox="0 0 10 10" refX="7.5" refY="5" markerWidth="5.2" markerHeight="5.2" orient="auto">
        <path d="M 1 1.5 L 8.5 5 L 1 8.5 z" fill="#086278"/>
      </marker>
      <marker id="ts-arr-terra" viewBox="0 0 10 10" refX="7.5" refY="5" markerWidth="5.2" markerHeight="5.2" orient="auto">
        <path d="M 1 1.5 L 8.5 5 L 1 8.5 z" fill="#cf4a24"/>
      </marker>
    </defs>

    <!-- Slide-matching background -->
    <rect width="1160" height="470" fill="#fffdf9"/>

    <!-- =========================================================
         LEFT: ① 値の集合（不変条件）
         ========================================================= -->
    <g class="ts-sans">
      <circle cx="40" cy="28" r="16" fill="#086278"/>
      <text x="40" y="34" text-anchor="middle" class="ts-num-badge">1</text>
      <text x="68" y="35" class="ts-sec-title">値の集合（不変条件）</text>
      <text x="24" y="62" class="ts-sec-sub">不正な値を排除し、有効な値だけが入る範囲を定める</text>

      <!-- Outer Set: string (all possible strings) -->
      <rect class="ts-outer-box" x="24" y="82" width="486" height="362" rx="32" fill="#fdeceb" fill-opacity="0.58" stroke="#e57373" stroke-width="2.5" stroke-dasharray="9 6"/>
      <text x="50" y="116" class="ts-mono ts-type-name-ng">string</text>
      <text x="138" y="115" font-size="14" font-weight="700" fill="#b42318">あらゆる文字列（無限・不正値も含む）</text>

      <!-- Invalid values outside DateTimeOffset -->
      <g class="ts-invalid-group">
        <g transform="translate(48, 134)">
          <rect width="76" height="32" rx="8" fill="#ffffff" stroke="#e57373" stroke-width="1.6"/>
          <text x="38" y="21" text-anchor="middle" class="ts-mono ts-chip-ng">"abc"</text>
        </g>
        <g transform="translate(136, 134)">
          <rect width="54" height="32" rx="8" fill="#ffffff" stroke="#e57373" stroke-width="1.6"/>
          <text x="27" y="21" text-anchor="middle" class="ts-mono ts-chip-ng">""</text>
        </g>
        <g transform="translate(202, 134)">
          <rect width="88" height="32" rx="8" fill="#ffffff" stroke="#e57373" stroke-width="1.6"/>
          <text x="44" y="21" text-anchor="middle" class="ts-mono ts-chip-ng">"99:99"</text>
        </g>
        <g transform="translate(302, 134)">
          <rect width="122" height="32" rx="8" fill="#ffffff" stroke="#e57373" stroke-width="1.6"/>
          <text x="61" y="21" text-anchor="middle" class="ts-mono ts-chip-ng">"2026/99/99"</text>
        </g>
        <g transform="translate(436, 134)">
          <rect width="50" height="32" rx="8" fill="#ffffff" stroke="#e57373" stroke-width="1.6"/>
          <text x="25" y="21" text-anchor="middle" class="ts-mono ts-chip-ng">...</text>
        </g>
      </g>

      <!-- Inner Subset: DateTimeOffset boundary (appears in Step 2) -->
      <g class="ts-subset-shell">
        <rect x="48" y="196" width="438" height="224" rx="24" fill="#e5f4f8" stroke="#086278" stroke-width="3"/>
        <text x="72" y="232" class="ts-mono ts-type-name-ok">DateTimeOffset</text>
        <rect x="334" y="210" width="130" height="28" rx="14" fill="#086278"/>
        <text x="399" y="229" text-anchor="middle" font-size="13" font-weight="800" fill="#ffffff">有効な日時のみ</text>
      </g>

      <!-- Valid datetime chips: visible from Step 1 (as raw strings), highlighted as teal in Step 2 -->
      <g class="ts-valid-chips">
        <g transform="translate(72, 256)">
          <rect class="ts-valid-chip-bg" width="186" height="40" rx="10"/>
          <text x="93" y="25" text-anchor="middle" class="ts-mono ts-valid-chip-text ts-raw-only">"2026-12-20 21:30"</text>
          <text x="93" y="25" text-anchor="middle" class="ts-mono ts-valid-chip-text ts-typed-only">2026-12-20 21:30</text>
        </g>
        <g transform="translate(276, 256)">
          <rect class="ts-valid-chip-bg" width="186" height="40" rx="10"/>
          <text x="93" y="25" text-anchor="middle" class="ts-mono ts-valid-chip-text ts-raw-only">"2026-12-21 06:45"</text>
          <text x="93" y="25" text-anchor="middle" class="ts-mono ts-valid-chip-text ts-typed-only">2026-12-21 06:45</text>
        </g>
        <g transform="translate(72, 310)">
          <rect class="ts-valid-chip-bg" width="186" height="40" rx="10"/>
          <text x="93" y="25" text-anchor="middle" class="ts-mono ts-valid-chip-text ts-raw-only">"2026-12-21 13:15"</text>
          <text x="93" y="25" text-anchor="middle" class="ts-mono ts-valid-chip-text ts-typed-only">2026-12-21 13:15</text>
        </g>
        <g transform="translate(276, 310)">
          <rect class="ts-valid-chip-bg" width="74" height="40" rx="10"/>
          <text x="37" y="25" text-anchor="middle" class="ts-mono ts-valid-chip-text ts-raw-only">...</text>
          <text x="37" y="25" text-anchor="middle" class="ts-mono ts-valid-chip-text ts-typed-only">...</text>
        </g>
      </g>

      <!-- Step 1 subtle note vs Step 2 invariant guarantee note -->
      <text x="267" y="394" text-anchor="middle" font-size="14" font-weight="700" fill="#b42318" class="ts-s1-note">有効な日時も不正な文字列も同じ string に混在</text>
      <text x="267" y="394" text-anchor="middle" font-size="14" font-weight="800" fill="#086278" class="ts-s2-note">✓ 境界での検証後は「必ず有効な日時」と保証</text>
    </g>

    <!-- =========================================================
         CENTER: Branching Arrows (Adding Context — Step 3)
         ========================================================= -->
    <g class="ts-sans ts-branch-group">
      <!-- Top branch -> 入眠時刻 -->
      <path class="ts-arrow-path ts-arrow-sleep" pathLength="100" d="M 490 286 C 562 286, 584 172, 658 172" fill="none" stroke="#086278" stroke-width="3.8" stroke-linecap="round" marker-end="url(#ts-arr-teal)"/>
      <!-- Bottom branch -> 起床時刻 -->
      <path class="ts-arrow-path ts-arrow-wake" pathLength="100" d="M 490 330 C 562 330, 584 362, 658 362" fill="none" stroke="#cf4a24" stroke-width="3.8" stroke-linecap="round" marker-end="url(#ts-arr-terra)"/>

      <!-- Label pill -->
      <g class="ts-branch-pill">
        <rect x="533" y="290" width="116" height="34" rx="17" fill="#fffdf9" stroke="#d8cdc0" stroke-width="2"/>
        <text x="591" y="312" text-anchor="middle" font-size="14" font-weight="800" fill="#463a33">文脈を付与</text>
      </g>
    </g>

    <!-- =========================================================
         RIGHT: ② 文脈（意味・通過した操作 — Step 3）
         ========================================================= -->
    <g class="ts-sans ts-right-panel">
      <g class="ts-right-header">
        <circle cx="688" cy="28" r="16" fill="#cf4a24"/>
        <text x="688" y="34" text-anchor="middle" class="ts-num-badge">2</text>
        <text x="716" y="35" class="ts-sec-title">文脈（意味・役割）</text>
        <text x="672" y="62" class="ts-sec-sub">同じ値の集合でも別の型に分け、取り違えを防ぐ</text>
      </g>

      <!-- Context Card 1: 入眠時刻 -->
      <g class="ts-ctx-card ts-ctx-sleep" transform="translate(672, 92)">
        <rect width="464" height="146" rx="22" fill="#e5f4f8" stroke="#086278" stroke-width="3"/>
        <rect x="20" y="18" width="102" height="30" rx="8" fill="#086278"/>
        <text x="71" y="38" text-anchor="middle" font-size="14" font-weight="800" fill="#ffffff">文脈：入眠</text>
        <text x="136" y="41" class="ts-ctx-title-sleep">入眠時刻</text>

        <rect x="20" y="64" width="424" height="60" rx="12" fill="#ffffff" stroke="#66b2c7" stroke-width="1.8"/>
        <text x="40" y="100" class="ts-mono ts-val-main">2026-12-20 21:30</text>
        <rect x="282" y="79" width="144" height="30" rx="8" fill="#f9f5ef" stroke="#d8cdc0" stroke-width="1.2"/>
        <text x="354" y="99" text-anchor="middle" class="ts-mono ts-val-tag">DateTimeOffset</text>
      </g>

      <!-- Non-interchangeable divider -->
      <g class="ts-barrier">
        <line x1="688" y1="268" x2="1120" y2="268" stroke="#d8cdc0" stroke-width="2" stroke-dasharray="6 5"/>
        <rect x="748" y="250" width="312" height="36" rx="18" fill="#fdeceb" stroke="#e57373" stroke-width="2"/>
        <text x="904" y="273" text-anchor="middle" font-size="13.5" font-weight="800" fill="#b42318">≠ 別の型（取り違えはコンパイルエラー）</text>
      </g>

      <!-- Context Card 2: 起床時刻 -->
      <g class="ts-ctx-card ts-ctx-wake" transform="translate(672, 298)">
        <rect width="464" height="146" rx="22" fill="#fdf2e9" stroke="#cf4a24" stroke-width="3"/>
        <rect x="20" y="18" width="102" height="30" rx="8" fill="#cf4a24"/>
        <text x="71" y="38" text-anchor="middle" font-size="14" font-weight="800" fill="#ffffff">文脈：起床</text>
        <text x="136" y="41" class="ts-ctx-title-wake">起床時刻</text>

        <rect x="20" y="64" width="424" height="60" rx="12" fill="#ffffff" stroke="#e0a986" stroke-width="1.8"/>
        <text x="40" y="100" class="ts-mono ts-val-main">2026-12-21 06:45</text>
        <rect x="282" y="79" width="144" height="30" rx="8" fill="#f9f5ef" stroke="#d8cdc0" stroke-width="1.2"/>
        <text x="354" y="99" text-anchor="middle" class="ts-mono ts-val-tag">DateTimeOffset</text>
      </g>
    </g>
  </svg>
</div>`;
}

export function buildTypeSetAnimationCss() {
  return `
/* === Type Set & Context Interactive Animation === */
.ts-stage {
  position: relative;
  display: flex;
  justify-content: center;
  align-items: center;
  width: 100%;
}

.ts-stage > svg {
  display: block;
  margin: 0.2em auto 0;
  max-height: 460px;
  max-width: 100%;
  width: auto;
  height: auto;
}

.ts-trigger {
  position: absolute;
  width: 0;
  height: 0;
  overflow: hidden;
  pointer-events: none;
  opacity: 0 !important;
}

.ts-sans { font-family: 'BIZ UDPGothic', 'Noto Sans CJK JP', 'Noto Sans JP', 'Hiragino Sans', sans-serif; }
.ts-mono { font-family: 'Cascadia Code', 'Noto Sans Mono CJK JP', 'Consolas', monospace; }
.ts-sec-title { font-size: 21px; font-weight: 800; fill: #181210; }
.ts-sec-sub { font-size: 14.5px; font-weight: 600; fill: #6e625a; }
.ts-num-badge { font-size: 17px; font-weight: 800; fill: #ffffff; }
.ts-type-name-ng { font-size: 20px; font-weight: 800; fill: #b42318; }
.ts-type-name-ok { font-size: 20px; font-weight: 800; fill: #086278; }
.ts-ctx-title-sleep { font-size: 22px; font-weight: 800; fill: #086278; }
.ts-ctx-title-wake { font-size: 22px; font-weight: 800; fill: #b03a18; }
.ts-chip-ng { font-size: 14px; font-weight: 700; fill: #b42318; }
.ts-val-main { font-size: 17px; font-weight: 700; fill: #181210; }
.ts-val-tag { font-size: 12.5px; font-weight: 700; fill: #6e625a; }

/* === STEP 1 (Initial): Raw string space === */
.ts-outer-box {
  transition: fill-opacity 420ms ease;
}
.ts-invalid-group {
  opacity: 1;
  transition: opacity 420ms ease;
}
.ts-subset-shell {
  opacity: 0;
  transform: scale(0.92);
  transform-box: fill-box;
  transform-origin: center;
  transition: opacity 440ms cubic-bezier(0.22, 1, 0.36, 1), transform 500ms cubic-bezier(0.22, 1, 0.36, 1);
}
.ts-valid-chip-bg {
  fill: #ffffff;
  stroke: #e57373;
  stroke-width: 1.8;
  transition: fill 400ms ease, stroke 400ms ease;
}
.ts-valid-chip-text {
  font-size: 14.2px;
  font-weight: 700;
  transition: opacity 320ms ease, fill 400ms ease;
}
.ts-raw-only {
  fill: #6e625a;
  opacity: 1;
}
.ts-typed-only {
  fill: #086278;
  opacity: 0;
}
.ts-s1-note {
  opacity: 1;
  transition: opacity 300ms ease;
}
.ts-s2-note {
  opacity: 0;
  transition: opacity 380ms ease 140ms;
}

/* Step 3 elements hidden initially */
.ts-arrow-path {
  stroke-dasharray: 100;
  stroke-dashoffset: 100;
  opacity: 0;
  transition: stroke-dashoffset 560ms cubic-bezier(0.22, 1, 0.36, 1), opacity 180ms ease;
}
.ts-branch-pill {
  opacity: 0;
  transform: scale(0.86);
  transform-box: fill-box;
  transform-origin: center;
  transition: opacity 360ms ease 120ms, transform 420ms cubic-bezier(0.22, 1, 0.36, 1) 120ms;
}
.ts-right-header {
  opacity: 0;
  transition: opacity 380ms ease;
}
.ts-ctx-card {
  opacity: 0;
  transition: opacity 440ms cubic-bezier(0.22, 1, 0.36, 1), transform 520ms cubic-bezier(0.22, 1, 0.36, 1);
}
.ts-ctx-sleep {
  transform: translate(652px, 92px);
}
.ts-ctx-wake {
  transform: translate(652px, 298px);
}
.ts-barrier {
  opacity: 0;
  transform: scale(0.88);
  transform-box: fill-box;
  transform-origin: center;
  transition: opacity 420ms ease 420ms, transform 460ms cubic-bezier(0.22, 1, 0.36, 1) 420ms;
}

/* === STEP 2: Invariant narrowing into DateTimeOffset === */
.ts-stage:has([data-ts-step="2"][data-bespoke-marp-fragment="active"]) .ts-subset-shell {
  opacity: 1;
  transform: scale(1);
}
.ts-stage:has([data-ts-step="2"][data-bespoke-marp-fragment="active"]) .ts-invalid-group {
  opacity: 0.56;
}
.ts-stage:has([data-ts-step="2"][data-bespoke-marp-fragment="active"]) .ts-valid-chip-bg {
  fill: #ffffff;
  stroke: #66b2c7;
}
.ts-stage:has([data-ts-step="2"][data-bespoke-marp-fragment="active"]) .ts-raw-only {
  opacity: 0;
}
.ts-stage:has([data-ts-step="2"][data-bespoke-marp-fragment="active"]) .ts-typed-only {
  opacity: 1;
}
.ts-stage:has([data-ts-step="2"][data-bespoke-marp-fragment="active"]) .ts-s1-note {
  opacity: 0;
}
.ts-stage:has([data-ts-step="2"][data-bespoke-marp-fragment="active"]) .ts-s2-note {
  opacity: 1;
}

/* === STEP 3: Context assignment into distinct types === */
.ts-stage:has([data-ts-step="3"][data-bespoke-marp-fragment="active"]) .ts-right-header {
  opacity: 1;
}
.ts-stage:has([data-ts-step="3"][data-bespoke-marp-fragment="active"]) .ts-arrow-path {
  stroke-dashoffset: 0;
  opacity: 1;
}
.ts-stage:has([data-ts-step="3"][data-bespoke-marp-fragment="active"]) .ts-arrow-wake {
  transition-delay: 100ms;
}
.ts-stage:has([data-ts-step="3"][data-bespoke-marp-fragment="active"]) .ts-branch-pill {
  opacity: 1;
  transform: scale(1);
}
.ts-stage:has([data-ts-step="3"][data-bespoke-marp-fragment="active"]) .ts-ctx-sleep {
  opacity: 1;
  transform: translate(672px, 92px);
  transition-delay: 180ms;
}
.ts-stage:has([data-ts-step="3"][data-bespoke-marp-fragment="active"]) .ts-ctx-wake {
  opacity: 1;
  transform: translate(672px, 298px);
  transition-delay: 280ms;
}
.ts-stage:has([data-ts-step="3"][data-bespoke-marp-fragment="active"]) .ts-barrier {
  opacity: 1;
  transform: scale(1);
}

/* Overview & Print: show complete final state */
body[data-bespoke-view="overview"] .ts-subset-shell,
body[data-bespoke-view="overview"] .ts-typed-only,
body[data-bespoke-view="overview"] .ts-s2-note,
body[data-bespoke-view="overview"] .ts-right-header,
body[data-bespoke-view="overview"] .ts-branch-pill,
body[data-bespoke-view="overview"] .ts-barrier {
  opacity: 1;
  transform: none;
  transition: none;
}
body[data-bespoke-view="overview"] .ts-raw-only,
body[data-bespoke-view="overview"] .ts-s1-note {
  opacity: 0;
  transition: none;
}
body[data-bespoke-view="overview"] .ts-valid-chip-bg {
  stroke: #66b2c7;
  transition: none;
}
body[data-bespoke-view="overview"] .ts-arrow-path {
  stroke-dashoffset: 0;
  opacity: 1;
  transition: none;
}
body[data-bespoke-view="overview"] .ts-ctx-sleep {
  opacity: 1;
  transform: translate(672px, 92px);
  transition: none;
}
body[data-bespoke-view="overview"] .ts-ctx-wake {
  opacity: 1;
  transform: translate(672px, 298px);
  transition: none;
}

@media print {
  .ts-subset-shell, .ts-typed-only, .ts-s2-note, .ts-right-header, .ts-branch-pill, .ts-barrier {
    opacity: 1 !important;
    transform: none !important;
  }
  .ts-raw-only, .ts-s1-note { opacity: 0 !important; }
  .ts-valid-chip-bg { stroke: #66b2c7 !important; }
  .ts-arrow-path { stroke-dashoffset: 0 !important; opacity: 1 !important; }
  .ts-ctx-sleep { opacity: 1 !important; transform: translate(672px, 92px) !important; }
  .ts-ctx-wake { opacity: 1 !important; transform: translate(672px, 298px) !important; }
}

@media (prefers-reduced-motion: reduce) {
  .ts-outer-box, .ts-invalid-group, .ts-subset-shell, .ts-valid-chip-bg,
  .ts-valid-chip-text, .ts-s1-note, .ts-s2-note, .ts-arrow-path,
  .ts-branch-pill, .ts-right-header, .ts-ctx-card, .ts-barrier {
    transition: none !important;
  }
}
`;
}
