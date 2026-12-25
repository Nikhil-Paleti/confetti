// Storybook flat-vector artwork for Spring & Cherry Blossoms, styled to
// harmonize with the rounded geometric charm of Snow, Christmas, and Valentine's.

export const treeAndShibaSvg = `
<svg viewBox="0 0 156 140" fill="none" aria-hidden="true">
  <!-- Soft grassy hillock grounding the tree & Shiba -->
  <path class="spring-mound" d="M2 140c0-11 22-17 74-17s78 6 78 17z"/>
  <path class="spring-mound-hi" d="M18 140c6-7 25-11 58-11 25 0 43 3 54 7-17-2-35-3-55-3-23 0-43 3-57 7z"/>

  <!-- Subtle grass tufts -->
  <path class="spring-grass-tuft" d="M17 132c-1-3.5-3-5.5-5-6.5m5 6.5c.5-4 1.5-6.5 3-7.5M73 128c-1-3-2.5-5-4-6m4 6c1-3.5 2-5.5 3.5-6.5M140 132c-1-3-2.5-5-4.5-6m4.5 6c.5-3.5 2-5.5 3.5-6.5" stroke-width="1.8" stroke-linecap="round"/>

  <!-- Curved warm bark sakura trunk & arching right bough -->
  <path class="spring-trunk" d="M31 131c7-2 10-7 11-16 1-14 0-30 1-42-5-8-12-13-20-18l5-6c8 5 14 10 18 16 4-11 11-19 23-24l4 8c-10 5-15 11-17 20 12-11 29-17 48-18l4 8c-17 2-33 8-45 19-4 5-6 11-7 20-1 12-1 22 4 31 2 2 5 3 9 4-11 2-29 2-38 0z"/>
  <path class="spring-trunk-shade" d="M51 74c-3 5-5 11-6 19-1 11-1 22 3 31 1 2 3 4 5 5 3 1 5 2 8 2-6-1-9-4-11-9-2-7-2-17-1-28 1-8 3-14 7-19 10-10 25-15 41-17l-2-4c-16 2-32 8-44 20z"/>
  <!-- Small horizontal sakura bark lenticel marks -->
  <path class="spring-bark-mark" d="M44 114h5.5M46 101h4.5M45 89h5M66 64l4-1.8M82 59l4.5-1.2" stroke-width="1.3" stroke-linecap="round"/>

  <!-- Tiny fallen petals nestled on the grassy hillock -->
  <ellipse cx="22" cy="133" rx="3.4" ry="2" transform="rotate(-18 22 133)" fill="#f9a8d4"/>
  <ellipse cx="33" cy="135" rx="2.8" ry="1.6" transform="rotate(24 33 135)" fill="#fbcfe8"/>
  <ellipse cx="67" cy="132" rx="3.2" ry="1.8" transform="rotate(14 67 132)" fill="#f472b6"/>
  <ellipse cx="79" cy="135" rx="2.6" ry="1.6" transform="rotate(-22 79 135)" fill="#f9a8d4"/>
  <ellipse cx="137" cy="134" rx="3.1" ry="1.8" transform="rotate(16 137 134)" fill="#fbcfe8"/>

  <!-- Layered swaying sakura canopy -->
  <g class="spring-canopy">
    <!-- Deep rose underside clouds -->
    <circle class="spring-bloom-deep" cx="30" cy="54" r="20"/>
    <circle class="spring-bloom-deep" cx="50" cy="60" r="17"/>
    <circle class="spring-bloom-deep" cx="68" cy="40" r="24"/>
    <circle class="spring-bloom-deep" cx="92" cy="54" r="19"/>
    <circle class="spring-bloom-deep" cx="106" cy="44" r="22"/>
    <circle class="spring-bloom-deep" cx="128" cy="52" r="17"/>

    <!-- Main sakura pink blossom clouds -->
    <circle class="spring-bloom-mid" cx="25" cy="47" r="17"/>
    <circle class="spring-bloom-mid" cx="46" cy="52" r="17"/>
    <circle class="spring-bloom-mid" cx="54" cy="31" r="21"/>
    <circle class="spring-bloom-mid" cx="84" cy="30" r="22"/>
    <circle class="spring-bloom-mid" cx="76" cy="49" r="18"/>
    <circle class="spring-bloom-mid" cx="104" cy="51" r="16"/>
    <circle class="spring-bloom-mid" cx="115" cy="40" r="19"/>
    <circle class="spring-bloom-mid" cx="131" cy="49" r="13.5"/>

    <!-- Soft sunlit blush-cream crown puffs -->
    <circle class="spring-bloom-light" cx="24" cy="39" r="10"/>
    <circle class="spring-bloom-light" cx="44" cy="26" r="12"/>
    <circle class="spring-bloom-light" cx="72" cy="20" r="13"/>
    <circle class="spring-bloom-light" cx="99" cy="27" r="12"/>
    <circle class="spring-bloom-light" cx="120" cy="36" r="9.5"/>
    <circle class="spring-bloom-light" cx="64" cy="41" r="9"/>
    <circle class="spring-bloom-light" cx="94" cy="44" r="8.5"/>

    <!-- Tender spring-green leaf buds peeking from the canopy rim -->
    <path class="spring-leaf" d="M12 43c-5-2-7-6-5-9 4 0 8 3 8 8z"/>
    <path class="spring-leaf" d="M62 12c-1-5 2-8 6-8 1 4-1 8-6 8z"/>
    <path class="spring-leaf" d="M128 32c5-3 9-2 11 2-3 3-8 3-11-2z"/>
    <path class="spring-leaf" d="M141 53c4-1 7 2 6 6-4 1-7-2-6-6z"/>

    <!-- Tiny crisp 5-petal sakura blossoms with warm gold centers -->
    <g class="spring-flower">
      <circle cx="33" cy="36" r="2.2"/><circle cx="36.2" cy="38.2" r="2.2"/><circle cx="35" cy="41.8" r="2.2"/><circle cx="31" cy="41.8" r="2.2"/><circle cx="29.8" cy="38.2" r="2.2"/>
      <circle cx="33" cy="39.2" r="1.4" fill="#fde047"/>
    </g>
    <g class="spring-flower">
      <circle cx="62" cy="25" r="2.3"/><circle cx="65.3" cy="27.3" r="2.3"/><circle cx="64" cy="31" r="2.3"/><circle cx="60" cy="31" r="2.3"/><circle cx="58.7" cy="27.3" r="2.3"/>
      <circle cx="62" cy="28.3" r="1.5" fill="#fde047"/>
    </g>
    <g class="spring-flower">
      <circle cx="88" cy="24" r="2.1"/><circle cx="91" cy="26.1" r="2.1"/><circle cx="89.8" cy="29.5" r="2.1"/><circle cx="86.2" cy="29.5" r="2.1"/><circle cx="85" cy="26.1" r="2.1"/>
      <circle cx="88" cy="27.1" r="1.35" fill="#fde047"/>
    </g>
    <g class="spring-flower">
      <circle cx="110" cy="37" r="2.2"/><circle cx="113.2" cy="39.2" r="2.2"/><circle cx="112" cy="42.8" r="2.2"/><circle cx="108" cy="42.8" r="2.2"/><circle cx="106.8" cy="39.2" r="2.2"/>
      <circle cx="110" cy="40.2" r="1.4" fill="#fde047"/>
    </g>
    <g class="spring-flower">
      <circle cx="51" cy="47" r="2"/><circle cx="53.9" cy="49" r="2"/><circle cx="52.8" cy="52.2" r="2"/><circle cx="49.2" cy="52.2" r="2"/><circle cx="48.1" cy="49" r="2"/>
      <circle cx="51" cy="49.9" r="1.3" fill="#fde047"/>
    </g>
    <g class="spring-flower">
      <circle cx="126" cy="46" r="2"/><circle cx="128.9" cy="48" r="2"/><circle cx="127.8" cy="51.2" r="2"/><circle cx="124.2" cy="51.2" r="2"/><circle cx="123.1" cy="48" r="2"/>
      <circle cx="126" cy="48.9" r="1.3" fill="#fde047"/>
    </g>
  </g>

  <!-- Cozy seated Shiba Inu tucked beneath the arching sakura bough -->
  <g class="spring-shiba">
    <ellipse class="spring-shadow" cx="108" cy="130" rx="22" ry="3.5"/>

    <!-- Curled cinnamon-and-cream tail -->
    <g class="spring-tail">
      <path d="M120 119c7-2 13-8 12-15-1-6-7-8-11-4-3 3-2 8 2 9" stroke="#df8b40" stroke-width="6.5" stroke-linecap="round"/>
      <path d="M130 105c-1-3-4-5-7-4" stroke="#fff6e9" stroke-width="3.2" stroke-linecap="round"/>
    </g>

    <!-- Seated cinnamon body & fluffy cream chest/belly -->
    <path d="M107 102c12 0 19 8.5 19 20.5 0 4.5-2.8 7.5-7.8 7.5H95.5c-4.8 0-7.5-3-7.5-7.5 0-12 7-20.5 19-20.5z" fill="#df8b40"/>
    <ellipse cx="104.5" cy="117.5" rx="10.5" ry="11.5" fill="#fff6e9"/>

    <!-- Tucked hind flank shadow -->
    <path d="M119 114c4 3 5.5 7 5 11.5-.3 2.5-2 4.5-4.8 4.5H115c3.5-3 4.8-9 4-16z" fill="#c7752f"/>

    <!-- Cute cream front paws -->
    <ellipse cx="97.5" cy="127.5" rx="5.5" ry="3.4" fill="#fff6e9"/>
    <ellipse cx="111.5" cy="127.5" rx="5.5" ry="3.4" fill="#fff6e9"/>
    <path d="M95.5 128.5v-1.2m4 1.2v-1.2M109.5 128.5v-1.2m4 1.2v-1.2" stroke="#d9b99b" stroke-width="1" stroke-linecap="round"/>

    <!-- Spring-green collar & gold bell -->
    <path d="M92.5 104.5c8 4 19 4 27 0" stroke="#22c55e" stroke-width="4.2" stroke-linecap="round"/>
    <circle cx="105.5" cy="109" r="3.4" fill="#facc15" stroke="#ca8a04" stroke-width="0.9"/>
    <circle cx="105.5" cy="109.7" r="0.8" fill="#854d0e"/>

    <!-- Perked triangular Shiba ears -->
    <g class="spring-shiba-ears">
      <path d="M91 91l-3.5-15c-.4-1.8 1.5-3 3-2L101 82z" fill="#df8b40"/>
      <path d="M92.6 88l-2-9.5 6.8 5.2z" fill="#f9a8d4"/>
      <path d="M120 91l3.5-15c.4-1.8-1.5-3-3-2L110 82z" fill="#df8b40"/>
      <path d="M118.4 88l2-9.5-6.8 5.2z" fill="#f9a8d4"/>
    </g>

    <!-- Plump round Shiba head -->
    <ellipse cx="105.5" cy="92.5" rx="18" ry="14" fill="#df8b40"/>

    <!-- Iconic Shiba cream cheek-mask (urajiro) -->
    <path d="M88.5 94.5c1-5 5.5-5.5 10-3 3 1.7 5.2 2.2 7 2.2s4-.5 7-2.2c4.5-2.5 9-2 10 3 1 5.5-5 11.8-17 11.8s-18-6.3-17-11.8z" fill="#fff6e9"/>

    <!-- Adorable tiny cream eyebrow dots -->
    <ellipse cx="97.8" cy="87.6" rx="2.4" ry="1.5" transform="rotate(-14 97.8 87.6)" fill="#fff6e9"/>
    <ellipse cx="113.2" cy="87.6" rx="2.4" ry="1.5" transform="rotate(14 113.2 87.6)" fill="#fff6e9"/>

    <!-- Soft rosy blush cheeks -->
    <ellipse class="spring-cheek" cx="93.5" cy="97.8" rx="3.8" ry="2.2" fill="#fb7185"/>
    <ellipse class="spring-cheek" cx="117.5" cy="97.8" rx="3.8" ry="2.2" fill="#fb7185"/>

    <!-- Blinking ink eyes gazing toward the falling blossoms -->
    <g class="spring-eye">
      <circle cx="98.8" cy="93.2" r="2.2" fill="#1d2433"/>
      <circle cx="98.1" cy="92.4" r="0.75" fill="#fff"/>
      <circle cx="112.2" cy="93.2" r="2.2" fill="#1d2433"/>
      <circle cx="111.5" cy="92.4" r="0.75" fill="#fff"/>
    </g>

    <!-- Espresso button nose & happy Shiba smile -->
    <ellipse cx="105.5" cy="96.6" rx="2.6" ry="1.9" fill="#3b2514"/>
    <path d="M105.5 98.5c-.6 1.5-2.5 2-4 .9m4-.9c.6 1.5 2.5 2 4 .9" stroke="#3b2514" stroke-width="1.35" stroke-linecap="round"/>

    <!-- Tiny notched sakura petal perched on top of the Shiba's head -->
    <g transform="translate(105.5 80.5) rotate(-18)">
      <path d="M0 3.2C3 2 3.4-1.8 1-3.3L0-2l-1-1.3C-3.4-1.8-3 2 0 3.2z" fill="#fbcfe8" stroke="#f472b6" stroke-width="0.6"/>
    </g>
  </g>
</svg>`;

export const petalSvg = `
<svg viewBox="0 0 16 14" fill="none" aria-hidden="true">
  <path d="M8 12.8C12.8 10.7 13.8 4.4 10.1 1.4L8 3.7 5.9 1.4C2.2 4.4 3.2 10.7 8 12.8z" fill="currentColor"/>
  <path d="M8 11.4V4.8" stroke="currentColor" stroke-opacity="0.32" stroke-width="0.9" stroke-linecap="round"/>
</svg>`;
