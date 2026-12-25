// Storybook flat-vector artwork for Christmas, styled to harmonize with the
// rounded geometric charm of Snow season.

export const treeSvg = `
<svg viewBox="0 0 112 126" fill="none" aria-hidden="true">
  <!-- Soft snow base mound -->
  <path class="xmas-snow-mound" d="M4 126c0-8 18-13 52-13s52 5 52 13z"/>

  <!-- Trunk -->
  <rect x="41" y="96" width="14" height="23" rx="4" fill="#8b5a2b"/>
  <path d="M49 96h2a4 4 0 0 1 4 4v15a4 4 0 0 1-4 4h-2V96z" fill="#6d431e"/>

  <!-- Bottom pine tier -->
  <path d="M48 53c-7 13-22 30-35 45-3 3.5-1 8 4 8h62c5 0 7-4.5 4-8C70 83 55 66 48 53z" fill="#139450"/>
  <path class="xmas-snow-tip" d="M13 98c4.5-5 8-9.5 11.5-13.5 1 4 4.5 6 7 4.5 3.5 4-2 10-7.5 12-5 1.5-9.5 1-11-3zM83 98c-4.5-5-8-9.5-11.5-13.5-1 4-4.5 6-7 4.5-3.5 4 2 10 7.5 12 5 1.5 9.5 1 11-3z"/>

  <!-- Middle pine tier -->
  <path d="M48 33c-6 11-18 26-29 39-2.8 3.2-.8 7.5 3.8 7.5h50.4c4.6 0 6.6-4.3 3.8-7.5C66 59 54 44 48 33z" fill="#17a359"/>
  <path class="xmas-snow-tip" d="M19 72c4-4.6 7-8.2 9.8-11.2 1 3.4 4 5 6.4 3.5 2.5 3.5-2 8.2-6.8 9.8-4 1.3-8 1-9.4-2.1zM77 72c-4-4.6-7-8.2-9.8-11.2-1 3.4-4 5-6.4 3.5-2.5 3.5 2 8.2 6.8 9.8 4 1.3 8 1 9.4-2.1z"/>

  <!-- Top pine tier -->
  <path d="M48 16c-4.5 9-14 21-22 32-2.4 3.1-.5 7 3.6 7h36.8c4.1 0 6-3.9 3.6-7-8-11-17.5-23-22-32z" fill="#1db465"/>
  <path class="xmas-snow-tip" d="M31 44c5-7 10.5-14 14.5-21.5 1 4.2 4 6.5 7 5 1.5 3-1 6-4.5 7.5-4.5 2-9 4-13 6.5-1.5 1-3 2-4 2.5z" opacity="0.5"/>

  <!-- Swooping warm-gold garlands -->
  <path d="M35 45q13 8 26-1" stroke="#facc15" stroke-width="2.2" stroke-linecap="round"/>
  <path d="M27 68q21 11 42-2" stroke="#facc15" stroke-width="2.2" stroke-linecap="round"/>
  <path d="M19 92q29 12 58-2" stroke="#facc15" stroke-width="2.2" stroke-linecap="round"/>

  <!-- Twinkling baubles -->
  <g class="xmas-orb o1">
    <circle cx="41" cy="40" r="3.4" fill="#e9363d"/>
    <circle cx="39.8" cy="38.8" r="1" fill="#fff" opacity="0.75"/>
  </g>
  <g class="xmas-orb o2">
    <circle cx="56" cy="48" r="3.2" fill="#fde047"/>
    <circle cx="54.8" cy="46.9" r="0.95" fill="#fff" opacity="0.8"/>
  </g>
  <g class="xmas-orb o3">
    <circle cx="36" cy="64" r="3.6" fill="#38bdf8"/>
    <circle cx="34.8" cy="62.8" r="1.05" fill="#fff" opacity="0.75"/>
  </g>
  <g class="xmas-orb o1">
    <circle cx="52" cy="60" r="3.4" fill="#ff4f87"/>
    <circle cx="50.8" cy="58.8" r="1" fill="#fff" opacity="0.75"/>
  </g>
  <g class="xmas-orb o2">
    <circle cx="64" cy="70" r="3.2" fill="#e9363d"/>
    <circle cx="62.8" cy="68.8" r="0.95" fill="#fff" opacity="0.75"/>
  </g>
  <g class="xmas-orb o3">
    <circle cx="29" cy="87" r="3.6" fill="#fde047"/>
    <circle cx="27.8" cy="85.8" r="1.05" fill="#fff" opacity="0.8"/>
  </g>
  <g class="xmas-orb o1">
    <circle cx="47" cy="84" r="3.8" fill="#38bdf8"/>
    <circle cx="45.7" cy="82.7" r="1.1" fill="#fff" opacity="0.75"/>
  </g>
  <g class="xmas-orb o2">
    <circle cx="67" cy="91" r="3.5" fill="#ff4f87"/>
    <circle cx="65.8" cy="89.8" r="1" fill="#fff" opacity="0.75"/>
  </g>

  <!-- Star topper -->
  <circle class="xmas-star-glow" cx="48" cy="14" r="11" fill="#facc15" opacity="0.28"/>
  <path class="xmas-star" d="M48 4.5l2.6 5.4 6 .8-4.4 4.2 1.1 5.9L48 18l-5.3 2.8 1.1-5.9-4.4-4.2 6-.8z" fill="#fde047" stroke="#eab308" stroke-width="1" stroke-linejoin="round"/>

  <!-- Present 1: left amber box with crimson bow -->
  <g>
    <rect x="13" y="99" width="22" height="19" rx="2.5" fill="#f59e0b"/>
    <rect x="21.5" y="99" width="5" height="19" fill="#e9363d"/>
    <rect x="11" y="94.5" width="26" height="5.5" rx="2" fill="#fbbf24"/>
    <rect x="21.5" y="94.5" width="5" height="5.5" fill="#e9363d"/>
    <path d="M24 94.5c-2.5-4.5-7.5-3.5-6.5 0M24 94.5c2.5-4.5 7.5-3.5 6.5 0" stroke="#e9363d" stroke-width="2.2" stroke-linecap="round"/>
  </g>

  <!-- Present 2: right crimson box with gold bow -->
  <g>
    <rect x="55" y="96" width="26" height="23" rx="2.5" fill="#e9363d"/>
    <rect x="65" y="96" width="6" height="23" fill="#facc15"/>
    <rect x="53" y="91" width="30" height="6" rx="2" fill="#f0474e"/>
    <rect x="65" y="91" width="6" height="6" fill="#facc15"/>
    <path d="M68 91c-3-5-8.5-4-7.5 0M68 91c3-5 8.5-4 7.5 0" stroke="#facc15" stroke-width="2.4" stroke-linecap="round"/>
  </g>

  <!-- Present 3: far-right cobalt box with pink bow -->
  <g>
    <rect x="76" y="103" width="21" height="16" rx="2.5" fill="#2f74fa"/>
    <rect x="84" y="103" width="5" height="16" fill="#ff4f87"/>
    <rect x="74" y="98.5" width="25" height="5.5" rx="2" fill="#4785ff"/>
    <rect x="84" y="98.5" width="5" height="5.5" fill="#ff4f87"/>
    <path d="M86.5 98.5c-2.5-4-7-3-6 0M86.5 98.5c2.5-4 7-3 6 0" stroke="#ff4f87" stroke-width="2.2" stroke-linecap="round"/>
  </g>
</svg>`;

