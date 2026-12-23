/**
 * Generates an inline animated SVG + CSS starting from a standard mutable class (Before),
 * showing how its open constructor and setter break type invariants, and how Encapsulation
 * (restricting the entry point) + Immutability (on the type) seal those holes.
 *
 * Driven purely by Marp Bespoke fragments (ArrowRight / Space / ArrowLeft):
 *   - Initial (Step 1 - Before): Ordinary mutable class — open `new` constructor & mutable setter
 *                                exist alongside the validation function.
 *   - Fragment 1 (Step 2 - Break): Invalid values pass through those openings, corrupting `記録完了`
 *                                  to `21:30 > 20:00` and forcing `if` guards downstream.
 *   - Fragment 2 (Step 3 - After): Entry becomes "カプセル化（唯一の入口）" (blocking raw `new`)
 *                                  and `記録完了` becomes "不変" (blocking setter writes).
 */

export function buildImmutableAnimatedHtml() {
  return `<div class="imm-stage" role="img" aria-label="普通のmutableなclass実装（素のコンストラクタとセッターあり）から、型の宣言が破られ、カプセル化と不変性で防ぐまでの3ステップ図解">
  <span class="imm-trigger" data-imm-step="2"></span>
  <span class="imm-trigger" data-imm-step="3"></span>
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1160 436" width="1160" height="436">
    <defs>
      <marker id="imm-arr-teal" viewBox="0 0 10 10" refX="7.5" refY="5" markerWidth="5" markerHeight="5" orient="auto">
        <path d="M 1 1.5 L 8.5 5 L 1 8.5 z" fill="#086278"/>
      </marker>
      <marker id="imm-arr-terra" viewBox="0 0 10 10" refX="7.5" refY="5" markerWidth="5" markerHeight="5" orient="auto">
        <path d="M 1 1.5 L 8.5 5 L 1 8.5 z" fill="#cf4a24"/>
      </marker>
      <marker id="imm-arr-muted" viewBox="0 0 10 10" refX="7.5" refY="5" markerWidth="5" markerHeight="5" orient="auto">
        <path d="M 1 1.5 L 8.5 5 L 1 8.5 z" fill="#6e625a"/>
      </marker>
      <marker id="imm-arr-red" viewBox="0 0 10 10" refX="7.5" refY="5" markerWidth="5.2" markerHeight="5.2" orient="auto">
        <path d="M 1 1.5 L 8.5 5 L 1 8.5 z" fill="#b42318"/>
      </marker>
    </defs>

    <!-- Slide-matching background -->
    <rect width="1160" height="436" fill="#fffdf9"/>

    <!-- =========================================================
         MAIN PIPELINE (LEFT: Entry, CENTER: 記録完了, RIGHT: Downstream)
         ========================================================= -->
    <!-- Left: Entry Gate (becomes encapsulated single entry in Step 3) -->
    <g transform="translate(24, 42)" class="imm-sans">
      <rect class="imm-gate-bg" width="268" height="168" rx="18"/>

      <!-- Step 1 & 2 label -->
      <g class="imm-gate-s12">
        <rect x="18" y="16" width="108" height="28" rx="8" fill="#6e625a"/>
        <text x="72" y="35" text-anchor="middle" font-size="13.5" font-weight="800" fill="#ffffff">検証関数</text>
      </g>
      <!-- Step 3 label: Encapsulation (single entry point) -->
      <g class="imm-gate-s3">
        <rect x="18" y="16" width="232" height="30" rx="8" fill="#086278"/>
        <text x="134" y="36" text-anchor="middle" font-size="14" font-weight="800" fill="#ffffff">カプセル化（唯一の入口）</text>
      </g>

      <text x="134" y="80" text-anchor="middle" font-size="14.5" font-weight="800" fill="#181210" class="imm-mono">起床を記録する(入眠記録, 起床)</text>

      <rect x="18" y="96" width="232" height="52" rx="10" fill="#ffffff" class="imm-gate-inner"/>
      <text x="134" y="119" text-anchor="middle" font-size="15" font-weight="800" class="imm-gate-check">入眠 ≦ 起床 を検証</text>
      <text x="134" y="139" text-anchor="middle" font-size="13" font-weight="700" fill="#6e625a" class="imm-gate-s12">※ただし迂回できる</text>
      <text x="134" y="139" text-anchor="middle" font-size="13" font-weight="800" fill="#086278" class="imm-gate-s3">唯一の入口</text>
    </g>

    <!-- Arrow: Entry -> 記録完了 -->
    <line x1="296" y1="126" x2="338" y2="126" class="imm-flow-left-s12" stroke="#6e625a" stroke-width="3.2" marker-end="url(#imm-arr-muted)"/>
    <line x1="296" y1="126" x2="338" y2="126" class="imm-flow-left-s3" stroke="#086278" stroke-width="3.6" marker-end="url(#imm-arr-teal)"/>

    <!-- Center: 記録完了 Object Card (Step 1: mutable class -> Step 2: broken -> Step 3: immutable) -->
    <g transform="translate(348, 32)" class="imm-sans">
      <rect class="imm-obj-bg" width="380" height="188" rx="20"/>
      <text x="22" y="42" font-size="24" font-weight="800" class="imm-obj-title">記録完了</text>

      <!-- Top-right property badge -->
      <g class="imm-obj-badge-s1">
        <rect x="184" y="18" width="176" height="30" rx="15" fill="#cf4a24"/>
        <text x="272" y="38" text-anchor="middle" font-size="13.5" font-weight="800" fill="#ffffff">class（mutable）</text>
      </g>
      <g class="imm-obj-badge-s2">
        <rect x="176" y="18" width="184" height="30" rx="15" fill="#b42318"/>
        <text x="268" y="38" text-anchor="middle" font-size="14" font-weight="800" fill="#ffffff">× 宣言が破られた</text>
      </g>
      <g class="imm-obj-badge-s3">
        <rect x="188" y="18" width="172" height="30" rx="15" fill="#086278"/>
        <text x="274" y="38" text-anchor="middle" font-size="14" font-weight="800" fill="#ffffff">不変（immutable）</text>
      </g>

      <!-- Inner Value Box -->
      <rect x="20" y="64" width="340" height="102" rx="14" fill="#ffffff" class="imm-obj-inner"/>

      <!-- 入眠 field -->
      <text x="88" y="92" text-anchor="middle" font-size="14" font-weight="700" fill="#6e625a">入眠</text>
      <text x="88" y="128" text-anchor="middle" font-size="25" font-weight="800" fill="#181210" class="imm-mono">21:30</text>

      <!-- Comparator (<= vs >) -->
      <text x="190" y="126" text-anchor="middle" font-size="28" font-weight="900" class="imm-cmp-ok">≦</text>
      <g class="imm-cmp-ng">
        <circle cx="190" cy="116" r="20" fill="#fdeceb" stroke="#b42318" stroke-width="2"/>
        <text x="190" y="125" text-anchor="middle" font-size="26" font-weight="900" fill="#b42318">&gt;</text>
      </g>

      <!-- 起床 field (valid 06:45 vs corrupted 20:00) -->
      <text x="292" y="92" text-anchor="middle" font-size="14" font-weight="700" fill="#6e625a">起床</text>
      <text x="292" y="128" text-anchor="middle" font-size="25" font-weight="800" fill="#181210" class="imm-mono imm-wake-ok">06:45</text>
      <g class="imm-wake-ng">
        <rect x="238" y="100" width="108" height="40" rx="8" fill="#fdeceb" stroke="#e57373" stroke-width="2"/>
        <text x="292" y="128" text-anchor="middle" font-size="25" font-weight="800" fill="#b42318" class="imm-mono">20:00</text>
      </g>

      <!-- Subtle bottom note inside object -->
      <text x="190" y="156" text-anchor="middle" font-size="13" font-weight="700" fill="#b03a18" class="imm-obj-badge-s1">いまはたまたま 入眠 ≦ 起床</text>
      <text x="190" y="156" text-anchor="middle" font-size="13" font-weight="800" fill="#086278" class="imm-obj-badge-s3">✓ ずっと 入眠 ≦ 起床 のまま</text>
    </g>

    <!-- Arrow: 記録完了 -> Downstream -->
    <line x1="732" y1="126" x2="796" y2="126" class="imm-flow-right-s1" stroke="#6e625a" stroke-width="3.2" marker-end="url(#imm-arr-muted)"/>
    <line x1="732" y1="126" x2="796" y2="126" class="imm-flow-right-s2" stroke="#b42318" stroke-width="3.6" stroke-dasharray="7 5" marker-end="url(#imm-arr-red)"/>
    <line x1="732" y1="126" x2="796" y2="126" class="imm-flow-right-s3" stroke="#086278" stroke-width="3.6" marker-end="url(#imm-arr-teal)"/>

    <!-- Right: Downstream Processing -->
    <g transform="translate(806, 32)" class="imm-sans">
      <rect class="imm-down-bg" width="330" height="188" rx="20"/>

      <!-- Red 'if' defense bar (Step 2 only) -->
      <g class="imm-down-if">
        <path d="M 0 20 A 20 20 0 0 1 20 0 L 54 0 L 54 188 L 20 188 A 20 20 0 0 1 0 168 Z" fill="#b42318"/>
        <text x="27" y="101" text-anchor="middle" font-size="19" font-weight="800" fill="#ffffff" class="imm-mono">if</text>
      </g>

      <g class="imm-down-content">
        <text x="165" y="40" text-anchor="middle" font-size="19" font-weight="800" fill="#181210">後続の処理</text>

        <rect x="45" y="58" width="240" height="40" rx="9" fill="#f9f5ef" stroke="#d8cdc0" stroke-width="1.5"/>
        <text x="165" y="84" text-anchor="middle" font-size="15.5" font-weight="700" fill="#221b18">合計睡眠時間を集計する</text>

        <rect x="45" y="108" width="240" height="40" rx="9" fill="#f9f5ef" stroke="#d8cdc0" stroke-width="1.5"/>
        <text x="165" y="134" text-anchor="middle" font-size="15.5" font-weight="700" fill="#221b18">睡眠時間を表示する</text>

        <text x="165" y="172" text-anchor="middle" font-size="14" font-weight="700" fill="#6e625a" class="imm-down-note-s1">入眠 ≦ 起床 を期待している</text>
        <text x="165" y="172" text-anchor="middle" font-size="14.5" font-weight="800" fill="#b42318" class="imm-down-note-s2">× 毎回 if が必要</text>
        <text x="165" y="172" text-anchor="middle" font-size="14.5" font-weight="800" fill="#086278" class="imm-down-note-s3">✓ if 不要</text>
      </g>
    </g>

    <!-- =========================================================
         BOTTOM: 2 OPENINGS IN ORDINARY CLASS (Visible from Step 1!)
         ========================================================= -->
    <g class="imm-sans">
      <!-- Opening 1 (Bottom Left): Raw constructor -->
      <g class="imm-bd-card" transform="translate(24, 316)">
        <rect class="imm-bd-bg" width="388" height="96" rx="16"/>
        <rect class="imm-bd-badge" x="18" y="14" width="160" height="26" rx="7"/>
        <text x="98" y="32" text-anchor="middle" font-size="13.5" font-weight="800" fill="#ffffff">素のコンストラクタ</text>
        <text x="18" y="74" font-size="17" font-weight="800" fill="#181210" class="imm-mono imm-code-s1">new 記録完了(入眠, 起床)</text>
        <text x="18" y="74" font-size="17" font-weight="800" fill="#181210" class="imm-mono imm-code-s23">new 記録完了(21:30, 20:00)</text>
      </g>

      <!-- Opening 2 (Bottom Right): Mutable setter -->
      <g class="imm-bd-card" transform="translate(492, 316)">
        <rect class="imm-bd-bg" width="388" height="96" rx="16"/>
        <rect class="imm-bd-badge" x="18" y="14" width="166" height="26" rx="7"/>
        <text x="101" y="32" text-anchor="middle" font-size="13.5" font-weight="800" fill="#ffffff">セッター（mutable）</text>
        <text x="18" y="74" font-size="17" font-weight="800" fill="#181210" class="imm-mono imm-code-s1">記録.起床 = 任意の時刻;</text>
        <text x="18" y="74" font-size="17" font-weight="800" fill="#181210" class="imm-mono imm-code-s23">記録.起床 = 20:00;</text>
      </g>

      <!-- Step 1: Open paths (terracotta dashed — allowed in ordinary class) -->
      <g class="imm-open-arrows">
        <path class="imm-open-path" d="M 300 314 C 330 270, 386 262, 418 228" fill="none" stroke="#cf4a24" stroke-width="3.2" stroke-dasharray="7 5" marker-end="url(#imm-arr-terra)"/>
        <path class="imm-open-path" d="M 638 314 L 638 228" fill="none" stroke="#cf4a24" stroke-width="3.2" stroke-dasharray="7 5" marker-end="url(#imm-arr-terra)"/>
      </g>

      <!-- Step 2: Attack Arrows piercing into 記録完了 (solid crimson, draw upward) -->
      <g class="imm-attack-arrows">
        <path class="imm-attack-path" pathLength="100" d="M 300 314 C 330 270, 386 262, 418 228" fill="none" stroke="#b42318" stroke-width="4.4" marker-end="url(#imm-arr-red)"/>
        <path class="imm-attack-path imm-attack-path-2" pathLength="100" d="M 638 314 L 638 228" fill="none" stroke="#b42318" stroke-width="4.4" marker-end="url(#imm-arr-red)"/>
      </g>

      <!-- Step 3: Blocked Arrows pointing to Entry (left) & 記録完了 (center) -->
      <g class="imm-blocked">
        <!-- Raw constructor -> blocked right under Entry -->
        <line x1="158" y1="314" x2="158" y2="258" stroke="#b42318" stroke-opacity="0.5" stroke-width="3.5" stroke-dasharray="5 4"/>
        <g transform="translate(158, 238)">
          <g class="imm-shield-badge">
            <circle r="17" fill="#b42318"/>
            <text y="6.5" text-anchor="middle" font-size="21" font-weight="900" fill="#ffffff">×</text>
          </g>
        </g>
        <text x="183" y="244" text-anchor="start" font-size="14" font-weight="800" fill="#b42318">コンパイルエラー</text>

        <!-- Mutable setter -> blocked right under 記録完了 (immutable) -->
        <line x1="638" y1="314" x2="638" y2="266" stroke="#b42318" stroke-opacity="0.5" stroke-width="3.5" stroke-dasharray="5 4"/>
        <g transform="translate(638, 248)">
          <g class="imm-shield-badge imm-shield-badge-2">
            <circle r="17" fill="#b42318"/>
            <text y="6.5" text-anchor="middle" font-size="21" font-weight="900" fill="#ffffff">×</text>
          </g>
        </g>
        <text x="663" y="254" text-anchor="start" font-size="14" font-weight="800" fill="#b42318">コンパイルエラー</text>
      </g>
    </g>
  </svg>
</div>`;
}

