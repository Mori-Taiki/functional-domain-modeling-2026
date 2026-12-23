import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

/**
 * Generates an inline animated SVG + CSS illustrating "Model = Abstraction (捨象)"
 * and how naive modeling of a baby sleeping -> waking up produces a class with
 * 3 enum states + 2 nullable properties (setting up the Shotgun Validation slide).
 *
 * Driven purely by Marp Bespoke fragments (ArrowRight / Space / ArrowLeft):
 *   - Initial (Step 1): Real-world baby photos (寝る -> 起きる) surrounded by rich
 *                       real-world attributes (かわいい, 小さい, 女の子, おくるみ柄,
 *                       時刻, 状態...).
 *   - Fragment 1 (Step 2): Abstraction (捨象) — irrelevant attributes drop away
 *                          with strike-throughs while only the needed facts
 *                          (3 states + 2 timestamps) are extracted.
 *   - Fragment 2 (Step 3): Naive class emerges — `SleepStatus` (3 states) +
 *                          `DateTimeOffset? Start / End` (2 nullable props),
 *                          leading directly into the 3×4=12 Shotgun Validation trap.
 */

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const INTRO_DIR = path.resolve(__dirname, '../slides/assets/intro');

let cachedPhotoUris = null;
function getBabyIllustrationDataUris() {
  if (cachedPhotoUris) return cachedPhotoUris;
  const load = (name) => {
    const filePath = path.join(INTRO_DIR, name);
    if (!fs.existsSync(filePath)) return '';
    const ext = path.extname(name).toLowerCase();
    const mime = ext === '.png' ? 'image/png' : 'image/jpeg';
    return `data:${mime};base64,${fs.readFileSync(filePath).toString('base64')}`;
  };
  cachedPhotoUris = {
    sleeping: load('baby-sleeping.png'),
    awake: load('baby-awake.png'),
  };
  return cachedPhotoUris;
}

