/**
 * Generates a clean, minimal 5-step animated SVG + CSS explaining False Positives,
 * False Negatives, and why unit tests should target only observable behavior.
 *
 *   - Initial (Step 1): Left panel — Test coupled to internal implementation (`内部A`) -> PASS.
 *   - Fragment 1 (Step 2): Left panel — Refactoring replaces internals; output stays valid,
 *                          yet test breaks -> FAIL (False Positive / 偽陽性).
 *   - Fragment 2 (Step 3): Right panel — Isolated unit tests on `部品A` & `部品B` both PASS.
 *   - Fragment 3 (Step 4): Right panel — Parts integrate, seam mismatch causes spec violation,
 *                          yet isolated tests stay PASS (False Negative / 偽陰性).
 *   - Fragment 4 (Step 5): Bottom banner — Solution: test only observable behavior (black-box I/O).
 */

export function buildTestFalsePosNegAnimatedHtml() {
  return `<div class="tfp-stage" role="img" aria-label="実装の詳細をテストする偽陽性、細切れテストでバグを見逃す偽陰性、そして観測可能な振る舞いのみをテストする解決策を示す5ステップアニメーション図">
  <span class="tfp-trigger" data-tfp-step="2"></span>
  <span class="tfp-trigger" data-tfp-step="3"></span>
  <span class="tfp-trigger" data-tfp-step="4"></span>
  <span class="tfp-trigger" data-tfp-step="5"></span>
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1160 416" width="1160" height="416">
    <defs>
      <marker id="tfp-arr-muted" viewBox="0 0 10 10" refX="7.5" refY="5" markerWidth="5" markerHeight="5" orient="auto">
        <path d="M 1 1.5 L 8.5 5 L 1 8.5 z" fill="#6e625a"/>
      </marker>
      <marker id="tfp-arr-teal" viewBox="0 0 10 10" refX="7.5" refY="5" markerWidth="5" markerHeight="5" orient="auto">
        <path d="M 1 1.5 L 8.5 5 L 1 8.5 z" fill="#086278"/>
      </marker>
      <marker id="tfp-arr-red" viewBox="0 0 10 10" refX="7.5" refY="5" markerWidth="5" markerHeight="5" orient="auto">
        <path d="M 1 1.5 L 8.5 5 L 1 8.5 z" fill="#b42318"/>
      </marker>
    </defs>

    <!-- Slide-matching background -->
    <rect width="1160" height="416" fill="#fffdf9"/>

    <!-- =========================================================
         LEFT PANEL: FALSE POSITIVE (偽陽性)
         ========================================================= -->
    <g transform="translate(14, 8)" class="tfp-sans tfp-fp-panel">
      <rect class="tfp-fp-card" width="556" height="286" rx="16"/>

      <!-- Header -->
      <rect x="18" y="13" width="58" height="26" rx="13" fill="#fdeceb" stroke="#e57373" stroke-width="1.4"/>
      <text x="47" y="30.5" text-anchor="middle" font-size="13" font-weight="800" fill="#b42318">NG ①</text>
      <text x="88" y="32" font-size="19" font-weight="800" fill="#181210">偽陽性</text>
      <rect x="380" y="13" width="158" height="26" rx="13" fill="#fdf2e9" stroke="#e68a45" stroke-width="1.3"/>
      <text x="459" y="30.5" text-anchor="middle" font-size="12.5" font-weight="700" fill="#b03a18">実装の詳細をテスト</text>
      <line x1="18" y1="50" x2="538" y2="50" stroke="#ece3d8" stroke-width="1.4"/>

      <!-- Top Test Box (PASS -> FAIL) -->
      <g transform="translate(156, 62)">
        <rect class="tfp-fp-test-box" width="244" height="38" rx="10"/>
        <text x="24" y="24.5" font-size="14.5" font-weight="800" fill="#221b18">テスト</text>
        <!-- Step 1: PASS badge -->
        <g class="tfp-fp-s1-only">
          <rect x="122" y="6" width="108" height="26" rx="13" fill="#086278"/>
          <text x="176" y="23.5" text-anchor="middle" font-size="13.5" font-weight="800" fill="#ffffff">✓ PASS</text>
        </g>
        <!-- Step 2+: FAIL badge -->
        <g class="tfp-fp-s2-only">
          <rect x="122" y="6" width="108" height="26" rx="13" fill="#b42318"/>
          <text x="176" y="23.5" text-anchor="middle" font-size="13.5" font-weight="800" fill="#ffffff">✕ FAIL</text>
        </g>
      </g>

      <!-- Test probe arrow into internal implementation -->
      <g>
        <!-- Step 1: intact probe pointing at 内部A -->
        <g class="tfp-fp-s1-only">
          <line x1="201" y1="100" x2="201" y2="152" stroke="#086278" stroke-width="2.4" stroke-dasharray="5 3" marker-end="url(#tfp-arr-teal)"/>
          <text x="215" y="130" font-size="12.5" font-weight="700" fill="#086278">内部を直接検証</text>
        </g>
        <!-- Step 2+: broken probe -->
        <g class="tfp-fp-s2-only">
          <line x1="201" y1="100" x2="201" y2="152" stroke="#b42318" stroke-width="2.4" stroke-dasharray="5 3" marker-end="url(#tfp-arr-red)"/>
          <g transform="translate(201, 125)">
            <g class="tfp-fp-break-mark">
              <circle r="13" fill="#b42318"/>
              <text x="0" y="5" text-anchor="middle" font-size="14" font-weight="800" fill="#ffffff">✕</text>
            </g>
          </g>
          <text x="223" y="130" font-size="13" font-weight="800" fill="#b42318">参照切れ</text>
        </g>
      </g>

      <!-- Main Flow: Input -> System -> Output -->
      <rect x="18" y="156" width="70" height="46" rx="10" fill="#f9f5ef" stroke="#d8cdc0" stroke-width="1.8"/>
      <text x="53" y="184" text-anchor="middle" font-size="14.5" font-weight="800" fill="#221b18">入力</text>
      <line x1="88" y1="179" x2="122" y2="179" stroke="#6e625a" stroke-width="2.4" marker-end="url(#tfp-arr-muted)"/>

      <!-- System Box -->
      <rect x="128" y="144" width="296" height="70" rx="12" fill="#f9f5ef" stroke="#bfb2a3" stroke-width="1.8" stroke-dasharray="6 4"/>

      <!-- Step 1: Old internals (内部A -> 内部B) -->
      <g class="tfp-fp-old-impl">
        <rect x="144" y="158" width="114" height="42" rx="8" fill="#ffffff" stroke="#086278" stroke-width="2"/>
        <text x="201" y="184" text-anchor="middle" font-size="14.5" font-weight="800" fill="#086278">内部A</text>
        <line x1="258" y1="179" x2="288" y2="179" stroke="#6e625a" stroke-width="2" marker-end="url(#tfp-arr-muted)"/>
        <rect x="294" y="158" width="114" height="42" rx="8" fill="#ffffff" stroke="#a69788" stroke-width="1.6"/>
        <text x="351" y="184" text-anchor="middle" font-size="14.5" font-weight="700" fill="#463a33">内部B</text>
      </g>

      <!-- Step 2+: Refactored internals -->
      <g class="tfp-fp-new-impl">
        <rect x="148" y="158" width="256" height="42" rx="8" fill="#fdf2e9" stroke="#cf4a24" stroke-width="2.2"/>
        <text x="276" y="184" text-anchor="middle" font-size="15" font-weight="800" fill="#b03a18">リファクタ後</text>
      </g>

      <!-- Output (unchanged, valid) -->
      <line x1="424" y1="179" x2="452" y2="179" stroke="#086278" stroke-width="2.4" marker-end="url(#tfp-arr-teal)"/>
      <g class="tfp-fp-output">
        <rect x="458" y="154" width="82" height="50" rx="10" fill="#e5f4f8" stroke="#086278" stroke-width="2"/>
        <text x="499" y="185" text-anchor="middle" font-size="15" font-weight="800" fill="#086278">出力 ✓</text>
      </g>

      <!-- Bottom summary pill -->
      <g class="tfp-fp-s1-only">
        <rect x="18" y="234" width="520" height="38" rx="19" fill="#f9f5ef" stroke="#d8cdc0" stroke-width="1.4"/>
        <text x="278" y="258" text-anchor="middle" font-size="14" font-weight="700" fill="#463a33">内部構造に依存してテストしている</text>
      </g>
      <g class="tfp-fp-s2-only">
        <rect x="18" y="234" width="520" height="38" rx="19" fill="#fdeceb" stroke="#e57373" stroke-width="1.6"/>
        <text x="278" y="258" text-anchor="middle" font-size="14.5" font-weight="800" fill="#b42318">仕様は同じなのに、リファクタで落ちる</text>
      </g>
    </g>

    <!-- =========================================================
         RIGHT PANEL: FALSE NEGATIVE (偽陰性)
         ========================================================= -->
    <g transform="translate(590, 8)">
    <g class="tfp-sans tfp-fn-panel">
      <rect class="tfp-fn-card" width="556" height="286" rx="16"/>

      <!-- Header -->
      <rect x="18" y="13" width="58" height="26" rx="13" fill="#fdeceb" stroke="#e57373" stroke-width="1.4"/>
      <text x="47" y="30.5" text-anchor="middle" font-size="13" font-weight="800" fill="#b42318">NG ②</text>
      <text x="88" y="32" font-size="19" font-weight="800" fill="#181210">偽陰性</text>
      <rect x="380" y="13" width="158" height="26" rx="13" fill="#fdf2e9" stroke="#e68a45" stroke-width="1.3"/>
      <text x="459" y="30.5" text-anchor="middle" font-size="12.5" font-weight="700" fill="#b03a18">部品ごとのテスト</text>
      <line x1="18" y1="50" x2="538" y2="50" stroke="#ece3d8" stroke-width="1.4"/>

      <!-- Top 2 Isolated Unit Tests (STAY PASS!) -->
      <g>
        <rect x="28" y="62" width="154" height="36" rx="9" fill="#e5f4f8" stroke="#086278" stroke-width="1.8"/>
        <text x="105" y="85" text-anchor="middle" font-size="13.5" font-weight="800" fill="#086278">テストA ✓</text>
        <line x1="105" y1="98" x2="105" y2="144" stroke="#086278" stroke-width="2" stroke-dasharray="4 3" marker-end="url(#tfp-arr-teal)"/>

        <rect x="246" y="62" width="154" height="36" rx="9" fill="#e5f4f8" stroke="#086278" stroke-width="1.8"/>
        <text x="323" y="85" text-anchor="middle" font-size="13.5" font-weight="800" fill="#086278">テストB ✓</text>
        <line x1="323" y1="98" x2="323" y2="144" stroke="#086278" stroke-width="2" stroke-dasharray="4 3" marker-end="url(#tfp-arr-teal)"/>

        <!-- Step 4 callout: tests stay green -->
        <g class="tfp-fn-s4-only">
          <rect x="418" y="66" width="120" height="28" rx="14" fill="#fdeceb" stroke="#e57373" stroke-width="1.4"/>
          <text x="478" y="84.5" text-anchor="middle" font-size="12" font-weight="800" fill="#b42318">PASS のまま！</text>
        </g>
      </g>

      <!-- Step 3: separation label -->
      <g class="tfp-fn-s3-only">
        <line x1="176" y1="179" x2="252" y2="179" stroke="#bfb2a3" stroke-width="1.8" stroke-dasharray="4 4"/>
        <rect x="184" y="166" width="60" height="26" rx="13" fill="#f9f5ef" stroke="#d8cdc0" stroke-width="1.2"/>
        <text x="214" y="183.5" text-anchor="middle" font-size="12" font-weight="700" fill="#6e625a">分離</text>
      </g>

      <!-- Part A (slides right in Step 4) -->
      <g class="tfp-fn-part-a">
        <rect x="38" y="152" width="134" height="54" rx="10" fill="#ffffff" stroke="#086278" stroke-width="2"/>
        <text x="105" y="185" text-anchor="middle" font-size="16" font-weight="800" fill="#181210">部品A</text>
      </g>

      <!-- Part B (slides left in Step 4) -->
      <g class="tfp-fn-part-b">
        <rect x="256" y="152" width="134" height="54" rx="10" fill="#ffffff" stroke="#086278" stroke-width="2"/>
        <text x="323" y="185" text-anchor="middle" font-size="16" font-weight="800" fill="#181210">部品B</text>
      </g>

      <!-- Step 4: mismatch badge at seam + red output -->
      <g class="tfp-fn-mismatch">
        <circle cx="214" cy="179" r="17" fill="#b42318" stroke="#fffdf9" stroke-width="3"/>
        <text x="214" y="185" text-anchor="middle" font-size="16" font-weight="800" fill="#ffffff">!</text>
        <rect x="178" y="126" width="72" height="22" rx="11" fill="#b42318"/>
        <text x="214" y="141" text-anchor="middle" font-size="12" font-weight="800" fill="#ffffff">不整合</text>
      </g>

      <g class="tfp-fn-s4-only">
        <line x1="358" y1="179" x2="438" y2="179" stroke="#b42318" stroke-width="2.6" marker-end="url(#tfp-arr-red)"/>
        <rect x="446" y="154" width="92" height="50" rx="10" fill="#fdeceb" stroke="#b42318" stroke-width="2.2"/>
        <text x="492" y="185" text-anchor="middle" font-size="15" font-weight="800" fill="#b42318">出力 ✕</text>
      </g>

      <!-- Step 3: subtle placeholder output -->
      <g class="tfp-fn-s3-only">
        <rect x="446" y="154" width="92" height="50" rx="10" fill="#f9f5ef" stroke="#d8cdc0" stroke-width="1.6" stroke-dasharray="5 4"/>
        <text x="492" y="184" text-anchor="middle" font-size="13.5" font-weight="700" fill="#6e625a">未検証</text>
      </g>

      <!-- Bottom summary pill -->
      <g class="tfp-fn-s3-only">
        <rect x="18" y="234" width="520" height="38" rx="19" fill="#f9f5ef" stroke="#d8cdc0" stroke-width="1.4"/>
        <text x="278" y="258" text-anchor="middle" font-size="14" font-weight="700" fill="#463a33">部品ごとに切り離すと、テストは全て ✓ PASS</text>
      </g>
      <g class="tfp-fn-s4-only">
        <rect x="18" y="234" width="520" height="38" rx="19" fill="#fdeceb" stroke="#e57373" stroke-width="1.6"/>
        <text x="278" y="258" text-anchor="middle" font-size="14.5" font-weight="800" fill="#b42318">全部 PASS なのに、組み合わせると仕様違反</text>
      </g>
    </g>
    </g>

    <!-- =========================================================
         BOTTOM BANNER (STEP 5): SOLUTION — OBSERVABLE BEHAVIOR
         ========================================================= -->
    <g transform="translate(14, 308)">
    <g class="tfp-sans tfp-sol-panel">
      <rect width="1132" height="96" rx="16" fill="#edf5f3" stroke="#086278" stroke-width="2.4"/>

      <!-- Left title -->
      <rect x="22" y="15" width="76" height="24" rx="12" fill="#086278"/>
      <text x="60" y="31.5" text-anchor="middle" font-size="12" font-weight="800" fill="#ffffff">✓ 解決策</text>
      <text x="22" y="64" font-size="17.5" font-weight="800" fill="#086278">観測可能な振る舞い</text>
      <text x="22" y="84" font-size="13.5" font-weight="700" fill="#18584f">のみをテストする</text>

      <!-- Center Black-Box Mini Diagram -->
      <g transform="translate(278, 0)">
        <!-- Outer test bracket -->
        <rect x="0" y="14" width="516" height="72" rx="14" fill="#ffffff" stroke="#66b2c7" stroke-width="1.6" stroke-dasharray="6 4"/>
        <rect x="14" y="6" width="102" height="18" rx="9" fill="#086278"/>
        <text x="65" y="18.5" text-anchor="middle" font-size="10.5" font-weight="800" fill="#ffffff">入出力だけ検証</text>

        <!-- Input -->
        <rect x="18" y="33" width="66" height="38" rx="8" fill="#e5f4f8" stroke="#086278" stroke-width="1.8"/>
        <text x="51" y="57" text-anchor="middle" font-size="14.5" font-weight="800" fill="#086278">入力</text>
        <line x1="84" y1="52" x2="112" y2="52" stroke="#086278" stroke-width="2.4" marker-end="url(#tfp-arr-teal)"/>

        <!-- Black box -->
        <rect x="118" y="25" width="246" height="54" rx="11" fill="#18584f"/>
        <text x="241" y="49" text-anchor="middle" font-size="14.5" font-weight="800" fill="#ffffff">仕様を満たす振る舞い</text>
        <text x="241" y="68" text-anchor="middle" font-size="11.5" font-weight="600" fill="#bfd8d2">（実装の詳細は見ない）</text>

        <!-- Output -->
        <line x1="364" y1="52" x2="392" y2="52" stroke="#086278" stroke-width="2.4" marker-end="url(#tfp-arr-teal)"/>
        <rect x="398" y="33" width="100" height="38" rx="8" fill="#e5f4f8" stroke="#086278" stroke-width="2"/>
        <text x="448" y="57" text-anchor="middle" font-size="14.5" font-weight="800" fill="#086278">出力 ✓</text>
      </g>

      <!-- Right Benefit Pills -->
      <g transform="translate(816, 14)">
        <rect width="296" height="30" rx="15" fill="#ffffff" stroke="#66b2c7" stroke-width="1.5"/>
        <text x="148" y="20" text-anchor="middle" font-size="13" font-weight="800" fill="#086278">✓ 偽陽性 防止（リファクタに強い）</text>
        <rect y="38" width="296" height="30" rx="15" fill="#ffffff" stroke="#66b2c7" stroke-width="1.5"/>
        <text x="148" y="58" text-anchor="middle" font-size="13" font-weight="800" fill="#086278">✓ 偽陰性 防止（連携バグを守る）</text>
      </g>
    </g>
    </g>
  </svg>
</div>`;
}

