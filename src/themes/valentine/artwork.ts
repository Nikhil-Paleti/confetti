// Storybook flat-vector artwork for Valentine's Day (Option 2): a woven wicker
// basket overflowing with roses and wax-sealed love letters in the bottom-left
// corner, while a cute cream bunny rides a vintage rose-basket bicycle along
// the floor leaving trailing blush hearts.

export const basketSvg = `
<svg viewBox="0 0 116 96" fill="none" aria-hidden="true">
  <!-- Grounded soft shadow -->
  <ellipse class="val-shadow" cx="56" cy="92" rx="49" ry="3.8"/>

  <!-- Arching braided wicker handle -->
  <path d="M23 50C23 23 36 10 56 10s33 13 33 40" stroke="#a66c3e" stroke-width="5.2" stroke-linecap="round"/>
  <path d="M23 50C23 23 36 10 56 10s33 13 33 40" stroke="#d49b66" stroke-width="2.4" stroke-dasharray="5 5" stroke-linecap="round"/>

  <!-- Lush green rose leaves framing the bouquet -->
  <path d="M25 50c-9-6-13-14-10-20 8 1 15 8 16 18z" fill="#15803d"/>
  <path d="M87 50c9-6 13-14 10-20-8 1-15 8-16 18z" fill="#15803d"/>
  <path d="M36 42c-6-10-4-19 2-23 6 5 8 14 5 23z" fill="#16a34a"/>
  <path d="M76 42c6-10 4-19-2-23-6 5-8 14-5 23z" fill="#16a34a"/>
  <path d="M56 38c-2-10 2-18 8-20 3 6 1 14-4 20z" fill="#22c55e"/>

  <!-- Two wax-sealed love letters tucked into the roses -->
  <g transform="translate(36 33) rotate(-18)">
    <rect x="-12" y="-8" width="24" height="16" rx="2" fill="#fffdf9" stroke="#fda4af" stroke-width="1.2"/>
    <path d="M-11-7L0 1.5L11-7" stroke="#f43f5e" stroke-width="1.1" stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="0" cy="1.2" r="2.2" fill="#e11d48"/>
  </g>
  <g transform="translate(72 34) rotate(16)">
    <rect x="-12" y="-8" width="24" height="16" rx="2" fill="#fffdf9" stroke="#fda4af" stroke-width="1.2"/>
    <path d="M-11-7L0 1.5L11-7" stroke="#f43f5e" stroke-width="1.1" stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="0" cy="1.2" r="2.2" fill="#e11d48"/>
  </g>

  <!-- Sculpted layered crimson & blush roses brimming over the rim -->
  <g transform="translate(30 43)">
    <circle cx="0" cy="0" r="8.5" fill="#e11d48"/>
    <path d="M-4.5-2c2-3.5 7-3.5 9 0-2 3.2-7 3.2-9 0z" fill="#fb7185"/>
    <circle cx="0" cy="-0.5" r="2.6" fill="#fda4af"/>
  </g>
  <g transform="translate(47 36)">
    <circle cx="0" cy="0" r="9.2" fill="#f43f5e"/>
    <path d="M-5-2.2c2.2-3.8 7.8-3.8 10 0-2.2 3.5-7.8 3.5-10 0z" fill="#fda4af"/>
    <circle cx="0" cy="-0.5" r="2.8" fill="#ffe4e6"/>
  </g>
  <g transform="translate(65 37)">
    <circle cx="0" cy="0" r="9" fill="#e11d48"/>
    <path d="M-4.8-2c2.2-3.5 7.4-3.5 9.6 0-2.2 3.2-7.4 3.2-9.6 0z" fill="#fb7185"/>
    <circle cx="0" cy="-0.5" r="2.7" fill="#fda4af"/>
  </g>
  <g transform="translate(81 44)">
    <circle cx="0" cy="0" r="8.2" fill="#fb7185"/>
    <path d="M-4.2-1.8c2-3.2 6.4-3.2 8.4 0-2 3-6.4 3-8.4 0z" fill="#fecdd3"/>
    <circle cx="0" cy="-0.4" r="2.4" fill="#fff1f2"/>
  </g>
  <g transform="translate(56 46)">
    <circle cx="0" cy="0" r="9.6" fill="#be123c"/>
    <path d="M-5.2-2.2c2.4-3.8 8-3.8 10.4 0-2.4 3.4-8 3.4-10.4 0z" fill="#f43f5e"/>
    <circle cx="0" cy="-0.5" r="3" fill="#fda4af"/>
  </g>

  <!-- Woven rounded wicker basket body -->
  <path d="M19 52h74l-7.5 34c-1.2 4.2-5 6.5-9.5 6.5H36c-4.5 0-8.3-2.3-9.5-6.5L19 52z" fill="#d49b66"/>
  <!-- Warm right-side basket shading -->
  <path d="M68 52h25l-7.5 34c-1.2 4.2-5 6.5-9.5 6.5H62c4.5-3 6-14 6-40.5z" fill="#b57a49" opacity="0.62"/>
  <!-- Woven wicker crosshatch bands -->
  <path d="M22 63h68M24.5 74h63M28 84.5h56" stroke="#8f5b31" stroke-width="1.6" opacity="0.52"/>
  <path d="M35 53l3 38M50 53l1 38M65 53l-1 38M79 53l-3 38" stroke="#8f5b31" stroke-width="1.4" opacity="0.45"/>
  <!-- Thick braided basket rim -->
  <rect x="16" y="47.5" width="80" height="8" rx="4" fill="#c58852"/>
  <path d="M21 51.5h70" stroke="#f0c89a" stroke-width="2" stroke-dasharray="6 5" stroke-linecap="round" opacity="0.72"/>

  <!-- Leaning front wax-sealed love letter & fallen rose -->
  <g transform="translate(82 82) rotate(-8)">
    <rect x="-15" y="-10" width="30" height="20" rx="2.5" fill="#fffdf9" stroke="#f43f5e" stroke-width="1.4"/>
    <path d="M-13.5-8.5L0 2L13.5-8.5" stroke="#fda4af" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M0 4.5c-2.2-1.5-3.8-2.9-3.8-4.5a2 2 0 0 1 3.8-.9 2 2 0 0 1 3.8.9c0 1.6-1.6 3-3.8 4.5z" fill="#e11d48"/>
  </g>
  <g transform="translate(22 86)">
    <circle cx="0" cy="0" r="6.2" fill="#e11d48"/>
    <circle cx="0" cy="-0.4" r="2.8" fill="#fb7185"/>
    <circle cx="0" cy="-0.4" r="1.2" fill="#ffe4e6"/>
  </g>
  <ellipse cx="104" cy="90" rx="3.4" ry="1.8" transform="rotate(14 104 90)" fill="#f43f5e"/>
  <ellipse cx="11" cy="90.5" rx="3" ry="1.6" transform="rotate(-18 11 90.5)" fill="#fb7185"/>
</svg>`;