export function buildNaiveModelingAnimatedHtml() {
  const { sleeping, awake } = getBabyIllustrationDataUris();

  return `<div class="nm-stage" role="img" aria-label="現実世界の赤ちゃんが寝て起きる様子から不要な情報（かわいい・小さい・女の子など）を捨象し、必要な情報だけを拾った結果、3つの状態と2つのnullableプロパティを持つクラスが素朴に生み出される3ステップアニメーション図">
  <span class="nm-trigger" data-nm-step="2"></span>
  <span class="nm-trigger" data-nm-step="3"></span>
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1160 448" width="1160" height="448">
    <defs>
      <clipPath id="nm-clip-sleep">
        <rect x="0" y="0" width="146" height="190" rx="12"/>
      </clipPath>
      <clipPath id="nm-clip-awake">
        <rect x="0" y="0" width="146" height="190" rx="12"/>
      </clipPath>
      <marker id="nm-arr-terra" viewBox="0 0 10 10" refX="7.5" refY="5" markerWidth="5" markerHeight="5" orient="auto">
        <path d="M 1 1.5 L 8.5 5 L 1 8.5 z" fill="#cf4a24"/>
      </marker>
      <marker id="nm-arr-teal" viewBox="0 0 10 10" refX="7.5" refY="5" markerWidth="5" markerHeight="5" orient="auto">
        <path d="M 1 1.5 L 8.5 5 L 1 8.5 z" fill="#086278"/>
      </marker>
      <marker id="nm-arr-red" viewBox="0 0 10 10" refX="7.5" refY="5" markerWidth="5" markerHeight="5" orient="auto">
        <path d="M 1 1.5 L 8.5 5 L 1 8.5 z" fill="#b42318"/>
      </marker>
    </defs>

    <!-- Slide-matching background -->
    <rect width="1160" height="448" fill="#fffdf9"/>

    <!-- Top Phase Headers -->
    <g class="nm-sans">
      <text x="196" y="24" text-anchor="middle" font-size="15.5" font-weight="800" fill="#6e625a">① 現実世界（無限の情報）</text>
      <text x="572" y="24" text-anchor="middle" font-size="15.5" font-weight="800" fill="#086278" class="nm-s2">② モデル化（抽出と捨象）</text>
      <text x="954" y="24" text-anchor="middle" font-size="15.5" font-weight="800" fill="#463a33" class="nm-s3">③ クラスとして表現</text>
    </g>

    <!-- =========================================================
         STEP 1 (LEFT): REAL WORLD — Baby Sleeping -> Awake Illustrations
         ========================================================= -->
    <g transform="translate(16, 38)" class="nm-sans">
      <rect width="360" height="398" rx="16" fill="#ffffff" stroke="#d8cdc0" stroke-width="2"/>

      <!-- Illustration 1: Sleeping -->
      <g transform="translate(16, 16)">
        <rect width="146" height="190" rx="12" fill="#f9f5ef" stroke="#d8cdc0" stroke-width="1.5"/>
        <image href="${sleeping}" x="8" y="8" width="130" height="142" preserveAspectRatio="xMidYMid meet" clip-path="url(#nm-clip-sleep)"/>
        <rect x="8" y="156" width="130" height="26" rx="13" fill="rgba(24, 18, 16, 0.78)"/>
        <text x="73" y="174" text-anchor="middle" font-size="13" font-weight="800" fill="#ffffff">寝る（21:30）</text>
      </g>

      <!-- Transition Arrow between illustrations -->
      <line x1="166" y1="112" x2="190" y2="112" stroke="#cf4a24" stroke-width="3.2" marker-end="url(#nm-arr-terra)"/>

      <!-- Illustration 2: Awake -->
      <g transform="translate(198, 16)">
        <rect width="146" height="190" rx="12" fill="#f9f5ef" stroke="#d8cdc0" stroke-width="1.5"/>
        <image href="${awake}" x="8" y="8" width="130" height="142" preserveAspectRatio="xMidYMid meet" clip-path="url(#nm-clip-awake)"/>
        <rect x="8" y="156" width="130" height="26" rx="13" fill="rgba(24, 18, 16, 0.78)"/>
        <text x="73" y="174" text-anchor="middle" font-size="13" font-weight="800" fill="#ffffff">起きる（06:45）</text>
      </g>

      <!-- Real-world attributes cloud below illustrations -->
      <line x1="16" y1="222" x2="344" y2="222" stroke="#e8dfd5" stroke-width="1.5" stroke-dasharray="5 4"/>
      <text x="180" y="244" text-anchor="middle" font-size="13" font-weight="800" fill="#6e625a">現実にあるたくさんの情報</text>

      <!-- Needed info chips (stay bright & get highlighted in Step 2+) -->
      <g class="nm-chip-need" transform="translate(16, 256)">
        <rect width="104" height="30" rx="15" fill="#e5f4f8" stroke="#66b2c7" stroke-width="1.5"/>
        <text x="52" y="20" text-anchor="middle" font-size="13" font-weight="800" fill="#086278">入眠時刻</text>
      </g>
      <g class="nm-chip-need" transform="translate(128, 256)">
        <rect width="104" height="30" rx="15" fill="#e5f4f8" stroke="#66b2c7" stroke-width="1.5"/>
        <text x="52" y="20" text-anchor="middle" font-size="13" font-weight="800" fill="#086278">起床時刻</text>
      </g>
      <g class="nm-chip-need" transform="translate(240, 256)">
        <rect width="104" height="30" rx="15" fill="#e5f4f8" stroke="#66b2c7" stroke-width="1.5"/>
        <text x="52" y="20" text-anchor="middle" font-size="13" font-weight="800" fill="#086278">寝てる/起きた</text>
      </g>

      <!-- Irrelevant info chips (dimmed in Step 2+) -->
      <g class="nm-chip-drop" transform="translate(16, 298)">
        <rect width="98" height="30" rx="15" fill="#f9f5ef" stroke="#d8cdc0" stroke-width="1.4"/>
        <text x="49" y="20" text-anchor="middle" font-size="13" font-weight="700" fill="#6e625a">かわいい</text>
      </g>
      <g class="nm-chip-drop" transform="translate(122, 298)">
        <rect width="84" height="30" rx="15" fill="#f9f5ef" stroke="#d8cdc0" stroke-width="1.4"/>
        <text x="42" y="20" text-anchor="middle" font-size="13" font-weight="700" fill="#6e625a">小さい</text>
      </g>
      <g class="nm-chip-drop" transform="translate(214, 298)">
        <rect width="130" height="30" rx="15" fill="#f9f5ef" stroke="#d8cdc0" stroke-width="1.4"/>
        <text x="65" y="20" text-anchor="middle" font-size="13" font-weight="700" fill="#6e625a">女の子（第一子）</text>
      </g>
      <g class="nm-chip-drop" transform="translate(16, 338)">
        <rect width="154" height="30" rx="15" fill="#f9f5ef" stroke="#d8cdc0" stroke-width="1.4"/>
        <text x="77" y="20" text-anchor="middle" font-size="13" font-weight="700" fill="#6e625a">花柄のスタイ</text>
      </g>
      <g class="nm-chip-drop" transform="translate(178, 338)">
        <rect width="166" height="30" rx="15" fill="#f9f5ef" stroke="#d8cdc0" stroke-width="1.4"/>
        <text x="83" y="20" text-anchor="middle" font-size="13" font-weight="700" fill="#6e625a">髪の毛ふわふわ etc.</text>
      </g>
    </g>

    <!-- =========================================================
         STEP 2 (CENTER): ABSTRACTION — Pick Needed & Discard Noise
         ========================================================= -->
    <g class="nm-s2">
      <!-- Arrow Left -> Center -->
      <path class="nm-arrow-draw nm-arr-1" pathLength="100" d="M 380 236 L 414 236" fill="none" stroke="#086278" stroke-width="3.6" marker-end="url(#nm-arr-teal)"/>

      <g transform="translate(422, 38)" class="nm-sans">
        <!-- TOP BOX: Pick needed info -->
        <rect width="300" height="222" rx="16" fill="#e5f4f8" stroke="#086278" stroke-width="2.4"/>
        <rect x="16" y="14" width="164" height="26" rx="13" fill="#086278"/>
        <text x="98" y="31.5" text-anchor="middle" font-size="13" font-weight="800" fill="#ffffff">必要な情報だけを拾う</text>

        <!-- Extracted Item 1: 3 states -->
        <g transform="translate(16, 52)">
          <rect width="268" height="72" rx="10" fill="#ffffff" stroke="#66b2c7" stroke-width="1.6"/>
          <text x="12" y="23" font-size="13.5" font-weight="800" fill="#086278">● 3つの状態</text>
          <rect x="12" y="34" width="76" height="26" rx="6" fill="#f9f5ef" stroke="#d8cdc0" stroke-width="1.2"/>
          <text x="50" y="51.5" text-anchor="middle" font-size="12" font-weight="700" fill="#221b18">未記録</text>
          <rect x="96" y="34" width="76" height="26" rx="6" fill="#fdf2e9" stroke="#e0a986" stroke-width="1.2"/>
          <text x="134" y="51.5" text-anchor="middle" font-size="12" font-weight="700" fill="#b03a18">入眠中</text>
          <rect x="180" y="34" width="76" height="26" rx="6" fill="#e5f4f8" stroke="#66b2c7" stroke-width="1.2"/>
          <text x="218" y="51.5" text-anchor="middle" font-size="12" font-weight="700" fill="#086278">完了</text>
        </g>

        <!-- Extracted Item 2: 2 timestamps -->
        <g transform="translate(16, 134)">
          <rect width="268" height="72" rx="10" fill="#ffffff" stroke="#66b2c7" stroke-width="1.6"/>
          <text x="12" y="23" font-size="13.5" font-weight="800" fill="#086278">● 2つの時刻データ</text>
          <rect x="12" y="34" width="118" height="26" rx="6" fill="#edf5f3" stroke="#bfd8d2" stroke-width="1.2"/>
          <text x="71" y="51.5" text-anchor="middle" font-size="12.5" font-weight="700" fill="#18584f">入眠時刻 (Start)</text>
          <rect x="138" y="34" width="118" height="26" rx="6" fill="#edf5f3" stroke="#bfd8d2" stroke-width="1.2"/>
          <text x="197" y="51.5" text-anchor="middle" font-size="12.5" font-weight="700" fill="#18584f">起床時刻 (End)</text>
        </g>

        <!-- BOTTOM BOX: Discard noise (捨象) -->
        <g transform="translate(0, 240)">
          <rect width="300" height="158" rx="16" fill="#f9f5ef" stroke="#d8cdc0" stroke-width="1.8" stroke-dasharray="6 5"/>
          <rect x="16" y="14" width="166" height="26" rx="13" fill="#6e625a"/>
          <text x="99" y="31.5" text-anchor="middle" font-size="13" font-weight="800" fill="#ffffff">不要な情報は捨象する</text>

          <!-- Struck-through discarded chips -->
          <g transform="translate(16, 54)" class="nm-discard-group">
            <g transform="translate(0, 0)">
              <rect width="84" height="28" rx="14" fill="#ffffff" stroke="#d8cdc0" stroke-width="1.2"/>
              <text x="42" y="19" text-anchor="middle" font-size="12.5" font-weight="700" fill="#6e625a">かわいい</text>
              <line class="nm-strike nm-st1" pathLength="100" x1="4" y1="14" x2="80" y2="14"/>
            </g>
            <g transform="translate(92, 0)">
              <rect width="74" height="28" rx="14" fill="#ffffff" stroke="#d8cdc0" stroke-width="1.2"/>
              <text x="37" y="19" text-anchor="middle" font-size="12.5" font-weight="700" fill="#6e625a">小さい</text>
              <line class="nm-strike nm-st2" pathLength="100" x1="4" y1="14" x2="70" y2="14"/>
            </g>
            <g transform="translate(174, 0)">
              <rect width="94" height="28" rx="14" fill="#ffffff" stroke="#d8cdc0" stroke-width="1.2"/>
              <text x="47" y="19" text-anchor="middle" font-size="12.5" font-weight="700" fill="#6e625a">女の子</text>
              <line class="nm-strike nm-st3" pathLength="100" x1="4" y1="14" x2="90" y2="14"/>
            </g>
            <g transform="translate(0, 38)">
              <rect width="136" height="28" rx="14" fill="#ffffff" stroke="#d8cdc0" stroke-width="1.2"/>
              <text x="68" y="19" text-anchor="middle" font-size="12.5" font-weight="700" fill="#6e625a">花柄のスタイ</text>
              <line class="nm-strike nm-st4" pathLength="100" x1="4" y1="14" x2="132" y2="14"/>
            </g>
            <g transform="translate(144, 38)">
              <rect width="124" height="28" rx="14" fill="#ffffff" stroke="#d8cdc0" stroke-width="1.2"/>
              <text x="62" y="19" text-anchor="middle" font-size="12.5" font-weight="700" fill="#6e625a">髪の毛ふわふわ</text>
              <line class="nm-strike nm-st5" pathLength="100" x1="4" y1="14" x2="120" y2="14"/>
            </g>
          </g>

          <text x="150" y="144" text-anchor="middle" font-size="12" font-weight="700" fill="#6e625a">※ 親には超大事だが、睡眠計算には不要！</text>
        </g>
      </g>
    </g>

    <!-- =========================================================
         STEP 3 (RIGHT): CLASS — 3 States + 2 Nullable Props
         ========================================================= -->
    <g class="nm-s3">
      <!-- Arrow Center -> Right -->
      <path class="nm-arrow-draw nm-arr-2" pathLength="100" d="M 726 150 L 760 150" fill="none" stroke="#086278" stroke-width="3.6" marker-end="url(#nm-arr-teal)"/>

      <g transform="translate(768, 72)" class="nm-sans">
        <!-- VS Dark Code Card -->
        <rect width="376" height="314" rx="16" fill="#1e1e1e" stroke="#3c3c3c" stroke-width="2"/>

        <!-- Code Header Bar -->
        <rect width="376" height="36" rx="16" fill="#2c2420"/>
        <rect y="18" width="376" height="18" fill="#2c2420"/>
        <text x="18" y="24" font-size="13.5" font-weight="700" fill="#d8cdc0" class="nm-mono">SleepRecord.cs</text>

        <!-- Neutral highlight bands corresponding to 3 states & 2 props -->
        <rect x="10" y="50" width="356" height="56" rx="6" fill="rgba(78, 201, 176, 0.13)" stroke="rgba(78, 201, 176, 0.42)" stroke-width="1"/>
        <rect x="10" y="190" width="356" height="62" rx="6" fill="rgba(86, 156, 214, 0.13)" stroke="rgba(86, 156, 214, 0.42)" stroke-width="1"/>

        <!-- C# Code Lines -->
        <g class="nm-mono" font-size="14.5" font-weight="600">
          <text x="20" y="72"><tspan fill="#569cd6">enum</tspan> <tspan fill="#4ec9b0">SleepStatus</tspan> <tspan fill="#6a9955">// 3つの状態</tspan></text>
          <text x="20" y="96" fill="#dcdcdc">{ NotStarted, Sleeping, Completed }</text>

          <text x="20" y="136"><tspan fill="#569cd6">public class</tspan> <tspan fill="#4ec9b0">SleepRecord</tspan></text>
          <text x="20" y="156" fill="#dcdcdc">{</text>
          <text x="34" y="178"><tspan fill="#569cd6">public</tspan> <tspan fill="#4ec9b0">SleepStatus</tspan> <tspan fill="#dcdcdc">Status</tspan> <tspan fill="#9b9b9b">{ get; set; }</tspan></text>
          <text x="34" y="212"><tspan fill="#569cd6">public</tspan> <tspan fill="#4ec9b0">DateTimeOffset?</tspan> <tspan fill="#dcdcdc">Start</tspan> <tspan fill="#9b9b9b">{ get; set; }</tspan></text>
          <text x="34" y="238"><tspan fill="#569cd6">public</tspan> <tspan fill="#4ec9b0">DateTimeOffset?</tspan> <tspan fill="#dcdcdc">End</tspan>   <tspan fill="#9b9b9b">{ get; set; }</tspan></text>
          <text x="20" y="266" fill="#dcdcdc">}</text>
        </g>

        <!-- Neutral annotation inside bottom of code card -->
        <text x="20" y="294" font-size="12.5" font-weight="600" fill="#9b9b9b">※ 入眠前・起床前は未入力のため nullable (?) に</text>
      </g>
    </g>
  </svg>
</div>`;
}