export function buildTestFalsePosNegAnimationCss() {
  return `
/* === False Positive / False Negative Animated Diagram (5 steps) === */
.tfp-stage {
  position: relative;
  display: flex;
  justify-content: center;
  align-items: center;
  width: 100%;
}

.tfp-stage > svg {
  display: block;
  margin: 0.2em auto 0.1em;
  max-height: 432px;
  max-width: 100%;
  width: auto;
  height: auto;
}

.tfp-trigger {
  position: absolute;
  width: 0;
  height: 0;
  overflow: hidden;
  pointer-events: none;
  opacity: 0 !important;
}

.tfp-sans {
  font-family: 'BIZ UDPGothic', 'Noto Sans CJK JP', 'Noto Sans JP', 'Hiragino Sans', sans-serif;
}

/* --- Left Panel (False Positive) base state: Step 1 --- */
.tfp-fp-card {
  fill: #ffffff;
  stroke: #d8cdc0;
  stroke-width: 2.2;
  transition: stroke 360ms ease, box-shadow 360ms ease;
}
.tfp-fp-test-box {
  fill: #e5f4f8;
  stroke: #086278;
  stroke-width: 1.8;
  transition: fill 340ms ease, stroke 340ms ease;
}
.tfp-fp-s1-only {
  opacity: 1;
  transition: opacity 320ms ease;
}
.tfp-fp-s2-only {
  opacity: 0;
  transition: opacity 340ms ease 140ms;
}
.tfp-fp-old-impl {
  opacity: 1;
  transform: scale(1);
  transform-box: fill-box;
  transform-origin: center;
  transition: opacity 320ms ease, transform 360ms cubic-bezier(0.22, 1, 0.36, 1);
}
.tfp-fp-new-impl {
  opacity: 0;
  transform: scale(0.92);
  transform-box: fill-box;
  transform-origin: center;
  transition: opacity 360ms ease 100ms, transform 400ms cubic-bezier(0.22, 1, 0.36, 1) 100ms;
}
.tfp-fp-break-mark {
  opacity: 0;
  transform: scale(0.5);
  transform-box: fill-box;
  transform-origin: center;
  transition: opacity 280ms ease 200ms, transform 360ms cubic-bezier(0.22, 1, 0.36, 1) 200ms;
}

/* --- Right Panel (False Negative) base state: hidden until Step 3 --- */
.tfp-fn-panel {
  opacity: 0;
  transform: translateY(12px);
  transition: opacity 400ms ease, transform 440ms cubic-bezier(0.22, 1, 0.36, 1);
}
.tfp-fn-card {
  fill: #ffffff;
  stroke: #d8cdc0;
  stroke-width: 2.2;
  transition: stroke 360ms ease;
}
.tfp-fn-s3-only {
  opacity: 1;
  transition: opacity 300ms ease;
}
.tfp-fn-s4-only {
  opacity: 0;
  transition: opacity 340ms ease 220ms;
}
.tfp-fn-part-a,
.tfp-fn-part-b {
  transform: translateX(0);
  transition: transform 460ms cubic-bezier(0.22, 1, 0.36, 1);
}
.tfp-fn-mismatch {
  opacity: 0;
  transform: scale(0.55);
  transform-box: fill-box;
  transform-origin: center;
  transition: opacity 300ms ease 260ms, transform 380ms cubic-bezier(0.22, 1, 0.36, 1) 260ms;
}

/* --- Bottom Banner (Solution) base state: hidden until Step 5 --- */
.tfp-sol-panel {
  opacity: 0;
  transform: translateY(14px);
  transition: opacity 420ms ease, transform 460ms cubic-bezier(0.22, 1, 0.36, 1);
}

/* === STEP 2+: REFACTOR BREAKS COUPLED TEST (FALSE POSITIVE) === */
.tfp-stage:has([data-tfp-step="2"][data-bespoke-marp-fragment="active"]) .tfp-fp-card {
  stroke: #e57373;
}
.tfp-stage:has([data-tfp-step="2"][data-bespoke-marp-fragment="active"]) .tfp-fp-test-box {
  fill: #fdeceb;
  stroke: #b42318;
}
.tfp-stage:has([data-tfp-step="2"][data-bespoke-marp-fragment="active"]) .tfp-fp-s1-only {
  opacity: 0;
}
.tfp-stage:has([data-tfp-step="2"][data-bespoke-marp-fragment="active"]) .tfp-fp-s2-only {
  opacity: 1;
}
.tfp-stage:has([data-tfp-step="2"][data-bespoke-marp-fragment="active"]) .tfp-fp-old-impl {
  opacity: 0;
  transform: scale(0.92);
}
.tfp-stage:has([data-tfp-step="2"][data-bespoke-marp-fragment="active"]) .tfp-fp-new-impl {
  opacity: 1;
  transform: scale(1);
}
.tfp-stage:has([data-tfp-step="2"][data-bespoke-marp-fragment="active"]) .tfp-fp-break-mark {
  opacity: 1;
  transform: scale(1);
}

/* === STEP 3+: REVEAL RIGHT PANEL (ISOLATED TESTS ALL PASS) === */
.tfp-stage:has([data-tfp-step="3"][data-bespoke-marp-fragment="active"]) .tfp-fn-panel {
  opacity: 1;
  transform: translateY(0);
}

/* === STEP 4+: INTEGRATE PARTS -> SPEC VIOLATION YET TESTS STAY PASS (FALSE NEGATIVE) === */
.tfp-stage:has([data-tfp-step="4"][data-bespoke-marp-fragment="active"]) .tfp-fn-card {
  stroke: #e57373;
}
.tfp-stage:has([data-tfp-step="4"][data-bespoke-marp-fragment="active"]) .tfp-fn-s3-only {
  opacity: 0;
}
.tfp-stage:has([data-tfp-step="4"][data-bespoke-marp-fragment="active"]) .tfp-fn-s4-only {
  opacity: 1;
}
.tfp-stage:has([data-tfp-step="4"][data-bespoke-marp-fragment="active"]) .tfp-fn-part-a {
  transform: translateX(36px);
}
.tfp-stage:has([data-tfp-step="4"][data-bespoke-marp-fragment="active"]) .tfp-fn-part-b {
  transform: translateX(-36px);
}
.tfp-stage:has([data-tfp-step="4"][data-bespoke-marp-fragment="active"]) .tfp-fn-mismatch {
  opacity: 1;
  transform: scale(1);
}

/* === STEP 5: REVEAL SOLUTION BANNER === */
.tfp-stage:has([data-tfp-step="5"][data-bespoke-marp-fragment="active"]) .tfp-sol-panel {
  opacity: 1;
  transform: translateY(0);
}

/* === Overview & Print: show Step 5 final state === */
body[data-bespoke-view="overview"] .tfp-fp-card,
body[data-bespoke-view="overview"] .tfp-fn-card {
  stroke: #e57373;
  transition: none;
}
body[data-bespoke-view="overview"] .tfp-fp-test-box {
  fill: #fdeceb;
  stroke: #b42318;
  transition: none;
}
body[data-bespoke-view="overview"] .tfp-fp-s1-only,
body[data-bespoke-view="overview"] .tfp-fp-old-impl,
body[data-bespoke-view="overview"] .tfp-fn-s3-only {
  opacity: 0;
  transition: none;
}
body[data-bespoke-view="overview"] .tfp-fp-s2-only,
body[data-bespoke-view="overview"] .tfp-fp-new-impl,
body[data-bespoke-view="overview"] .tfp-fp-break-mark,
body[data-bespoke-view="overview"] .tfp-fn-s4-only,
body[data-bespoke-view="overview"] .tfp-fn-mismatch {
  opacity: 1;
  transform: scale(1);
  transition: none;
}
body[data-bespoke-view="overview"] .tfp-fn-panel,
body[data-bespoke-view="overview"] .tfp-sol-panel {
  opacity: 1;
  transform: translateY(0);
  transition: none;
}
body[data-bespoke-view="overview"] .tfp-fn-part-a {
  transform: translateX(36px);
  transition: none;
}
body[data-bespoke-view="overview"] .tfp-fn-part-b {
  transform: translateX(-36px);
  transition: none;
}

@media print {
  .tfp-fp-card, .tfp-fn-card { stroke: #e57373 !important; }
  .tfp-fp-test-box { fill: #fdeceb !important; stroke: #b42318 !important; }
  .tfp-fp-s1-only, .tfp-fp-old-impl, .tfp-fn-s3-only { opacity: 0 !important; }
  .tfp-fp-s2-only, .tfp-fp-new-impl, .tfp-fp-break-mark, .tfp-fn-s4-only, .tfp-fn-mismatch {
    opacity: 1 !important;
    transform: scale(1) !important;
  }
  .tfp-fn-panel, .tfp-sol-panel { opacity: 1 !important; transform: translateY(0) !important; }
  .tfp-fn-part-a { transform: translateX(36px) !important; }
  .tfp-fn-part-b { transform: translateX(-36px) !important; }
}

@media (prefers-reduced-motion: reduce) {
  .tfp-fp-card, .tfp-fp-test-box, .tfp-fp-s1-only, .tfp-fp-s2-only,
  .tfp-fp-old-impl, .tfp-fp-new-impl, .tfp-fp-break-mark,
  .tfp-fn-panel, .tfp-fn-card, .tfp-fn-s3-only, .tfp-fn-s4-only,
  .tfp-fn-part-a, .tfp-fn-part-b, .tfp-fn-mismatch, .tfp-sol-panel {
    transition: none !important;
  }
}
`;
}