export const bikeBunnySvg = `
<svg viewBox="-26 0 144 96" fill="none" aria-hidden="true">
  <!-- Trailing floating miniature blush & crimson hearts -->
  <g class="val-puff p1">
    <path d="M-14 48c-3-2.1-5.2-4-5.2-6.2a2.8 2.8 0 0 1 5.2-1.3 2.8 2.8 0 0 1 5.2 1.3c0 2.2-2.2 4.1-5.2 6.2z" fill="#f43f5e"/>
  </g>
  <g class="val-puff p2">
    <path d="M-3 38c-2.4-1.7-4.1-3.2-4.1-5a2.2 2.2 0 0 1 4.1-1 2.2 2.2 0 0 1 4.1 1c0 1.8-1.7 3.3-4.1 5z" fill="#fb7185"/>
  </g>
  <g class="val-puff p3">
    <path d="M-10 66c-2-1.4-3.4-2.6-3.4-4a1.8 1.8 0 0 1 3.4-.8 1.8 1.8 0 0 1 3.4.8c0 1.4-1.4 2.6-3.4 4z" fill="#fda4af"/>
  </g>

  <g class="val-bike">
    <!-- Ground contact shadow -->
    <ellipse class="val-shadow" cx="57" cy="91" rx="46" ry="3.2"/>

    <!-- Spinning rear spoked wheel -->
    <g class="val-wheel">
      <circle cx="28" cy="72" r="17.5" stroke="#78350f" stroke-width="3.2"/>
      <circle cx="28" cy="72" r="14.8" stroke="#fef3c7" stroke-width="1.4"/>
      <path d="M28 56v32M12 72h32M16.7 60.7l22.6 22.6M39.3 60.7L16.7 83.3" stroke="#cbd5e1" stroke-width="1.1"/>
      <circle cx="28" cy="72" r="3" fill="#d97706"/>
    </g>

    <!-- Spinning front spoked wheel -->
    <g class="val-wheel">
      <circle cx="86" cy="72" r="17.5" stroke="#78350f" stroke-width="3.2"/>
      <circle cx="86" cy="72" r="14.8" stroke="#fef3c7" stroke-width="1.4"/>
      <path d="M86 56v32M70 72h32M74.7 60.7l22.6 22.6M97.3 60.7L74.7 83.3" stroke="#cbd5e1" stroke-width="1.1"/>
      <circle cx="86" cy="72" r="3" fill="#d97706"/>
    </g>

    <!-- Vintage dusty-rose step-through bicycle frame & fenders -->
    <path d="M12 64a19 19 0 0 1 31-4" stroke="#e11d48" stroke-width="2.4" stroke-linecap="round"/>
    <path d="M70 62a19 19 0 0 1 28-3" stroke="#e11d48" stroke-width="2.4" stroke-linecap="round"/>
    <path d="M28 72h26l22-27M54 72L44 47M28 72l16-25M74 40l12 32" stroke="#f43f5e" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
    <!-- Curved vintage handlebars & brass bell -->
    <path d="M74 40l-3-7c-1.5-2.5-5-3-8.5-2.2" stroke="#cbd5e1" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M63.5 30.8h-4.5" stroke="#9a5a2e" stroke-width="3.4" stroke-linecap="round"/>
    <circle cx="71.5" cy="32" r="2.2" fill="#facc15"/>

    <!-- Rotating pedal crank -->
    <g class="val-pedal">
      <circle cx="54" cy="72" r="5" fill="#e2e8f0" stroke="#94a3b8" stroke-width="1.2"/>
      <path d="M54 72l6 7.5M56.5 79.5h7" stroke="#64748b" stroke-width="2.2" stroke-linecap="round"/>
    </g>

    <!-- Front woven bicycle basket brimming with roses -->
    <g>
      <!-- Leaves & miniature crimson/blush roses -->
      <path d="M84 39c-4-4-5-9-2-12 4 1 7 5 6 11zM103 39c4-4 5-9 2-12-4 1-7 5-6 11z" fill="#16a34a"/>
      <circle cx="87" cy="36" r="5" fill="#e11d48"/>
      <circle cx="87" cy="35.6" r="2" fill="#fda4af"/>
      <circle cx="95" cy="33.5" r="5.5" fill="#f43f5e"/>
      <circle cx="95" cy="33" r="2.2" fill="#ffe4e6"/>
      <circle cx="102" cy="37" r="4.8" fill="#fb7185"/>
      <circle cx="102" cy="36.6" r="1.8" fill="#fff1f2"/>
      <!-- Tiny woven basket -->
      <path d="M81 39h26l-3 15a2.5 2.5 0 0 1-2.5 2H86.5a2.5 2.5 0 0 1-2.5-2L81 39z" fill="#d49b66"/>
      <path d="M82.5 45h23M83.5 50.5h21" stroke="#8f5b31" stroke-width="1.3" opacity="0.55"/>
      <rect x="79.5" y="37" width="29" height="4" rx="2" fill="#b57a49"/>
    </g>

    <!-- Cute cream storybook bunny riding the bicycle -->
    <g class="val-rider">
      <!-- Leather saddle -->
      <ellipse cx="44" cy="48.5" rx="8.5" ry="3.2" fill="#9a5a2e"/>

      <!-- Fluffy cottontail puff -->
      <circle class="val-bunny-fur" cx="31.5" cy="46.5" r="5.2"/>

      <!-- Seated cream body & little pedaling leg -->
      <path class="val-bunny-fur" d="M44 31c9.5 0 14.5 7.5 14 17.5-.4 6-4.5 9.5-11 9.5h-5.5c-5.5 0-8.5-3.5-8.5-9.5C33 38.5 36.5 31 44 31z"/>
      <path class="val-bunny-fur" d="M47 52l7 11c1.8 2.8 0 6-3 5.5-2.5-.4-4.5-2.2-6-4.8L41 55z"/>

      <!-- Rose ribbon collar & bow -->
      <path d="M41 35c5 2.4 11 2.2 15-.4" stroke="#f43f5e" stroke-width="2.6" stroke-linecap="round"/>
      <path d="M43 36.5l-4.5-2.5.8 5zM43 36.5l4.2-1.8-1 4.8z" fill="#e11d48"/>

      <!-- Outstretched paw gripping the handlebar -->
      <path class="val-bunny-fur" d="M51 39l11-5.5c2.2-1.1 4.5.4 4.2 2.8-.2 1.8-1.6 3-3.5 3.6L52 44.5z"/>

      <!-- Upright bobbing bunny ears -->
      <g class="val-ears">
        <g transform="rotate(-14 45 14)">
          <rect class="val-bunny-fur" x="40" y="-1" width="9.5" height="22" rx="4.75"/>
          <rect x="42.5" y="3.5" width="4.5" height="14" rx="2.25" fill="#fda4af"/>
        </g>
        <g transform="rotate(6 54 14)">
          <rect class="val-bunny-fur" x="50" y="0" width="9.5" height="22" rx="4.75"/>
          <rect x="52.5" y="4.5" width="4.5" height="14" rx="2.25" fill="#fda4af"/>
        </g>
      </g>

      <!-- Plump round head facing right -->
      <ellipse class="val-bunny-fur" cx="51" cy="24.5" rx="13.8" ry="11.8"/>

      <!-- Rosy blush cheek -->
      <ellipse class="val-cheek" cx="56" cy="28.2" rx="3.5" ry="2.1" fill="#fb7185"/>

      <!-- Blinking ink eye -->
      <g class="val-eye">
        <circle cx="57.2" cy="23.2" r="2.2" fill="#1d2433"/>
        <circle cx="57.9" cy="22.4" r="0.75" fill="#ffffff"/>
      </g>

      <!-- Tiny pink nose & joyful smile -->
      <ellipse cx="64.2" cy="25.8" rx="2" ry="1.5" fill="#f43f5e"/>
      <path d="M62.5 28.5c-1.2 1.4-3.2 1.4-4.4.2" stroke="#6b4752" stroke-width="1.3" stroke-linecap="round"/>
    </g>
  </g>
</svg>`;

export const heartSvg = `
<svg viewBox="0 0 14 13" fill="none" aria-hidden="true">
  <path d="M7 12.2C3.3 9.7 1 7.5 1 4.8A3.3 3.3 0 0 1 7 3a3.3 3.3 0 0 1 6 1.8c0 2.7-2.3 4.9-6 7.4z" fill="currentColor"/>
</svg>`;
