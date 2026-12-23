/**
 * Generates an inline animated SVG + CSS for the "意味のある状態だけ残す" (Domain Model States) diagram.
 *
 * Top lane (Before): Optional properties (`SleepRecord` with `Status` + `Start?` + `End?`)
 *   mutated in-place — the type never changes, so `null` and contradictions remain possible.
 * Bottom lane (After): Distinct state types (`未記録` -> `入眠のみ記録` -> `記録完了` | `時刻逆転`).
 *
 * Driven purely by Marp Bespoke fragments (ArrowRight / Space / ArrowLeft):
 *   - Initial (Step 1): Top Before lane (optional progression) + Bottom starting state `未記録`.
 *   - Fragment 1 (Step 2): `入眠時刻` drops into 「入眠を記録」, drawing into `入眠のみ記録`.
 *   - Fragment 2 (Step 3): `起床時刻` drops into 「起床を記録」, branching into `記録完了` | `時刻逆転`.
 */

export function buildDomainStatesAnimatedHtml() {
  return `<div class="dms-stage" role="img" aria-label="上段Beforeはオプショナルプロパティのまま同じSleepRecord型の値を書き換えて進め、下段Afterは未記録型から入眠のみ記録型、記録完了型または時刻逆転型へ型ごとに遷移するアニメーション図">
  <span class="dms-trigger" data-dms-step="2"></span>
  <span class="dms-trigger" data-dms-step="3"></span>
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1160 364" width="1160" height="364">
    <defs>
      <marker id="dms-arr-muted" viewBox="0 0 10 10" refX="7.5" refY="5" markerWidth="5" markerHeight="5" orient="auto">
        <path d="M 1 1.5 L 8.5 5 L 1 8.5 z" fill="#8c7d73"/>
      </marker>
      <marker id="dms-arr-terra" viewBox="0 0 10 10" refX="7.5" refY="5" markerWidth="5.2" markerHeight="5.2" orient="auto">
        <path d="M 1 1.5 L 8.5 5 L 1 8.5 z" fill="#cf4a24"/>
      </marker>
      <marker id="dms-arr-teal" viewBox="0 0 10 10" refX="7.5" refY="5" markerWidth="5.2" markerHeight="5.2" orient="auto">
        <path d="M 1 1.5 L 8.5 5 L 1 8.5 z" fill="#086278"/>
      </marker>
      <marker id="dms-arr-red" viewBox="0 0 10 10" refX="7.5" refY="5" markerWidth="5.2" markerHeight="5.2" orient="auto">
        <path d="M 1 1.5 L 8.5 5 L 1 8.5 z" fill="#b42318"/>
      </marker>
    </defs>

    <rect width="1160" height="364" fill="#fffdf9"/>

    <!-- Structural dividers -->
    <line x1="140" y1="8" x2="140" y2="356" stroke="#e8dfd5" stroke-width="1.5"/>
    <line x1="14" y1="146" x2="1146" y2="146" stroke="#d8cdc0" stroke-width="1.8" stroke-dasharray="6 5"/>

    <!-- =========================================================
         TOP LANE (BEFORE): Optional properties mutated on the same class
         ========================================================= -->
    <g class="dms-sans">
      <!-- Left Row Label: Before -->
      <rect x="14" y="20" width="112" height="28" rx="14" fill="#fdeceb" stroke="#e57373" stroke-width="1.5"/>
      <text x="70" y="39" text-anchor="middle" font-size="14" font-weight="800" fill="#b42318">Before</text>
      <text x="70" y="72" text-anchor="middle" font-size="13.5" font-weight="800" fill="#221b18">オプショナル</text>
      <text x="70" y="92" text-anchor="middle" font-size="13.5" font-weight="800" fill="#221b18">のまま進める</text>
      <text x="70" y="118" text-anchor="middle" font-size="11.5" font-weight="700" fill="#b42318">型はずっと同じ</text>

      <!-- Before Box 1: NotStarted -->
      <g transform="translate(156, 16)">
        <rect width="224" height="112" rx="12" fill="#ffffff" stroke="#e57373" stroke-width="1.8"/>
        <rect width="224" height="28" rx="12" fill="#fdeceb"/>
        <rect y="14" width="224" height="14" fill="#fdeceb"/>
        <text x="112" y="20" text-anchor="middle" font-size="13.5" font-weight="800" fill="#b42318" class="dms-mono">SleepRecord</text>
        <g class="dms-mono" font-size="12.5" font-weight="700">
          <text x="14" y="50" fill="#463a33">Status: NotStarted</text>
          <text x="14" y="74" fill="#b42318">Start : null</text>
          <text x="14" y="98" fill="#b42318">End   : null</text>
        </g>
      </g>

      <!-- Arrow 1 -->
      <line x1="384" y1="72" x2="466" y2="72" stroke="#8c7d73" stroke-width="2.6" marker-end="url(#dms-arr-muted)"/>
      <text x="425" y="62" text-anchor="middle" font-size="12.5" font-weight="700" fill="#6e625a">入眠を記録</text>
      <text x="425" y="90" text-anchor="middle" font-size="11" font-weight="600" fill="#8c7d73">書き換え</text>

      <!-- Before Box 2: Sleeping -->
      <g transform="translate(476, 16)">
        <rect width="224" height="112" rx="12" fill="#ffffff" stroke="#e57373" stroke-width="1.8"/>
        <rect width="224" height="28" rx="12" fill="#fdeceb"/>
        <rect y="14" width="224" height="14" fill="#fdeceb"/>
        <text x="112" y="20" text-anchor="middle" font-size="13.5" font-weight="800" fill="#b42318" class="dms-mono">SleepRecord</text>
        <g class="dms-mono" font-size="12.5" font-weight="700">
          <text x="14" y="50" fill="#463a33">Status: Sleeping</text>
          <text x="14" y="74" fill="#221b18">Start : 21:30</text>
          <text x="14" y="98" fill="#b42318">End   : null</text>
        </g>
      </g>

      <!-- Arrow 2 -->
      <line x1="704" y1="72" x2="786" y2="72" stroke="#8c7d73" stroke-width="2.6" marker-end="url(#dms-arr-muted)"/>
      <text x="745" y="62" text-anchor="middle" font-size="12.5" font-weight="700" fill="#6e625a">起床を記録</text>
      <text x="745" y="90" text-anchor="middle" font-size="11" font-weight="600" fill="#8c7d73">書き換え</text>

      <!-- Before Box 3: Completed (still nullable!) -->
      <g transform="translate(796, 16)">
        <rect width="224" height="112" rx="12" fill="#ffffff" stroke="#e57373" stroke-width="1.8"/>
        <rect width="224" height="28" rx="12" fill="#fdeceb"/>
        <rect y="14" width="224" height="14" fill="#fdeceb"/>
        <text x="112" y="20" text-anchor="middle" font-size="13.5" font-weight="800" fill="#b42318" class="dms-mono">SleepRecord</text>
        <g class="dms-mono" font-size="12.5" font-weight="700">
          <text x="14" y="50" fill="#463a33">Status: Completed</text>
          <text x="14" y="74" fill="#221b18">Start : 21:30 <tspan font-size="11" fill="#b42318">(null可)</tspan></text>
          <text x="14" y="98" fill="#221b18">End   : 06:45 <tspan font-size="11" fill="#b42318">(null可)</tspan></text>
        </g>
      </g>

      <!-- Right Warning Pill on Before lane -->
      <g transform="translate(1032, 24)">
        <rect width="114" height="96" rx="12" fill="#fdeceb" stroke="#e57373" stroke-width="1.6" stroke-dasharray="4 3"/>
        <text x="57" y="29" text-anchor="middle" font-size="12" font-weight="800" fill="#b42318">型が変わらない</text>
        <text x="57" y="53" text-anchor="middle" font-size="11.5" font-weight="700" fill="#463a33">× null のまま</text>
        <text x="57" y="71" text-anchor="middle" font-size="11.5" font-weight="700" fill="#463a33">× 順序飛ばし可</text>
        <text x="57" y="89" text-anchor="middle" font-size="11.5" font-weight="700" fill="#463a33">× 時刻逆転可</text>
      </g>
    </g>

    <!-- =========================================================
         BOTTOM LANE (AFTER): Distinct State Types (animated)
         ========================================================= -->
    <g class="dms-sans">
      <!-- Left Row Label: After -->
      <rect x="14" y="196" width="112" height="28" rx="14" fill="#e5f4f8" stroke="#66b2c7" stroke-width="1.5"/>
      <text x="70" y="215" text-anchor="middle" font-size="14" font-weight="800" fill="#086278">After</text>
      <text x="70" y="248" text-anchor="middle" font-size="13.5" font-weight="800" fill="#221b18">状態ごとに</text>
      <text x="70" y="268" text-anchor="middle" font-size="13.5" font-weight="800" fill="#221b18">型を分ける</text>
      <text x="70" y="294" text-anchor="middle" font-size="11.5" font-weight="700" fill="#086278">不正状態は不能</text>

      <!-- State Type 1: 未記録 (visible from Step 1) -->
      <g class="dms-state-1" transform="translate(156, 210)">
        <rect width="144" height="78" rx="14" fill="#f9f5ef" stroke="#8c7d73" stroke-width="2.2"/>
        <text x="72" y="46" text-anchor="middle" font-size="19" font-weight="800" fill="#463a33">未記録</text>
      </g>

      <!-- STEP 2: 入眠時刻 + 入眠を記録 -> 入眠のみ記録 -->
      <g class="dms-in-sleep">
        <rect x="334" y="164" width="104" height="34" rx="10" fill="#ffffff" stroke="#8c7d73" stroke-width="1.8"/>
        <text x="386" y="186" text-anchor="middle" font-size="14" font-weight="800" fill="#463a33">入眠時刻</text>
      </g>
      <path class="dms-feed-1" pathLength="100" d="M 386 198 L 386 233 Q 386 249 402 249" fill="none" stroke="#8c7d73" stroke-width="2.4"/>

      <path class="dms-arrow-1" pathLength="100" d="M 304 249 L 466 249" fill="none" stroke="#cf4a24" stroke-width="3.4" marker-end="url(#dms-arr-terra)"/>
      <text class="dms-lbl-1" x="385" y="276" text-anchor="middle" font-size="14.5" font-weight="800" fill="#b03a18">入眠を記録</text>

      <!-- State Type 2: 入眠のみ記録 -->
      <g class="dms-state-2" transform="translate(476, 202)">
        <rect width="194" height="94" rx="14" fill="#fdf2e9" stroke="#cf4a24" stroke-width="2.2"/>
        <text x="97" y="32" text-anchor="middle" font-size="18" font-weight="800" fill="#b03a18">入眠のみ記録</text>
        <g class="dms-state-2-inner">
          <rect x="24" y="46" width="146" height="34" rx="8" fill="#ffffff" stroke="#e0a986" stroke-width="1.8"/>
          <text x="97" y="68" text-anchor="middle" font-size="14" font-weight="800" fill="#463a33">入眠時刻</text>
        </g>
      </g>

      <!-- STEP 3: 起床時刻 + 起床を記録 -> 記録完了 | 時刻逆転 -->
      <g class="dms-in-wake">
        <rect x="696" y="164" width="104" height="34" rx="10" fill="#ffffff" stroke="#8c7d73" stroke-width="1.8"/>
        <text x="748" y="186" text-anchor="middle" font-size="14" font-weight="800" fill="#463a33">起床時刻</text>
      </g>
      <path class="dms-feed-2" pathLength="100" d="M 748 198 L 748 233 Q 748 249 764 249" fill="none" stroke="#8c7d73" stroke-width="2.4"/>

      <path class="dms-arrow-2" pathLength="100" d="M 674 249 L 814 249" fill="none" stroke="#463a33" stroke-width="3.4"/>
      <text class="dms-lbl-2" x="744" y="276" text-anchor="middle" font-size="14.5" font-weight="800" fill="#221b18">起床を記録</text>

      <!-- Diverging branches -->
      <path class="dms-branch-ok" pathLength="100" d="M 814 249 C 848 249, 852 215, 886 215" fill="none" stroke="#086278" stroke-width="3.4" stroke-linecap="round" marker-end="url(#dms-arr-teal)"/>
      <path class="dms-branch-ng" d="M 814 249 C 848 249, 852 318, 886 318" fill="none" stroke="#b42318" stroke-width="3" stroke-dasharray="6 4" stroke-linecap="round" marker-end="url(#dms-arr-red)"/>

      <!-- State Type 3: 記録完了 -->
      <g class="dms-state-3" transform="translate(896, 168)">
        <rect width="250" height="94" rx="14" fill="#e5f4f8" stroke="#086278" stroke-width="2.2"/>
        <text x="125" y="32" text-anchor="middle" font-size="18" font-weight="800" fill="#086278">記録完了</text>
        <rect x="14" y="46" width="106" height="34" rx="8" fill="#ffffff" stroke="#66b2c7" stroke-width="1.8"/>
        <text x="67" y="68" text-anchor="middle" font-size="13.5" font-weight="800" fill="#463a33">入眠時刻</text>
        <rect x="130" y="46" width="106" height="34" rx="8" fill="#ffffff" stroke="#66b2c7" stroke-width="1.8"/>
        <text x="183" y="68" text-anchor="middle" font-size="13.5" font-weight="800" fill="#463a33">起床時刻</text>
      </g>

      <!-- Error Type: 時刻逆転 -->
      <g class="dms-state-err" transform="translate(896, 288)">
        <rect width="250" height="60" rx="14" fill="#fdeceb" stroke="#b42318" stroke-width="2.2"/>
        <text x="125" y="37" text-anchor="middle" font-size="18.5" font-weight="800" fill="#b42318">時刻逆転</text>
      </g>
    </g>
  </svg>
</div>`;
}