export function buildNaiveModelingAnimationCss() {
  return `
/* === Naive Modeling (Real World -> Abstraction -> 3 States + 2 Nullable Props) === */
.nm-stage {
  position: relative;
  display: flex;
  justify-content: center;
  align-items: center;
  width: 100%;
}

.nm-stage > svg {
  display: block;
  margin: 0.08em auto 0;
  max-height: 438px;
  max-width: 100%;
  width: auto;
  height: auto;
}

.nm-trigger {
  position: absolute;
  width: 0;
  height: 0;
  overflow: hidden;
  pointer-events: none;
  opacity: 0 !important;
}

.nm-sans {
  font-family: 'BIZ UDPGothic', 'Noto Sans CJK JP', 'Noto Sans JP', 'Hiragino Sans', sans-serif;
}
.nm-mono {
  font-family: 'Cascadia Code', 'Noto Sans Mono CJK JP', 'Consolas', monospace;
}

/* Initial state (Step 1) */
.nm-chip-need,
.nm-chip-drop {
  transition: opacity 380ms ease;
}

.nm-s2 {
  opacity: 0;
  transform: translateX(-16px);
  transition: opacity 420ms ease, transform 460ms cubic-bezier(0.22, 1, 0.36, 1);
}

.nm-s3 {
  opacity: 0;
  transform: translateX(-16px);
  transition: opacity 440ms ease, transform 480ms cubic-bezier(0.22, 1, 0.36, 1);
}

.nm-arrow-draw {
  stroke-dasharray: 100;
  stroke-dashoffset: 100;
  transition: stroke-dashoffset 440ms cubic-bezier(0.22, 1, 0.36, 1) 80ms;
}

.nm-strike {
  stroke: #b42318;
  stroke-width: 2.2;
  stroke-linecap: round;
  stroke-dasharray: 100;
  stroke-dashoffset: 100;
  opacity: 0;
  transition: stroke-dashoffset 360ms cubic-bezier(0.22, 1, 0.36, 1), opacity 140ms ease;
}

/* === STEP 2 ACTIVE: Abstraction (extract needed, discard noise) === */
.nm-stage:has([data-nm-step="2"][data-bespoke-marp-fragment="active"]) .nm-s2 {
  opacity: 1;
  transform: translateX(0);
}
.nm-stage:has([data-nm-step="2"][data-bespoke-marp-fragment="active"]) .nm-arr-1 {
  stroke-dashoffset: 0;
}
.nm-stage:has([data-nm-step="2"][data-bespoke-marp-fragment="active"]) .nm-chip-drop {
  opacity: 0.32;
}
.nm-stage:has([data-nm-step="2"][data-bespoke-marp-fragment="active"]) .nm-strike {
  stroke-dashoffset: 0;
  opacity: 0.85;
}
.nm-stage:has([data-nm-step="2"][data-bespoke-marp-fragment="active"]) .nm-st1 { transition-delay: 160ms; }
.nm-stage:has([data-nm-step="2"][data-bespoke-marp-fragment="active"]) .nm-st2 { transition-delay: 220ms; }
.nm-stage:has([data-nm-step="2"][data-bespoke-marp-fragment="active"]) .nm-st3 { transition-delay: 280ms; }
.nm-stage:has([data-nm-step="2"][data-bespoke-marp-fragment="active"]) .nm-st4 { transition-delay: 340ms; }
.nm-stage:has([data-nm-step="2"][data-bespoke-marp-fragment="active"]) .nm-st5 { transition-delay: 400ms; }

/* === STEP 3 ACTIVE: Naive class emerges === */
.nm-stage:has([data-nm-step="3"][data-bespoke-marp-fragment="active"]) .nm-s3 {
  opacity: 1;
  transform: translateX(0);
}
.nm-stage:has([data-nm-step="3"][data-bespoke-marp-fragment="active"]) .nm-arr-2 {
  stroke-dashoffset: 0;
}

/* Overview & Print: show complete final state */
body[data-bespoke-view="overview"] .nm-s2,
body[data-bespoke-view="overview"] .nm-s3 {
  opacity: 1;
  transform: none;
  transition: none;
}
body[data-bespoke-view="overview"] .nm-arrow-draw,
body[data-bespoke-view="overview"] .nm-strike {
  stroke-dashoffset: 0;
  opacity: 0.85;
  transition: none;
}
body[data-bespoke-view="overview"] .nm-chip-drop {
  opacity: 0.32;
  transition: none;
}

@media print {
  .nm-s2, .nm-s3 { opacity: 1 !important; transform: none !important; }
  .nm-arrow-draw { stroke-dashoffset: 0 !important; }
  .nm-strike { stroke-dashoffset: 0 !important; opacity: 0.85 !important; }
  .nm-chip-drop { opacity: 0.32 !important; }
}

@media (prefers-reduced-motion: reduce) {
  .nm-s2, .nm-s3, .nm-arrow-draw, .nm-strike, .nm-chip-need, .nm-chip-drop {
    transition: none !important;
  }
}
`;
}
