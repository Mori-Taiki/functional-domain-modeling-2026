/**
 * Generates a minimal, high-impact 3-step animated SVG + CSS showing how
 * narrowing the state space with Functional Domain Modeling eliminates
 * defensive tests so only specification tests remain.
 *
 * Focuses purely on one concrete, familiar feature (`時間の表示` / FormatDuration):
 *   - Initial (Step 1): Wide state space (12) + 5 concrete tests (1 spec + 4 guards).
 *   - Fragment 1 (Step 2): Invalid states blocked by types (`×`) + 4 guard tests struck through.
 *   - Fragment 2 (Step 3): State space shrinks to `記録完了`; 4 guards vanish leaving ONLY the
 *                          1 specification test.
 */

export function buildTestReductionAnimatedHtml() {
  return `<div class="tr-stage" role="img" aria-label="状態空間の縮小に伴って、時間の表示の防御テスト4件が消滅し仕様テスト1件だけが残る3ステップアニメーション図">
  <span class="tr-trigger" data-tr-step="2"></span>
  <span class="tr-trigger" data-tr-step="3"></span>
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1160 368" width="1160" height="368">
    <defs>
      <marker id="tr-arr-red" viewBox="0 0 10 10" refX="7.5" refY="5" markerWidth="5" markerHeight="5" orient="auto">
        <path d="M 1 1.5 L 8.5 5 L 1 8.5 z" fill="#b42318"/>
      </marker>
      <marker id="tr-arr-terra" viewBox="0 0 10 10" refX="7.5" refY="5" markerWidth="5" markerHeight="5" orient="auto">
        <path d="M 1 1.5 L 8.5 5 L 1 8.5 z" fill="#cf4a24"/>
      </marker>
      <marker id="tr-arr-teal" viewBox="0 0 10 10" refX="7.5" refY="5" markerWidth="5" markerHeight="5" orient="auto">
        <path d="M 1 1.5 L 8.5 5 L 1 8.5 z" fill="#086278"/>
      </marker>
    </defs>

    <!-- Slide-matching background -->
    <rect width="1160" height="368" fill="#fffdf9"/>

    <!-- Top Phase Labels -->
    <g class="tr-sans">
      <text x="176" y="24" text-anchor="middle" font-size="16" font-weight="800" fill="#6e625a" class="tr-s1-only">状態空間（モデリングなし）</text>
      <text x="176" y="24" text-anchor="middle" font-size="16" font-weight="800" fill="#086278" class="tr-s23-only">状態空間（ドメインモデル）</text>

      <text x="768" y="24" text-anchor="middle" font-size="16" font-weight="800" fill="#6e625a" class="tr-s1-only">具体例：時間の表示（FormatDuration）のテスト</text>
      <text x="768" y="24" text-anchor="middle" font-size="16" font-weight="800" fill="#b03a18" class="tr-s2-only">無効な状態が消えると、防御テストも不要になる</text>
      <text x="768" y="24" text-anchor="middle" font-size="16" font-weight="800" fill="#086278" class="tr-s3-only">残るのは「仕様」のテスト1件だけ</text>
    </g>

    <!-- =========================================================
         LEFT COLUMN: STATE SPACE (12 states -> valid 記録完了 only)
         ========================================================= -->
    <g transform="translate(18, 40)" class="tr-sans">
      <rect class="tr-space-wide" width="316" height="310" rx="16"/>
      <rect class="tr-space-narrow" width="316" height="110" rx="16"/>

      <!-- Valid state box -->
      <g transform="translate(14, 14)">
        <rect class="tr-valid-box" width="288" height="82" rx="12"/>
        <rect x="12" y="10" width="90" height="22" rx="6" fill="#086278"/>
        <text x="57" y="25.5" text-anchor="middle" font-size="12" font-weight="800" fill="#ffffff">有効な状態</text>
        <text x="112" y="26" font-size="13" font-weight="700" fill="#086278" class="tr-s1-only">3 / 12 パターン</text>
        <text x="112" y="26" font-size="13" font-weight="800" fill="#086278" class="tr-s23-only">型で保証済み</text>

        <text x="14" y="60" font-size="14" font-weight="700" fill="#221b18" class="tr-s1-only tr-mono">Completed &amp;&amp; Start ≦ End</text>
        <text x="14" y="60" font-size="16.5" font-weight="800" fill="#086278" class="tr-s23-only">記録完了（入眠 ≦ 起床）</text>
      </g>

      <!-- Invalid state 1: null -->
      <g class="tr-inv tr-inv-1" transform="translate(14, 110)">
        <rect width="288" height="54" rx="10" fill="#fdeceb" stroke="#e57373" stroke-width="1.6"/>
        <text x="14" y="24" font-size="14" font-weight="800" fill="#b42318">Start / End が null</text>
        <text x="14" y="43" font-size="12" font-weight="600" fill="#6e625a">完了なのに時刻が欠損</text>
        <g class="tr-cut tr-cut-1">
          <rect x="184" y="13" width="94" height="28" rx="14" fill="#b42318"/>
          <text x="231" y="31.5" text-anchor="middle" font-size="12" font-weight="800" fill="#ffffff">× 非null型</text>
        </g>
      </g>

      <!-- Invalid state 2: incomplete mix-in -->
      <g class="tr-inv tr-inv-2" transform="translate(14, 174)">
        <rect width="288" height="54" rx="10" fill="#fdeceb" stroke="#e57373" stroke-width="1.6"/>
        <text x="14" y="24" font-size="14" font-weight="800" fill="#b42318">未完了状態が混入</text>
        <text x="14" y="43" font-size="12" font-weight="600" fill="#6e625a">NotStarted / Sleeping が渡る</text>
        <g class="tr-cut tr-cut-2">
          <rect x="192" y="13" width="86" height="28" rx="14" fill="#b42318"/>
          <text x="235" y="31.5" text-anchor="middle" font-size="12" font-weight="800" fill="#ffffff">× 直和型</text>
        </g>
      </g>

      <!-- Invalid state 3: inverted time -->
      <g class="tr-inv tr-inv-3" transform="translate(14, 238)">
        <rect width="288" height="54" rx="10" fill="#fdeceb" stroke="#e57373" stroke-width="1.6"/>
        <text x="14" y="24" font-size="14" font-weight="800" fill="#b42318">時刻逆転（Start &gt; End）</text>
        <text x="14" y="43" font-size="12" font-weight="600" fill="#6e625a">矛盾データが後続に漏れる</text>
        <g class="tr-cut tr-cut-3">
          <rect x="172" y="13" width="106" height="28" rx="14" fill="#b42318"/>
          <text x="225" y="31.5" text-anchor="middle" font-size="11.5" font-weight="800" fill="#ffffff">× 入口＋不変</text>
        </g>
      </g>

      <!-- Step 3 empty-space note -->
      <g transform="translate(0, 134)">
        <g class="tr-s3-note">
          <rect width="316" height="176" rx="14" fill="#edf5f3" stroke="#bfd8d2" stroke-width="1.8" stroke-dasharray="6 5"/>
          <text x="158" y="46" text-anchor="middle" font-size="15.5" font-weight="800" fill="#18584f">無効な状態はコンパイル不可</text>
          <text x="158" y="82" text-anchor="middle" font-size="14" font-weight="700" fill="#463a33">そもそも作れない状態の</text>
          <text x="158" y="108" text-anchor="middle" font-size="14" font-weight="700" fill="#463a33">テストは書く必要がない</text>
          <rect x="48" y="128" width="220" height="30" rx="15" fill="#086278"/>
          <text x="158" y="148" text-anchor="middle" font-size="13" font-weight="800" fill="#ffffff">型がテストを肩代わり</text>
        </g>
      </g>
    </g>

    <!-- Center Bridge Arrow -->
    <g>
      <line x1="344" y1="194" x2="380" y2="194" class="tr-s1-only" stroke="#b42318" stroke-width="3.6" marker-end="url(#tr-arr-red)"/>
      <line x1="344" y1="194" x2="380" y2="194" class="tr-s2-only" stroke="#cf4a24" stroke-width="3.6" marker-end="url(#tr-arr-terra)"/>
      <line x1="344" y1="194" x2="380" y2="194" class="tr-s3-only" stroke="#086278" stroke-width="3.6" marker-end="url(#tr-arr-teal)"/>
    </g>

    <!-- =========================================================
         RIGHT HERO CARD: 時間の表示 (5 concrete tests -> 1 spec test)
         ========================================================= -->
    <g transform="translate(392, 40)" class="tr-sans">
      <rect class="tr-hero-wide" width="750" height="310" rx="16"/>
      <rect class="tr-hero-compact" width="750" height="206" rx="16"/>

      <!-- Card Header -->
      <text x="24" y="40" font-size="19.5" font-weight="800" fill="#181210">時間の表示（FormatDuration）</text>

      <!-- Count Pill (right) -->
      <g class="tr-s1-only">
        <rect x="546" y="16" width="182" height="32" rx="16" fill="#fdeceb" stroke="#e57373" stroke-width="1.5"/>
        <text x="637" y="37.5" text-anchor="middle" font-size="14.5" font-weight="800" fill="#b42318">5件（仕様1 ＋ 防御4）</text>
      </g>
      <g class="tr-s2-only">
        <rect x="572" y="16" width="156" height="32" rx="16" fill="#fdf2e9" stroke="#cf4a24" stroke-width="1.5"/>
        <text x="650" y="37.5" text-anchor="middle" font-size="14.5" font-weight="800" fill="#b03a18">5件 → 1件（−4）</text>
      </g>
      <g class="tr-s3-only">
        <rect x="564" y="16" width="164" height="32" rx="16" fill="#e5f4f8" stroke="#086278" stroke-width="1.6"/>
        <text x="646" y="37.5" text-anchor="middle" font-size="14.5" font-weight="800" fill="#086278">1件（仕様テストのみ）</text>
      </g>

      <line x1="20" y1="60" x2="730" y2="60" stroke="#e8dfd5" stroke-width="1.5"/>

      <!-- TEST 1 (SPEC) -->
      <g transform="translate(24, 76)">
        <rect class="tr-spec-highlight" x="-8" y="-8" width="718" height="48" rx="10"/>
        <rect width="58" height="30" rx="7" fill="#e5f4f8" stroke="#66b2c7" stroke-width="1.4"/>
        <text x="29" y="20.5" text-anchor="middle" font-size="14" font-weight="800" fill="#086278">仕様</text>
        <text x="72" y="21.5" font-size="18" font-weight="800" fill="#181210">確定済みの睡眠時間を「1時間30分」と表示する</text>
      </g>

      <!-- TEST 2..5 (DEFENSIVE GUARDS) -->
      <g class="tr-guard tr-g1" transform="translate(24, 128)">
        <rect width="58" height="28" rx="7" fill="#fdeceb" stroke="#e57373" stroke-width="1.2"/>
        <text x="29" y="19.5" text-anchor="middle" font-size="13.5" font-weight="800" fill="#b42318">防御</text>
        <text x="72" y="20" font-size="16.5" font-weight="600" fill="#463a33">未完了状態なら「未確定」と表示する</text>
        <line class="tr-strike tr-st1" pathLength="100" x1="0" y1="14" x2="680" y2="14"/>
      </g>

      <g class="tr-guard tr-g2" transform="translate(24, 170)">
        <rect width="58" height="28" rx="7" fill="#fdeceb" stroke="#e57373" stroke-width="1.2"/>
        <text x="29" y="19.5" text-anchor="middle" font-size="13.5" font-weight="800" fill="#b42318">防御</text>
        <text x="72" y="20" font-size="16.5" font-weight="600" fill="#463a33">完了なのに Start が null なら例外で検知する</text>
        <line class="tr-strike tr-st2" pathLength="100" x1="0" y1="14" x2="680" y2="14"/>
      </g>

      <g class="tr-guard tr-g3" transform="translate(24, 212)">
        <rect width="58" height="28" rx="7" fill="#fdeceb" stroke="#e57373" stroke-width="1.2"/>
        <text x="29" y="19.5" text-anchor="middle" font-size="13.5" font-weight="800" fill="#b42318">防御</text>
        <text x="72" y="20" font-size="16.5" font-weight="600" fill="#463a33">完了なのに End が null なら例外で検知する</text>
        <line class="tr-strike tr-st3" pathLength="100" x1="0" y1="14" x2="680" y2="14"/>
      </g>

      <g class="tr-guard tr-g4" transform="translate(24, 254)">
        <rect width="58" height="28" rx="7" fill="#fdeceb" stroke="#e57373" stroke-width="1.2"/>
        <text x="29" y="19.5" text-anchor="middle" font-size="13.5" font-weight="800" fill="#b42318">防御</text>
        <text x="72" y="20" font-size="16.5" font-weight="600" fill="#463a33">時刻逆転ならマイナス表示せず例外で検知する</text>
        <line class="tr-strike tr-st4" pathLength="100" x1="0" y1="14" x2="680" y2="14"/>
      </g>

      <!-- Step 3 spec-only pill inside compact card -->
      <g transform="translate(24, 142)">
        <g class="tr-s3-hero-pill">
          <rect width="466" height="42" rx="21" fill="#e5f4f8" stroke="#66b2c7" stroke-width="1.6"/>
          <text x="233" y="27" text-anchor="middle" font-size="15.5" font-weight="800" fill="#086278">✓ 防御テスト 4件が丸ごと消滅 → 仕様 1件だけが残る！</text>
        </g>
      </g>
    </g>
  </svg>
</div>`;
}

