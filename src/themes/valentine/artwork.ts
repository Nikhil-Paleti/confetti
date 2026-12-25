// Storybook flat-vector artwork for Valentine's Day: a shy honey bear holding
// a rose and a cream lop-ear bunny passing a wax-sealed love letter back and
// forth along the bottom edge.

export const bearSvg = `
<svg viewBox="0 0 76 78" fill="none" aria-hidden="true">
  <ellipse class="val-shadow" cx="37" cy="75" rx="26" ry="3.5"/>

  <!-- Back tail puff -->
  <circle cx="14" cy="64" r="5" fill="#9e5f30"/>

  <!-- Ears -->
  <circle cx="20" cy="18" r="8.5" fill="#b6723e"/>
  <circle cx="20" cy="18" r="4.6" fill="#f3d7ba"/>
  <circle cx="52" cy="18" r="8.5" fill="#b6723e"/>
  <circle cx="52" cy="18" r="4.6" fill="#f3d7ba"/>

  <!-- Seated body & warm cream belly -->
  <path d="M36 42c15 0 23 11 23 26 0 4.5-3.2 7-8.5 7h-29C16.2 75 13 72.5 13 68c0-15 8-26 23-26z" fill="#b6723e"/>
  <ellipse cx="38" cy="60" rx="12" ry="11.5" fill="#f3d7ba"/>

  <!-- Back feet peeking at bottom -->
  <ellipse cx="22" cy="71.5" rx="7.5" ry="4.5" fill="#9e5f30"/>
  <ellipse cx="22" cy="71.5" rx="4.2" ry="2.2" fill="#f3d7ba"/>
  <ellipse cx="48" cy="71.5" rx="7.5" ry="4.5" fill="#9e5f30"/>
  <ellipse cx="48" cy="71.5" rx="4.2" ry="2.2" fill="#f3d7ba"/>

  <!-- Head -->
  <rect x="14" y="13" width="44" height="34" rx="17" fill="#b6723e"/>

  <!-- Cream snout -->
  <ellipse cx="39.5" cy="34" rx="10.5" ry="7.8" fill="#f3d7ba"/>

  <!-- Rosy cheeks -->
  <ellipse class="val-cheek" cx="25.5" cy="33" rx="4.6" ry="2.8" fill="#fb7185"/>
  <ellipse class="val-cheek" cx="51" cy="33" rx="4.2" ry="2.6" fill="#fb7185"/>

  <!-- Blinking eyes looking gently right -->
  <g class="val-eye">
    <circle cx="30" cy="27" r="2.7" fill="#1d2433"/>
    <circle cx="30.9" cy="26.1" r="0.85" fill="#fff"/>
    <circle cx="46" cy="27" r="2.7" fill="#1d2433"/>
    <circle cx="46.9" cy="26.1" r="0.85" fill="#fff"/>
  </g>

  <!-- Espresso nose & shy smile -->
  <ellipse cx="40.5" cy="31.5" rx="3.4" ry="2.4" fill="#3b2514"/>
  <path d="M40.5 34v2.2m-3.2 0.2c1.2 1.6 5.2 1.6 6.4 0" stroke="#3b2514" stroke-width="1.5" stroke-linecap="round"/>

  <!-- Crimson bowtie -->
  <path d="M37 46l-7.5-4.2v8.4zM37 46l7.5-4.2v8.4z" fill="#e11d48"/>
  <circle cx="37" cy="46" r="2.7" fill="#fb7185"/>

  <!-- Left paw tucked neatly -->
  <ellipse cx="24" cy="56" rx="6" ry="5" fill="#9e5f30"/>

  <!-- Right paw holding a miniature crimson rosebud -->
  <g class="val-rose">
    <path d="M58 55l4.5-15" stroke="#16a34a" stroke-width="2.4" stroke-linecap="round"/>
    <path d="M59.5 48c-3.5-2.5-6-1.5-6.5 1 2.2 1.2 4.8.8 6.5-1zM60.6 45.5c3.5-2 5.8-.5 5.8 1.8-2.2.8-4.5.2-5.8-1.8z" fill="#22c55e"/>
    <circle cx="63" cy="37" r="5.6" fill="#e11d48"/>
    <path d="M60.2 35.5c1.5-2.2 4.8-2.2 6.2 0-1.2 2-4.6 2-6.2 0z" fill="#fb7185"/>
    <circle cx="62.2" cy="36.2" r="1.6" fill="#fda4af"/>
  </g>
  <ellipse cx="56" cy="55.5" rx="6.2" ry="5.2" fill="#b6723e"/>
</svg>`;

