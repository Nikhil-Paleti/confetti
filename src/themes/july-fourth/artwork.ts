// Storybook flat-vector artwork for Fourth of July: a happy golden retriever
// wearing a stars-and-stripes bandana holding a sizzling sparkler beside a red
// picnic cooler and watermelon slice on a gingham blanket.

export const retrieverPicnicSvg = `
<svg viewBox="0 0 184 108" fill="none" aria-hidden="true">
  <!-- Soft grounded shadow & summer grass tufts -->
  <ellipse class="jf-shadow" cx="92" cy="103" rx="84" ry="4.5"/>
  <path class="jf-tuft" d="M12 100c-1-3.5-3-5.5-5-6.5m5 6.5c.8-4 2-6.5 3.6-7.5M88 101c-1-3-2.5-5-4-6m4 6c1-3.5 2-5.5 3.5-6.5M172 101c-1-3-2.5-5-4.5-6m4.5 6c.8-3.5 2-5.5 3.5-6.5" stroke-width="1.8" stroke-linecap="round"/>

  <!-- Tiny red-and-white gingham picnic blanket -->
  <g>
    <path d="M84 96.5l18-9.5h58l14 9.5-10 5.5H92z" fill="#fef3c7"/>
    <path d="M96 90h66M90 95.5h76M105 87l-6 15M122 87l-3 15M139 87l1 15M156 87l5 15" stroke="#ef4444" stroke-width="2.2" opacity="0.28"/>
    <path d="M84 96.5l18-9.5h58l14 9.5-10 5.5H92z" stroke="#fca5a5" stroke-width="1" opacity="0.6"/>
  </g>

  <!-- Classic crimson picnic cooler with cream lid & arching handle -->
  <g>
    <path d="M104 66c0-8 6-12 14-12s14 4 14 12" stroke="#cbd5e1" stroke-width="2.6" stroke-linecap="round"/>
    <rect x="97" y="69" width="42" height="27" rx="4.5" fill="#dc2626"/>
    <path d="M131 69h3.5a4.5 4.5 0 0 1 4.5 4.5v18a4.5 4.5 0 0 1-4.5 4.5H131V69z" fill="#b91c1c" opacity="0.7"/>
    <rect x="95" y="64" width="46" height="8" rx="3" fill="#fffbeb"/>
    <path d="M95 69h46v1.5a1.5 1.5 0 0 1-1.5 1.5h-43a1.5 1.5 0 0 1-1.5-1.5V69z" fill="#e7e5e4"/>
    <rect x="115" y="71" width="6" height="4.8" rx="1.2" fill="#94a3b8"/>
    <path d="M101 76v15" stroke="#fca5a5" stroke-width="1.6" stroke-linecap="round" opacity="0.5"/>
  </g>

  <!-- Juicy watermelon wedge resting on the blanket -->
  <g transform="translate(150 88) rotate(-14)">
    <path d="M-19-2A19 19 0 0 0 19-2z" fill="#15803d"/>
    <path d="M-16.5-2A16.5 16.5 0 0 0 16.5-2z" fill="#bef264"/>
    <path d="M-14.5-2A14.5 14.5 0 0 0 14.5-2z" fill="#f43f5e"/>
    <path d="M-14.5-2A14.5 14.5 0 0 0 0 12.5V-2z" fill="#fb7185" opacity="0.35"/>
    <ellipse cx="-7" cy="2.5" rx="1.1" ry="1.8" transform="rotate(-18 -7 2.5)" fill="#292524"/>
    <ellipse cx="0" cy="4.2" rx="1.1" ry="1.8" fill="#292524"/>
    <ellipse cx="7" cy="2.5" rx="1.1" ry="1.8" transform="rotate(18 7 2.5)" fill="#292524"/>
    <ellipse cx="-3.5" cy="7.2" rx="1" ry="1.6" transform="rotate(-10 -3.5 7.2)" fill="#292524"/>
    <ellipse cx="3.8" cy="7.2" rx="1" ry="1.6" transform="rotate(10 3.8 7.2)" fill="#292524"/>
  </g>

  <!-- Happy seated Golden Retriever holding a sizzling sparkler -->
  <g class="jf-dog">
    <!-- Wagging fluffy golden tail -->
    <g class="jf-tail">
      <path d="M27 84c-9-1-15-8-14-18 5 4 9 7 15 8z" fill="#d9923b"/>
      <path d="M25 81c-7-2-11-7-11-14 3.5 3.5 7 5.5 12 6.5z" fill="#f2bd66"/>
    </g>

    <!-- Back haunch & tucked hind paw -->
    <path d="M44 55c14 0 23 11 23 29 0 9-4 15-11 15H33c-7 0-12-5.5-12-14.5C21 67 30 55 44 55z" fill="#e8ab52"/>
    <path d="M21 84.5C21 75 26 68 33 65c-2 8-1 19 5 29h-5c-7 0-12-4-12-9.5z" fill="#d38c34" opacity="0.6"/>
    <ellipse cx="29" cy="96" rx="8" ry="4.4" fill="#f5cc84"/>

    <!-- Warm butter-cream chest ruff -->
    <path d="M45 60c7 0 13 6 14 15.5.8 7.5-3 15.5-9.5 15.5-6 0-11-5-11-13.5C38.5 68 41 60 45 60z" fill="#fef0c7"/>

    <!-- Resting left front leg & paw -->
    <path d="M42 74h10l1 22H42z" fill="#e8ab52"/>
    <ellipse cx="48.5" cy="96.5" rx="7.5" ry="4.2" fill="#f5cc84"/>
    <path d="M46.5 97.5v-1.6m3.6 1.6v-1.6" stroke="#c98028" stroke-width="1" stroke-linecap="round"/>

    <!-- Raised right front paw holding the sizzling sparkler -->
    <g class="jf-paw">
      <!-- Slender sparkler wire & glowing star core -->
      <line x1="78" y1="73" x2="94" y2="41" stroke="#cbd5e1" stroke-width="1.9" stroke-linecap="round"/>
      <line x1="87" y1="55" x2="94" y2="41" stroke="#78716c" stroke-width="2.9" stroke-linecap="round"/>
      <g class="jf-sparkler-core">
        <circle cx="94" cy="41" r="9.5" fill="#fde047" opacity="0.28"/>
        <path d="M94 33l1.6 5.4 5.4 1.6-5.4 1.6L94 47l-1.6-5.4L87 40l5.4-1.6z" fill="#fef08a"/>
        <circle cx="94" cy="41" r="2.6" fill="#fffdf5"/>
      </g>
      <path d="M58 72l17-4.5c3.5-1 6.5 1.5 6.5 4.8 0 2.8-2 5-5.2 5.6L58 81z" fill="#e8ab52"/>
      <ellipse cx="77" cy="72.5" rx="5.8" ry="4.5" fill="#f5cc84"/>
    </g>

    <!-- Stars-and-stripes patriotic bandana -->
    <g>
      <path d="M34 55c8 5 22 5 29-1l-4 17-12 9-12-9z" fill="#dc2626"/>
      <!-- White stripes on right half -->
      <path d="M50 58.2v20.6M55 57.2v16.4" stroke="#ffffff" stroke-width="2.2"/>
      <!-- Navy star field on left half -->
      <path d="M34 55c4.5 2.8 10 3.8 14 3.4V79l-12-8.2z" fill="#1e3a8a"/>
      <!-- Crisp tiny stars -->
      <circle cx="38.5" cy="61.5" r="1.2" fill="#ffffff"/>
      <circle cx="44" cy="62.5" r="1.2" fill="#ffffff"/>
      <circle cx="41" cy="67" r="1.2" fill="#ffffff"/>
      <circle cx="45" cy="71.5" r="1.15" fill="#ffffff"/>
      <path d="M33.5 54.5c8 5 22 5 30-1" stroke="#b91c1c" stroke-width="2.2" stroke-linecap="round"/>
    </g>

    <!-- Joyful Golden Retriever head -->
    <ellipse cx="48" cy="39" rx="19" ry="16.5" fill="#eab057"/>
    <!-- Rounded warm muzzle facing gently right -->
    <ellipse cx="62" cy="43.5" rx="10.5" ry="7.8" fill="#f5cc84"/>

    <!-- Velvety floppy ear -->
    <path d="M34 31c-6.5 1-10.5 7.5-9.5 15.5.8 6 5.2 9 9 7.8 3.6-1.2 4.6-6.2 4.4-12.5-.2-5.8-1-10.8-3.9-10.8z" fill="#c98028"/>
    <path d="M32 34c-3.5 1.5-5.5 6-5 12" stroke="#eab057" stroke-width="1.6" stroke-linecap="round" opacity="0.45"/>

    <!-- Rosy happy cheek -->
    <ellipse cx="52.5" cy="44" rx="4" ry="2.4" fill="#fb7185" opacity="0.48"/>

    <!-- Blinking ink eyes -->
    <g class="jf-eye">
      <circle cx="47.5" cy="36.5" r="2.5" fill="#1d2433"/>
      <circle cx="48.3" cy="35.6" r="0.85" fill="#ffffff"/>
      <circle cx="59.5" cy="36.5" r="2.5" fill="#1d2433"/>
      <circle cx="60.3" cy="35.6" r="0.85" fill="#ffffff"/>
    </g>

    <!-- Espresso nose, big smile & happy pink tongue -->
    <ellipse cx="69" cy="40.5" rx="3.8" ry="2.7" fill="#292524"/>
    <ellipse cx="68" cy="39.8" rx="1.2" ry="0.7" fill="#ffffff" opacity="0.45"/>
    <path d="M61 46.5c2.2 4.8 6.8 4.8 8.2 0z" fill="#fb7185"/>
    <path d="M65.2 46.5v3.2" stroke="#e11d48" stroke-width="0.9" stroke-linecap="round"/>
    <path d="M58.5 45.2c2.2 2.4 7.5 2.4 10.5-.4" stroke="#3b2514" stroke-width="1.6" stroke-linecap="round"/>
  </g>
</svg>`;