export function buildTestReductionAnimationCss() {
  return `
/* === Test Reduction (Pure Hero Focus: FormatDuration 5 -> 1) === */
.tr-stage {
  position: relative;
  display: flex;
  justify-content: center;
  align-items: center;
  width: 100%;
}

.tr-stage > svg {
  display: block;
  margin: 0.28em auto 0.2em;
  max-height: 390px;
  max-width: 100%;
  width: auto;
  height: auto;
}

.tr-trigger {
  position: absolute;
  width: 0;
  height: 0;
  overflow: hidden;
  pointer-events: none;
  opacity: 0 !important;
}

.tr-sans {
  font-family: 'BIZ UDPGothic', 'Noto Sans CJK JP', 'Noto Sans JP', 'Hiragino Sans', sans-serif;
}
.tr-mono {
  font-family: 'Cascadia Code', 'Noto Sans Mono CJK JP', 'Consolas', monospace;
}

/* Base visibility (Step 1) */
.tr-s1-only { opacity: 1; transition: opacity 360ms ease; }
.tr-s2-only { opacity: 0; transition: opacity 360ms ease; }
.tr-s3-only { opacity: 0; transition: opacity 360ms ease; }
.tr-s23-only { opacity: 0; transition: opacity 360ms ease; }

.tr-space-wide {
  fill: #ffffff;
  stroke: #e57373;
  stroke-width: 2.4;
  opacity: 1;
  transition: opacity 400ms ease, stroke 380ms ease;
}
.tr-space-narrow {
  fill: #e5f4f8;
  stroke: #086278;
  stroke-width: 2.8;
  opacity: 0;
  transition: opacity 420ms ease 120ms;
}
.tr-valid-box {
  fill: #e5f4f8;
  stroke: #66b2c7;
  stroke-width: 1.8;
  transition: fill 380ms ease, stroke 380ms ease, stroke-width 380ms ease;
}
.tr-inv {
  opacity: 1;
  transition: opacity 400ms ease, transform 420ms cubic-bezier(0.22, 1, 0.36, 1);
}
.tr-cut {
  opacity: 0;
  transform: scale(0.7);
  transform-box: fill-box;
  transform-origin: center;
  transition: opacity 280ms ease, transform 340ms cubic-bezier(0.22, 1, 0.36, 1);
}
.tr-s3-note {
  opacity: 0;
  transform: translateY(10px);
  transition: opacity 420ms ease 160ms, transform 460ms cubic-bezier(0.22, 1, 0.36, 1) 160ms;
}

.tr-hero-wide {
  fill: #ffffff;
  stroke: #d8cdc0;
  stroke-width: 2.2;
  opacity: 1;
  transition: opacity 400ms ease, stroke 380ms ease;
}
.tr-hero-compact {
  fill: #ffffff;
  stroke: #086278;
  stroke-width: 2.6;
  opacity: 0;
  transition: opacity 420ms ease 120ms;
}
.tr-spec-highlight {
  fill: transparent;
  stroke: transparent;
  stroke-width: 1.6;
  transition: fill 400ms ease, stroke 400ms ease;
}

.tr-guard {
  opacity: 1;
  transition: opacity 380ms ease;
}
.tr-strike {
  stroke: #b42318;
  stroke-width: 3;
  stroke-linecap: round;
  stroke-dasharray: 100;
  stroke-dashoffset: 100;
  opacity: 0;
  transition: stroke-dashoffset 440ms cubic-bezier(0.22, 1, 0.36, 1), opacity 140ms ease;
}

.tr-s3-hero-pill {
  opacity: 0;
  transform: translateY(8px);
  transition: opacity 400ms ease 160ms, transform 440ms cubic-bezier(0.22, 1, 0.36, 1) 160ms;
}

/* === STEP 2: INVALID STATES BLOCKED & 4 GUARDS STRUCK THROUGH === */
.tr-stage:has([data-tr-step="2"][data-bespoke-marp-fragment="active"]):not(:has([data-tr-step="3"][data-bespoke-marp-fragment="active"])) .tr-s1-only {
  opacity: 0;
}
.tr-stage:has([data-tr-step="2"][data-bespoke-marp-fragment="active"]):not(:has([data-tr-step="3"][data-bespoke-marp-fragment="active"])) .tr-s2-only,
.tr-stage:has([data-tr-step="2"][data-bespoke-marp-fragment="active"]):not(:has([data-tr-step="3"][data-bespoke-marp-fragment="active"])) .tr-s23-only {
  opacity: 1;
}
.tr-stage:has([data-tr-step="2"][data-bespoke-marp-fragment="active"]):not(:has([data-tr-step="3"][data-bespoke-marp-fragment="active"])) .tr-space-wide {
  stroke: #cf4a24;
}
.tr-stage:has([data-tr-step="2"][data-bespoke-marp-fragment="active"]):not(:has([data-tr-step="3"][data-bespoke-marp-fragment="active"])) .tr-inv {
  opacity: 0.5;
}
.tr-stage:has([data-tr-step="2"][data-bespoke-marp-fragment="active"]):not(:has([data-tr-step="3"][data-bespoke-marp-fragment="active"])) .tr-cut {
  opacity: 1;
  transform: scale(1);
}
.tr-stage:has([data-tr-step="2"][data-bespoke-marp-fragment="active"]):not(:has([data-tr-step="3"][data-bespoke-marp-fragment="active"])) .tr-cut-1 { transition-delay: 60ms; }
.tr-stage:has([data-tr-step="2"][data-bespoke-marp-fragment="active"]):not(:has([data-tr-step="3"][data-bespoke-marp-fragment="active"])) .tr-cut-2 { transition-delay: 140ms; }
.tr-stage:has([data-tr-step="2"][data-bespoke-marp-fragment="active"]):not(:has([data-tr-step="3"][data-bespoke-marp-fragment="active"])) .tr-cut-3 { transition-delay: 220ms; }

.tr-stage:has([data-tr-step="2"][data-bespoke-marp-fragment="active"]):not(:has([data-tr-step="3"][data-bespoke-marp-fragment="active"])) .tr-guard {
  opacity: 0.34;
}
.tr-stage:has([data-tr-step="2"][data-bespoke-marp-fragment="active"]):not(:has([data-tr-step="3"][data-bespoke-marp-fragment="active"])) .tr-strike {
  stroke-dashoffset: 0;
  opacity: 1;
}
.tr-stage:has([data-tr-step="2"][data-bespoke-marp-fragment="active"]):not(:has([data-tr-step="3"][data-bespoke-marp-fragment="active"])) .tr-st1 { transition-delay: 120ms; }
.tr-stage:has([data-tr-step="2"][data-bespoke-marp-fragment="active"]):not(:has([data-tr-step="3"][data-bespoke-marp-fragment="active"])) .tr-st2 { transition-delay: 200ms; }
.tr-stage:has([data-tr-step="2"][data-bespoke-marp-fragment="active"]):not(:has([data-tr-step="3"][data-bespoke-marp-fragment="active"])) .tr-st3 { transition-delay: 280ms; }
.tr-stage:has([data-tr-step="2"][data-bespoke-marp-fragment="active"]):not(:has([data-tr-step="3"][data-bespoke-marp-fragment="active"])) .tr-st4 { transition-delay: 360ms; }

/* === STEP 3: ONLY SPEC TEST REMAINS === */
.tr-stage:has([data-tr-step="3"][data-bespoke-marp-fragment="active"]) .tr-s1-only,
.tr-stage:has([data-tr-step="3"][data-bespoke-marp-fragment="active"]) .tr-s2-only {
  opacity: 0;
}
.tr-stage:has([data-tr-step="3"][data-bespoke-marp-fragment="active"]) .tr-s3-only,
.tr-stage:has([data-tr-step="3"][data-bespoke-marp-fragment="active"]) .tr-s23-only {
  opacity: 1;
}
.tr-stage:has([data-tr-step="3"][data-bespoke-marp-fragment="active"]) .tr-space-wide,
.tr-stage:has([data-tr-step="3"][data-bespoke-marp-fragment="active"]) .tr-hero-wide,
.tr-stage:has([data-tr-step="3"][data-bespoke-marp-fragment="active"]) .tr-guard {
  opacity: 0;
}
.tr-stage:has([data-tr-step="3"][data-bespoke-marp-fragment="active"]) .tr-inv {
  opacity: 0;
  transform: translateY(-10px);
}
.tr-stage:has([data-tr-step="3"][data-bespoke-marp-fragment="active"]) .tr-space-narrow,
.tr-stage:has([data-tr-step="3"][data-bespoke-marp-fragment="active"]) .tr-hero-compact {
  opacity: 1;
}
.tr-stage:has([data-tr-step="3"][data-bespoke-marp-fragment="active"]) .tr-valid-box {
  fill: #ffffff;
  stroke: #086278;
  stroke-width: 2;
}
.tr-stage:has([data-tr-step="3"][data-bespoke-marp-fragment="active"]) .tr-spec-highlight {
  fill: #edf5f3;
  stroke: #bfd8d2;
}
.tr-stage:has([data-tr-step="3"][data-bespoke-marp-fragment="active"]) .tr-s3-note,
.tr-stage:has([data-tr-step="3"][data-bespoke-marp-fragment="active"]) .tr-s3-hero-pill {
  opacity: 1;
  transform: translateY(0);
}

/* Overview & Print: show Step 3 final state */
body[data-bespoke-view="overview"] .tr-s1-only,
body[data-bespoke-view="overview"] .tr-s2-only,
body[data-bespoke-view="overview"] .tr-space-wide,
body[data-bespoke-view="overview"] .tr-hero-wide,
body[data-bespoke-view="overview"] .tr-inv,
body[data-bespoke-view="overview"] .tr-guard {
  opacity: 0;
  transition: none;
}
body[data-bespoke-view="overview"] .tr-s3-only,
body[data-bespoke-view="overview"] .tr-s23-only,
body[data-bespoke-view="overview"] .tr-space-narrow,
body[data-bespoke-view="overview"] .tr-hero-compact,
body[data-bespoke-view="overview"] .tr-s3-note,
body[data-bespoke-view="overview"] .tr-s3-hero-pill {
  opacity: 1;
  transform: none;
  transition: none;
}
body[data-bespoke-view="overview"] .tr-valid-box { fill: #ffffff; stroke: #086278; stroke-width: 2; }
body[data-bespoke-view="overview"] .tr-spec-highlight { fill: #edf5f3; stroke: #bfd8d2; }

@media print {
  .tr-s1-only, .tr-s2-only, .tr-space-wide, .tr-hero-wide, .tr-inv, .tr-guard { opacity: 0 !important; }
  .tr-s3-only, .tr-s23-only, .tr-space-narrow, .tr-hero-compact, .tr-s3-note, .tr-s3-hero-pill { opacity: 1 !important; transform: none !important; }
  .tr-valid-box { fill: #ffffff !important; stroke: #086278 !important; stroke-width: 2 !important; }
  .tr-spec-highlight { fill: #edf5f3 !important; stroke: #bfd8d2 !important; }
}

@media (prefers-reduced-motion: reduce) {
  .tr-s1-only, .tr-s2-only, .tr-s3-only, .tr-s23-only,
  .tr-space-wide, .tr-space-narrow, .tr-valid-box, .tr-inv, .tr-cut,
  .tr-s3-note, .tr-hero-wide, .tr-hero-compact, .tr-spec-highlight,
  .tr-guard, .tr-strike, .tr-s3-hero-pill {
    transition: none !important;
  }
}
`;
}