export const bunnySvg = `
<svg viewBox="0 0 76 84" fill="none" aria-hidden="true">
  <ellipse class="val-shadow" cx="38" cy="81" rx="24" ry="3.5"/>

  <!-- Fluffy cottontail peeking right -->
  <circle class="val-bunny-fur" cx="61" cy="69" r="6.5"/>

  <!-- Playful ears -->
  <g class="val-ears">
    <!-- Left ear upright & slightly tilted -->
    <g transform="rotate(-10 27 24)">
      <rect class="val-bunny-fur" x="20" y="3" width="13.5" height="31" rx="6.75"/>
      <rect x="23.5" y="9" width="6.5" height="20" rx="3.25" fill="#fda4af"/>
    </g>
    <!-- Right ear gently perked -->
    <g transform="rotate(14 48 25)">
      <rect class="val-bunny-fur" x="41.5" y="4" width="13.5" height="31" rx="6.75"/>
      <rect x="45" y="10" width="6.5" height="20" rx="3.25" fill="#fda4af"/>
    </g>
    <!-- Rose ribbon bow tucked at ear base -->
    <path d="M47 23l-5.8-4.2 1.2 7zM47 23l6.6-2-2.2 6.5z" fill="#f43f5e"/>
    <circle cx="47" cy="23.5" r="2.4" fill="#fb7185"/>
  </g>

  <!-- Seated body & soft white belly -->
  <path class="val-bunny-fur" d="M38 48c14 0 21.5 11 21.5 26 0 4.5-3 7-8.2 7H24.7c-5.2 0-8.2-2.5-8.2-7 0-15 7.5-26 21.5-26z"/>
  <ellipse cx="36" cy="66" rx="11" ry="11.5" fill="#fff"/>

  <!-- Little feet -->
  <ellipse class="val-bunny-fur" cx="27" cy="77.5" rx="7" ry="4.2"/>
  <ellipse class="val-bunny-fur" cx="49" cy="77.5" rx="7" ry="4.2"/>

  <!-- Round head -->
  <rect class="val-bunny-fur" x="15" y="21" width="44" height="33" rx="16.5"/>

  <!-- Rosy blush cheeks -->
  <ellipse class="val-cheek" cx="24" cy="40.5" rx="4.4" ry="2.7" fill="#fb7185"/>
  <ellipse class="val-cheek" cx="48.5" cy="40.5" rx="4.4" ry="2.7" fill="#fb7185"/>

  <!-- Blinking eyes looking gently left toward the bear -->
  <g class="val-eye">
    <circle cx="29" cy="35" r="2.6" fill="#1d2433"/>
    <circle cx="28.1" cy="34.1" r="0.85" fill="#fff"/>
    <circle cx="44" cy="35" r="2.6" fill="#1d2433"/>
    <circle cx="43.1" cy="34.1" r="0.85" fill="#fff"/>
  </g>

  <!-- Tiny pink nose & shy smile -->
  <path d="M33.2 38.5h5.2c1 0 1.4 1.1.6 1.8l-2.6 2.1-2.6-2.1c-.8-.7-.4-1.8.6-1.8z" fill="#f43f5e"/>
  <path d="M36.4 42.2c-.8 1.5-2.8 1.8-4 .6m4-.6c.8 1.5 2.8 1.8 4 .6" stroke="#6b4752" stroke-width="1.4" stroke-linecap="round"/>

  <!-- Front paws ready to catch and toss -->
  <ellipse class="val-bunny-fur" cx="21" cy="61" rx="5.8" ry="4.8"/>
  <ellipse class="val-bunny-fur" cx="48" cy="62" rx="5.8" ry="4.8"/>
</svg>`;

export const letterSvg = `
<svg viewBox="0 0 38 28" fill="none" aria-hidden="true">
  <rect x="3" y="4" width="32" height="20" rx="3" fill="#fffdf9" stroke="#f43f5e" stroke-width="1.6"/>
  <path d="M4.2 6l14.8 10.5L33.8 6" stroke="#fda4af" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M4.5 22.8l10.2-8.2M33.5 22.8l-10.2-8.2" stroke="#fecdd3" stroke-width="1.2" stroke-linecap="round"/>
  <!-- Crimson heart wax seal -->
  <path d="M19 19.6c-2.6-1.8-4.5-3.4-4.5-5.3a2.4 2.4 0 0 1 4.5-1.1 2.4 2.4 0 0 1 4.5 1.1c0 1.9-1.9 3.5-4.5 5.3z" fill="#e11d48"/>
  <circle cx="17.5" cy="14" r="0.7" fill="#fff" opacity="0.65"/>
</svg>`;

export const heartSvg = `
<svg viewBox="0 0 14 13" fill="none" aria-hidden="true">
  <path d="M7 12.2C3.3 9.7 1 7.5 1 4.8A3.3 3.3 0 0 1 7 3a3.3 3.3 0 0 1 6 1.8c0 2.7-2.3 4.9-6 7.4z" fill="currentColor"/>
</svg>`;