export function buildImmutableAnimationCss() {
  return `
/* === Smart Constructor & Immutability Interactive Animation === */
.imm-stage {
  position: relative;
  display: flex;
  justify-content: center;
  align-items: center;
  width: 100%;
}

.imm-stage > svg {
  display: block;
  margin: 0.15em auto 0;
  max-height: 410px;
  max-width: 100%;
  width: auto;
  height: auto;
}

.imm-trigger {
  position: absolute;
  width: 0;
  height: 0;
  overflow: hidden;
  pointer-events: none;
  opacity: 0 !important;
}

.imm-sans {
  font-family: 'BIZ UDPGothic', 'Noto Sans CJK JP', 'Noto Sans JP', 'Hiragino Sans', sans-serif;
}
.imm-mono {
  font-family: 'Cascadia Code', 'Noto Sans Mono CJK JP', 'Consolas', monospace;
}

/* Base transitions */
.imm-open-arrows,
.imm-attack-arrows,
.imm-blocked,
.imm-obj-badge-s1,
.imm-obj-badge-s2,
.imm-obj-badge-s3,
.imm-cmp-ok,
.imm-cmp-ng,
.imm-wake-ok,
.imm-wake-ng,
.imm-down-if,
.imm-down-note-s1,
.imm-down-note-s2,
.imm-down-note-s3,
.imm-flow-left-s12,
.imm-flow-left-s3,
.imm-flow-right-s1,
.imm-flow-right-s2,
.imm-flow-right-s3,
.imm-gate-s12,
.imm-gate-s3,
.imm-code-s1,
.imm-code-s23,
.imm-bd-card {
  transition: opacity 380ms ease;
}

.imm-down-content {
  transition: transform 420ms cubic-bezier(0.22, 1, 0.36, 1);
}

.imm-gate-bg,
.imm-gate-inner,
.imm-gate-check,
.imm-obj-bg,
.imm-obj-inner,
.imm-obj-title,
.imm-cmp-ok,
.imm-down-bg,
.imm-bd-bg,
.imm-bd-badge {
  transition: fill 380ms ease, stroke 380ms ease, stroke-width 380ms ease;
}

/* === INITIAL STATE: STEP 1 (Before: Ordinary mutable class) === */
.imm-gate-bg { fill: #f9f5ef; stroke: #d8cdc0; stroke-width: 2.2; }
.imm-gate-inner { stroke: #d8cdc0; stroke-width: 1.5; }
.imm-gate-check { fill: #463a33; }
.imm-gate-s12 { opacity: 1; }
.imm-gate-s3 { opacity: 0; }
.imm-flow-left-s12 { opacity: 1; }
.imm-flow-left-s3 { opacity: 0; }

.imm-obj-bg { fill: #fdf2e9; stroke: #cf4a24; stroke-width: 3; }
.imm-obj-title { fill: #b03a18; }
.imm-obj-inner { stroke: #e0a986; stroke-width: 1.8; }
.imm-obj-badge-s1 { opacity: 1; }
.imm-obj-badge-s2 { opacity: 0; }
.imm-obj-badge-s3 { opacity: 0; }
.imm-cmp-ok { fill: #b03a18; opacity: 1; }
.imm-cmp-ng { opacity: 0; }
.imm-wake-ok { opacity: 1; }
.imm-wake-ng { opacity: 0; }

.imm-flow-right-s1 { opacity: 1; }
.imm-flow-right-s2 { opacity: 0; }
.imm-flow-right-s3 { opacity: 0; }

.imm-down-bg { fill: #ffffff; stroke: #d8cdc0; stroke-width: 2.2; }
.imm-down-if { opacity: 0; }
.imm-down-note-s1 { opacity: 1; }
.imm-down-note-s2 { opacity: 0; }
.imm-down-note-s3 { opacity: 0; }

.imm-bd-card { opacity: 1; }
.imm-bd-bg { fill: #fdf2e9; stroke: #cf4a24; stroke-width: 2.2; }
.imm-bd-badge { fill: #b03a18; }
.imm-code-s1 { opacity: 1; }
.imm-code-s23 { opacity: 0; }

.imm-open-arrows { opacity: 1; }
.imm-attack-arrows { opacity: 0; }
.imm-blocked { opacity: 0; }

/* Subtle flowing dash on open holes in Step 1 */
@keyframes imm-open-march {
  from { stroke-dashoffset: 0; }
  to   { stroke-dashoffset: -24; }
}
@media screen {
  .imm-open-path {
    animation: imm-open-march 1.6s linear infinite;
  }
}

.imm-attack-path {
  stroke-dasharray: 100;
  stroke-dashoffset: 100;
  transition: stroke-dashoffset 480ms cubic-bezier(0.22, 1, 0.36, 1);
}
.imm-attack-path-2 {
  transition-delay: 90ms;
}

.imm-shield-badge {
  transform: scale(0.55);
  transform-box: fill-box;
  transform-origin: center;
  transition: transform 420ms cubic-bezier(0.22, 1, 0.36, 1) 120ms;
}
.imm-shield-badge-2 {
  transition-delay: 200ms;
}

/* === STEP 2: OPENINGS BREAK THE TYPE INVARIANT === */
.imm-stage:has([data-imm-step="2"][data-bespoke-marp-fragment="active"]):not(:has([data-imm-step="3"][data-bespoke-marp-fragment="active"])) .imm-obj-bg {
  fill: #fdeceb;
  stroke: #b42318;
  stroke-width: 3.2;
  stroke-dasharray: 10 6;
}
.imm-stage:has([data-imm-step="2"][data-bespoke-marp-fragment="active"]):not(:has([data-imm-step="3"][data-bespoke-marp-fragment="active"])) .imm-obj-title {
  fill: #b42318;
}
.imm-stage:has([data-imm-step="2"][data-bespoke-marp-fragment="active"]):not(:has([data-imm-step="3"][data-bespoke-marp-fragment="active"])) .imm-obj-inner {
  stroke: #e57373;
}
.imm-stage:has([data-imm-step="2"][data-bespoke-marp-fragment="active"]):not(:has([data-imm-step="3"][data-bespoke-marp-fragment="active"])) .imm-obj-badge-s1,
.imm-stage:has([data-imm-step="2"][data-bespoke-marp-fragment="active"]):not(:has([data-imm-step="3"][data-bespoke-marp-fragment="active"])) .imm-cmp-ok,
.imm-stage:has([data-imm-step="2"][data-bespoke-marp-fragment="active"]):not(:has([data-imm-step="3"][data-bespoke-marp-fragment="active"])) .imm-wake-ok,
.imm-stage:has([data-imm-step="2"][data-bespoke-marp-fragment="active"]):not(:has([data-imm-step="3"][data-bespoke-marp-fragment="active"])) .imm-flow-right-s1,
.imm-stage:has([data-imm-step="2"][data-bespoke-marp-fragment="active"]):not(:has([data-imm-step="3"][data-bespoke-marp-fragment="active"])) .imm-down-note-s1,
.imm-stage:has([data-imm-step="2"][data-bespoke-marp-fragment="active"]):not(:has([data-imm-step="3"][data-bespoke-marp-fragment="active"])) .imm-open-arrows,
.imm-stage:has([data-imm-step="2"][data-bespoke-marp-fragment="active"]):not(:has([data-imm-step="3"][data-bespoke-marp-fragment="active"])) .imm-code-s1 {
  opacity: 0;
}
.imm-stage:has([data-imm-step="2"][data-bespoke-marp-fragment="active"]):not(:has([data-imm-step="3"][data-bespoke-marp-fragment="active"])) .imm-obj-badge-s2,
.imm-stage:has([data-imm-step="2"][data-bespoke-marp-fragment="active"]):not(:has([data-imm-step="3"][data-bespoke-marp-fragment="active"])) .imm-cmp-ng,
.imm-stage:has([data-imm-step="2"][data-bespoke-marp-fragment="active"]):not(:has([data-imm-step="3"][data-bespoke-marp-fragment="active"])) .imm-wake-ng,
.imm-stage:has([data-imm-step="2"][data-bespoke-marp-fragment="active"]):not(:has([data-imm-step="3"][data-bespoke-marp-fragment="active"])) .imm-flow-right-s2,
.imm-stage:has([data-imm-step="2"][data-bespoke-marp-fragment="active"]):not(:has([data-imm-step="3"][data-bespoke-marp-fragment="active"])) .imm-down-if,
.imm-stage:has([data-imm-step="2"][data-bespoke-marp-fragment="active"]):not(:has([data-imm-step="3"][data-bespoke-marp-fragment="active"])) .imm-down-note-s2,
.imm-stage:has([data-imm-step="2"][data-bespoke-marp-fragment="active"]):not(:has([data-imm-step="3"][data-bespoke-marp-fragment="active"])) .imm-attack-arrows,
.imm-stage:has([data-imm-step="2"][data-bespoke-marp-fragment="active"]):not(:has([data-imm-step="3"][data-bespoke-marp-fragment="active"])) .imm-code-s23 {
  opacity: 1;
}
.imm-stage:has([data-imm-step="2"][data-bespoke-marp-fragment="active"]):not(:has([data-imm-step="3"][data-bespoke-marp-fragment="active"])) .imm-attack-path {
  stroke-dashoffset: 0;
}
.imm-stage:has([data-imm-step="2"][data-bespoke-marp-fragment="active"]):not(:has([data-imm-step="3"][data-bespoke-marp-fragment="active"])) .imm-down-bg {
  stroke: #e57373;
}
.imm-stage:has([data-imm-step="2"][data-bespoke-marp-fragment="active"]):not(:has([data-imm-step="3"][data-bespoke-marp-fragment="active"])) .imm-down-content {
  transform: translateX(27px);
}
.imm-stage:has([data-imm-step="2"][data-bespoke-marp-fragment="active"]):not(:has([data-imm-step="3"][data-bespoke-marp-fragment="active"])) .imm-bd-bg {
  fill: #fdeceb;
  stroke: #e57373;
}
.imm-stage:has([data-imm-step="2"][data-bespoke-marp-fragment="active"]):not(:has([data-imm-step="3"][data-bespoke-marp-fragment="active"])) .imm-bd-badge {
  fill: #b42318;
}

/* === STEP 3: AFTER — SMART CONSTRUCTOR (ENTRY) + IMMUTABILITY (OBJECT) === */
.imm-stage:has([data-imm-step="3"][data-bespoke-marp-fragment="active"]) .imm-gate-bg {
  fill: #e5f4f8;
  stroke: #086278;
  stroke-width: 3.8;
}
.imm-stage:has([data-imm-step="3"][data-bespoke-marp-fragment="active"]) .imm-gate-inner {
  stroke: #66b2c7;
}
.imm-stage:has([data-imm-step="3"][data-bespoke-marp-fragment="active"]) .imm-gate-check {
  fill: #086278;
}
.imm-stage:has([data-imm-step="3"][data-bespoke-marp-fragment="active"]) .imm-obj-bg {
  fill: #e5f4f8;
  stroke: #086278;
  stroke-width: 3.8;
}
.imm-stage:has([data-imm-step="3"][data-bespoke-marp-fragment="active"]) .imm-obj-title,
.imm-stage:has([data-imm-step="3"][data-bespoke-marp-fragment="active"]) .imm-cmp-ok {
  fill: #086278;
}
.imm-stage:has([data-imm-step="3"][data-bespoke-marp-fragment="active"]) .imm-obj-inner {
  stroke: #66b2c7;
}
.imm-stage:has([data-imm-step="3"][data-bespoke-marp-fragment="active"]) .imm-down-bg {
  stroke: #086278;
  stroke-width: 2.5;
}
.imm-stage:has([data-imm-step="3"][data-bespoke-marp-fragment="active"]) .imm-gate-s12,
.imm-stage:has([data-imm-step="3"][data-bespoke-marp-fragment="active"]) .imm-flow-left-s12,
.imm-stage:has([data-imm-step="3"][data-bespoke-marp-fragment="active"]) .imm-obj-badge-s1,
.imm-stage:has([data-imm-step="3"][data-bespoke-marp-fragment="active"]) .imm-flow-right-s1,
.imm-stage:has([data-imm-step="3"][data-bespoke-marp-fragment="active"]) .imm-down-note-s1,
.imm-stage:has([data-imm-step="3"][data-bespoke-marp-fragment="active"]) .imm-open-arrows,
.imm-stage:has([data-imm-step="3"][data-bespoke-marp-fragment="active"]) .imm-code-s1 {
  opacity: 0;
}
.imm-stage:has([data-imm-step="3"][data-bespoke-marp-fragment="active"]) .imm-gate-s3,
.imm-stage:has([data-imm-step="3"][data-bespoke-marp-fragment="active"]) .imm-flow-left-s3,
.imm-stage:has([data-imm-step="3"][data-bespoke-marp-fragment="active"]) .imm-obj-badge-s3,
.imm-stage:has([data-imm-step="3"][data-bespoke-marp-fragment="active"]) .imm-flow-right-s3,
.imm-stage:has([data-imm-step="3"][data-bespoke-marp-fragment="active"]) .imm-down-note-s3,
.imm-stage:has([data-imm-step="3"][data-bespoke-marp-fragment="active"]) .imm-blocked,
.imm-stage:has([data-imm-step="3"][data-bespoke-marp-fragment="active"]) .imm-code-s23 {
  opacity: 1;
}
.imm-stage:has([data-imm-step="3"][data-bespoke-marp-fragment="active"]) .imm-shield-badge {
  transform: scale(1);
}
.imm-stage:has([data-imm-step="3"][data-bespoke-marp-fragment="active"]) .imm-bd-card {
  opacity: 0.48;
}
.imm-stage:has([data-imm-step="3"][data-bespoke-marp-fragment="active"]) .imm-bd-bg {
  fill: #fdeceb;
  stroke: #e57373;
}
.imm-stage:has([data-imm-step="3"][data-bespoke-marp-fragment="active"]) .imm-bd-badge {
  fill: #b42318;
}

/* Overview & Print: show Step 3 immediately */
body[data-bespoke-view="overview"] .imm-open-path { animation: none; }
body[data-bespoke-view="overview"] .imm-shield-badge { transform: scale(1); transition: none; }
body[data-bespoke-view="overview"] .imm-gate-bg,
body[data-bespoke-view="overview"] .imm-obj-bg { fill: #e5f4f8; stroke: #086278; stroke-width: 3.8; transition: none; }
body[data-bespoke-view="overview"] .imm-gate-inner,
body[data-bespoke-view="overview"] .imm-obj-inner { stroke: #66b2c7; transition: none; }
body[data-bespoke-view="overview"] .imm-gate-check,
body[data-bespoke-view="overview"] .imm-obj-title,
body[data-bespoke-view="overview"] .imm-cmp-ok { fill: #086278; transition: none; }
body[data-bespoke-view="overview"] .imm-down-bg { stroke: #086278; transition: none; }
body[data-bespoke-view="overview"] .imm-gate-s12,
body[data-bespoke-view="overview"] .imm-flow-left-s12,
body[data-bespoke-view="overview"] .imm-obj-badge-s1,
body[data-bespoke-view="overview"] .imm-flow-right-s1,
body[data-bespoke-view="overview"] .imm-down-note-s1,
body[data-bespoke-view="overview"] .imm-open-arrows,
body[data-bespoke-view="overview"] .imm-code-s1 { opacity: 0; transition: none; }
body[data-bespoke-view="overview"] .imm-gate-s3,
body[data-bespoke-view="overview"] .imm-flow-left-s3,
body[data-bespoke-view="overview"] .imm-obj-badge-s3,
body[data-bespoke-view="overview"] .imm-flow-right-s3,
body[data-bespoke-view="overview"] .imm-down-note-s3,
body[data-bespoke-view="overview"] .imm-blocked,
body[data-bespoke-view="overview"] .imm-code-s23 { opacity: 1; transition: none; }
body[data-bespoke-view="overview"] .imm-bd-card { opacity: 0.48; transition: none; }
body[data-bespoke-view="overview"] .imm-bd-bg { fill: #fdeceb; stroke: #e57373; transition: none; }
body[data-bespoke-view="overview"] .imm-bd-badge { fill: #b42318; transition: none; }

@media print {
  .imm-open-path { animation: none !important; }
  .imm-shield-badge { transform: scale(1) !important; }
  .imm-gate-bg, .imm-obj-bg { fill: #e5f4f8 !important; stroke: #086278 !important; stroke-width: 3.8 !important; }
  .imm-gate-inner, .imm-obj-inner { stroke: #66b2c7 !important; }
  .imm-gate-check, .imm-obj-title, .imm-cmp-ok { fill: #086278 !important; }
  .imm-down-bg { stroke: #086278 !important; }
  .imm-gate-s12, .imm-flow-left-s12, .imm-obj-badge-s1, .imm-flow-right-s1, .imm-down-note-s1, .imm-open-arrows, .imm-attack-arrows, .imm-code-s1 { opacity: 0 !important; }
  .imm-gate-s3, .imm-flow-left-s3, .imm-obj-badge-s3, .imm-flow-right-s3, .imm-down-note-s3, .imm-blocked, .imm-code-s23 { opacity: 1 !important; }
  .imm-bd-card { opacity: 0.48 !important; }
  .imm-bd-bg { fill: #fdeceb !important; stroke: #e57373 !important; }
  .imm-bd-badge { fill: #b42318 !important; }
}

@media (prefers-reduced-motion: reduce) {
  .imm-open-path { animation: none !important; }
  .imm-open-arrows, .imm-attack-arrows, .imm-attack-path, .imm-blocked, .imm-shield-badge, .imm-down-content,
  .imm-gate-bg, .imm-obj-bg, .imm-obj-inner, .imm-obj-title, .imm-down-bg,
  .imm-bd-bg, .imm-bd-badge {
    transition: none !important;
  }
}
`;
}