export const paradeSvg = `
<svg viewBox="-26 0 212 66" fill="none" aria-hidden="true">
  <!-- Trailing frost & gold dust puffs -->
  <circle class="xmas-puff p1" cx="-17" cy="56" r="3.2" fill="#cbdcf8"/>
  <circle class="xmas-puff p2" cx="-7" cy="51" r="2.2" fill="#fde047"/>
  <circle class="xmas-puff p3" cx="0" cy="58" r="2.6" fill="#cbdcf8"/>

  <!-- Sleigh runner rail & struts -->
  <path d="M23 50v11M56 50v11" stroke="#ca8a04" stroke-width="2.6" stroke-linecap="round"/>
  <path d="M5 61h62c11 0 15-6 14-12-1-4-6-5-7.5-1.5" stroke="#eab308" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>

  <!-- Present stack riding inside the sleigh -->
  <g class="xmas-cargo">
    <g transform="rotate(-11 26 36)">
      <rect x="17" y="25" width="18" height="20" rx="2.5" fill="#17a359"/>
      <rect x="24" y="25" width="4" height="20" fill="#facc15"/>
      <rect x="15.5" y="22.5" width="21" height="4.5" rx="1.8" fill="#1db465"/>
      <rect x="24" y="22.5" width="4" height="4.5" fill="#facc15"/>
      <path d="M26 22.5c-2.2-3.8-6-3-5 0M26 22.5c2.2-3.8 6-3 5 0" stroke="#facc15" stroke-width="2" stroke-linecap="round"/>
    </g>
    <g transform="rotate(6 44 33)">
      <rect x="34" y="21" width="19" height="24" rx="2.5" fill="#2f74fa"/>
      <rect x="41.5" y="21" width="4.5" height="24" fill="#ff4f87"/>
      <rect x="32.5" y="18.5" width="22" height="4.8" rx="1.8" fill="#4785ff"/>
      <rect x="41.5" y="18.5" width="4.5" height="4.8" fill="#ff4f87"/>
      <path d="M43.8 18.5c-2.2-4-6.2-3.2-5.2 0M43.8 18.5c2.2-4 6.2-3.2 5.2 0" stroke="#ff4f87" stroke-width="2" stroke-linecap="round"/>
    </g>
    <g transform="rotate(14 58 38)">
      <rect x="50" y="30" width="17" height="17" rx="2.5" fill="#f59e0b"/>
      <rect x="56.5" y="30" width="4" height="17" fill="#e9363d"/>
      <rect x="48.5" y="27.5" width="20" height="4.5" rx="1.8" fill="#fbbf24"/>
      <rect x="56.5" y="27.5" width="4" height="4.5" fill="#e9363d"/>
      <path d="M58.5 27.5c-2-3.5-5.5-2.8-4.5 0M58.5 27.5c2-3.5 5.5-2.8 4.5 0" stroke="#e9363d" stroke-width="2" stroke-linecap="round"/>
    </g>
  </g>

  <!-- Sculpted crimson sleigh body -->
  <path d="M8 29c-2 0-3.5 2-2.5 4.2L11 45c2.2 5 6.8 8 12.5 8h40.5c6 0 11-4 12.5-10l1-4.5c.4-1.8-1-3.5-2.8-3.5-1.5 0-2.6 1-3 2.5-.8 2.8-3.5 4.5-6.5 4.5H27c-4.5 0-8-2.5-10-6.5l-2.6-4.5C13 29.6 10.6 29 8 29z" fill="#d93238"/>
  <path d="M12.5 47.5c2.2 3.4 6.2 5.5 11 5.5h40.5c5.2 0 9.6-3 11.6-7.6-3 2.8-7 4.2-11.6 4.2H24c-4.6 0-8.4-.9-11.5-2.1z" fill="#b92329"/>
  <path d="M7.5 30c3 0 5.5 1.2 7 3.8l2 3.7c2 3.6 5.5 5.5 10.5 5.5h39c3.5 0 6.5-2 7.5-5.5" stroke="#facc15" stroke-width="2.1" stroke-linecap="round"/>

  <!-- Curved golden harness reins -->
  <path class="xmas-reins" d="M75 40c22 7 48 6 73-7" stroke-width="1.8" stroke-linecap="round"/>
  <path class="xmas-reins" d="M74 44c22 6 47 5 75-9" stroke-width="1.4" stroke-linecap="round" opacity="0.72"/>

  <!-- Trotting Rudolph reindeer -->
  <g class="xmas-deer">
    <!-- Far legs (darker brown, opposite swing phase) -->
    <g class="xmas-leg xmas-leg-a">
      <path d="M119 42l-4 17" stroke="#94582a" stroke-width="4.8" stroke-linecap="round"/>
      <path d="M115 59.5h3.5" stroke="#3b2514" stroke-width="4.2" stroke-linecap="round"/>
    </g>
    <g class="xmas-leg xmas-leg-b">
      <path d="M148 42l4 17" stroke="#94582a" stroke-width="4.8" stroke-linecap="round"/>
      <path d="M151 59.5h3.5" stroke="#3b2514" stroke-width="4.2" stroke-linecap="round"/>
    </g>

    <!-- Fluffy tail puff -->
    <circle cx="108.5" cy="34" r="4.2" fill="#f5e2c8"/>

    <!-- Torso -->
    <rect x="111" y="29" width="44" height="19" rx="9.5" fill="#b8733b"/>
    <path d="M118 44c8 4.2 21 4.2 29 0-6 2.5-23 2.5-29 0z" fill="#f5e2c8" opacity="0.9"/>
    <ellipse cx="133" cy="45" rx="13" ry="3.2" fill="#f5e2c8"/>

    <!-- Near legs -->
    <g class="xmas-leg xmas-leg-b">
      <path d="M122 43l3 16" stroke="#b8733b" stroke-width="5.2" stroke-linecap="round"/>
      <path d="M124 59.5h3.8" stroke="#3b2514" stroke-width="4.4" stroke-linecap="round"/>
    </g>
    <g class="xmas-leg xmas-leg-a">
      <path d="M146 43l-3 16" stroke="#b8733b" stroke-width="5.2" stroke-linecap="round"/>
      <path d="M142 59.5h3.8" stroke="#3b2514" stroke-width="4.4" stroke-linecap="round"/>
    </g>

    <!-- Neck -->
    <path d="M144 33l5-15h11l-3 21z" fill="#b8733b"/>

    <!-- Fluttering scarf & scarlet collar -->
    <path class="xmas-scarf" d="M147 32c-5 1-9.5 3.5-13 2 2.5 3.8 7 5.5 12.5 3.8z" fill="#e9363d"/>
    <path d="M145.5 31c4.5 3 9 3.5 12.5 1.5" stroke="#e9363d" stroke-width="4.5" stroke-linecap="round"/>
    <circle cx="155" cy="34.5" r="3" fill="#facc15" stroke="#ca8a04" stroke-width="0.9"/>

    <!-- Antlers (adaptive stroke for light & dark modes) -->
    <path class="xmas-antler" d="M150 13c-1-4.5-4.5-7.5-7.5-8.5M147 8.5l2.5-3.5M155 12.5c1.5-5 5-8 8.5-9M159 8l-2-4" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>

    <!-- Ear -->
    <ellipse cx="147" cy="14.5" rx="4.4" ry="2.6" transform="rotate(-28 147 14.5)" fill="#b8733b"/>
    <ellipse cx="147.2" cy="14.8" rx="2.4" ry="1.3" transform="rotate(-28 147.2 14.8)" fill="#f5e2c8"/>

    <!-- Head & cream muzzle -->
    <path d="M148 16.5c0-4.2 3.8-7 8.8-7 5.8 0 11 2.8 14.2 6.8 2 2.6 1 6.8-2.6 8.2-4 1.6-9.5 1.8-13.6.5-4.2-1.3-6.8-4.2-6.8-8.5z" fill="#b8733b"/>
    <ellipse cx="166.5" cy="21" rx="6.2" ry="4.6" fill="#f5e2c8"/>

    <!-- Blinking eye -->
    <g class="xmas-eye">
      <circle cx="157.5" cy="16.5" r="2.2" fill="#1d2433"/>
      <circle cx="158.2" cy="15.8" r="0.7" fill="#fff"/>
    </g>

    <!-- Glowing Rudolph ruby nose -->
    <circle class="xmas-nose-glow" cx="172.5" cy="19.5" r="7.5" fill="#e9363d" opacity="0.32"/>
    <circle cx="172.5" cy="19.5" r="3.4" fill="#e9363d"/>
    <circle cx="171.6" cy="18.4" r="1" fill="#fff" opacity="0.7"/>
  </g>
</svg>`;