export function buildDomainStatesAnimationCss() {
  return `
/* === Domain Model States (Before Optional vs. After Typed States) Animation === */
.dms-stage {
  position: relative;
  display: flex;
  justify-content: center;
  align-items: center;
  width: 100%;
}

.dms-stage > svg {
  display: block;
  margin: 0.12em auto 0;
  max-height: 318px;
  max-width: 100%;
  width: auto;
  height: auto;
}

.dms-trigger {
  position: absolute;
  width: 0;
  height: 0;
  overflow: hidden;
  pointer-events: none;
  opacity: 0 !important;
}

.dms-sans {
  font-family: 'BIZ UDPGothic', 'Noto Sans CJK JP', 'Noto Sans JP', 'Hiragino Sans', sans-serif;
}
.dms-mono {
  font-family: 'Cascadia Code', 'Noto Sans Mono CJK JP', 'Consolas', monospace;
}

/* Step 2 hidden initially */
.dms-in-sleep {
  opacity: 0;
  transform: translateY(-14px);
  transition: opacity 340ms ease, transform 420ms cubic-bezier(0.22, 1, 0.36, 1);
}
.dms-feed-1 {
  stroke-dasharray: 100;
  stroke-dashoffset: 100;
  opacity: 0;
  transition: stroke-dashoffset 320ms cubic-bezier(0.22, 1, 0.36, 1) 120ms, opacity 160ms ease 120ms;
}
.dms-arrow-1 {
  stroke-dasharray: 100;
  stroke-dashoffset: 100;
  opacity: 0;
  transition: stroke-dashoffset 440ms cubic-bezier(0.22, 1, 0.36, 1) 100ms, opacity 160ms ease 100ms;
}
.dms-lbl-1 {
  opacity: 0;
  transition: opacity 320ms ease 180ms;
}
.dms-state-2 {
  opacity: 0;
  transform: translate(458px, 202px);
  transition: opacity 420ms ease 260ms, transform 480ms cubic-bezier(0.22, 1, 0.36, 1) 260ms;
}

/* Step 3 hidden initially */
.dms-in-wake {
  opacity: 0;
  transform: translateY(-14px);
  transition: opacity 340ms ease, transform 420ms cubic-bezier(0.22, 1, 0.36, 1);
}
.dms-feed-2 {
  stroke-dasharray: 100;
  stroke-dashoffset: 100;
  opacity: 0;
  transition: stroke-dashoffset 320ms cubic-bezier(0.22, 1, 0.36, 1) 120ms, opacity 160ms ease 120ms;
}
.dms-arrow-2 {
  stroke-dasharray: 100;
  stroke-dashoffset: 100;
  opacity: 0;
  transition: stroke-dashoffset 360ms cubic-bezier(0.22, 1, 0.36, 1) 100ms, opacity 160ms ease 100ms;
}
.dms-lbl-2 {
  opacity: 0;
  transition: opacity 320ms ease 160ms;
}
.dms-branch-ok {
  stroke-dasharray: 100;
  stroke-dashoffset: 100;
  opacity: 0;
  transition: stroke-dashoffset 380ms cubic-bezier(0.22, 1, 0.36, 1) 260ms, opacity 160ms ease 260ms;
}
.dms-branch-ng {
  opacity: 0;
  transform: translateX(-14px);
  transition: opacity 380ms ease 340ms, transform 440ms cubic-bezier(0.22, 1, 0.36, 1) 340ms;
}
.dms-state-3 {
  opacity: 0;
  transform: translate(878px, 168px);
  transition: opacity 420ms ease 360ms, transform 480ms cubic-bezier(0.22, 1, 0.36, 1) 360ms;
}
.dms-state-err {
  opacity: 0;
  transform: translate(878px, 288px);
  transition: opacity 420ms ease 460ms, transform 480ms cubic-bezier(0.22, 1, 0.36, 1) 460ms;
}

/* === STEP 2 ACTIVE === */
.dms-stage:has([data-dms-step="2"][data-bespoke-marp-fragment="active"]) .dms-in-sleep {
  opacity: 1;
  transform: translateY(0);
}
.dms-stage:has([data-dms-step="2"][data-bespoke-marp-fragment="active"]) .dms-feed-1,
.dms-stage:has([data-dms-step="2"][data-bespoke-marp-fragment="active"]) .dms-arrow-1 {
  stroke-dashoffset: 0;
  opacity: 1;
}
.dms-stage:has([data-dms-step="2"][data-bespoke-marp-fragment="active"]) .dms-lbl-1 {
  opacity: 1;
}
.dms-stage:has([data-dms-step="2"][data-bespoke-marp-fragment="active"]) .dms-state-2 {
  opacity: 1;
  transform: translate(476px, 202px);
}

/* === STEP 3 ACTIVE === */
.dms-stage:has([data-dms-step="3"][data-bespoke-marp-fragment="active"]) .dms-in-wake {
  opacity: 1;
  transform: translateY(0);
}
.dms-stage:has([data-dms-step="3"][data-bespoke-marp-fragment="active"]) .dms-feed-2,
.dms-stage:has([data-dms-step="3"][data-bespoke-marp-fragment="active"]) .dms-arrow-2,
.dms-stage:has([data-dms-step="3"][data-bespoke-marp-fragment="active"]) .dms-branch-ok {
  stroke-dashoffset: 0;
  opacity: 1;
}
.dms-stage:has([data-dms-step="3"][data-bespoke-marp-fragment="active"]) .dms-lbl-2 {
  opacity: 1;
}
.dms-stage:has([data-dms-step="3"][data-bespoke-marp-fragment="active"]) .dms-branch-ng {
  opacity: 1;
  transform: translateX(0);
}
.dms-stage:has([data-dms-step="3"][data-bespoke-marp-fragment="active"]) .dms-state-3 {
  opacity: 1;
  transform: translate(896px, 168px);
}
.dms-stage:has([data-dms-step="3"][data-bespoke-marp-fragment="active"]) .dms-state-err {
  opacity: 1;
  transform: translate(896px, 288px);
}

/* Overview & Print: show complete final state */
body[data-bespoke-view="overview"] .dms-in-sleep,
body[data-bespoke-view="overview"] .dms-in-wake,
body[data-bespoke-view="overview"] .dms-lbl-1,
body[data-bespoke-view="overview"] .dms-lbl-2,
body[data-bespoke-view="overview"] .dms-branch-ng {
  opacity: 1;
  transform: none;
  transition: none;
}
body[data-bespoke-view="overview"] .dms-feed-1,
body[data-bespoke-view="overview"] .dms-arrow-1,
body[data-bespoke-view="overview"] .dms-feed-2,
body[data-bespoke-view="overview"] .dms-arrow-2,
body[data-bespoke-view="overview"] .dms-branch-ok {
  stroke-dashoffset: 0;
  opacity: 1;
  transition: none;
}
body[data-bespoke-view="overview"] .dms-state-2 { opacity: 1; transform: translate(476px, 202px); transition: none; }
body[data-bespoke-view="overview"] .dms-state-3 { opacity: 1; transform: translate(896px, 168px); transition: none; }
body[data-bespoke-view="overview"] .dms-state-err { opacity: 1; transform: translate(896px, 288px); transition: none; }

@media print {
  .dms-in-sleep, .dms-in-wake, .dms-lbl-1, .dms-lbl-2, .dms-branch-ng {
    opacity: 1 !important;
    transform: none !important;
  }
  .dms-feed-1, .dms-arrow-1, .dms-feed-2, .dms-arrow-2, .dms-branch-ok {
    stroke-dashoffset: 0 !important;
    opacity: 1 !important;
  }
  .dms-state-2 { opacity: 1 !important; transform: translate(476px, 202px) !important; }
  .dms-state-3 { opacity: 1 !important; transform: translate(896px, 168px) !important; }
  .dms-state-err { opacity: 1 !important; transform: translate(896px, 288px) !important; }
}

@media (prefers-reduced-motion: reduce) {
  .dms-in-sleep, .dms-feed-1, .dms-arrow-1, .dms-lbl-1, .dms-state-2,
  .dms-in-wake, .dms-feed-2, .dms-arrow-2, .dms-lbl-2,
  .dms-branch-ok, .dms-branch-ng, .dms-state-3, .dms-state-err {
    transition: none !important;
  }
}
`;
}
