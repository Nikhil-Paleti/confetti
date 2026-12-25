// Storybook flat-vector artwork for Thanksgiving: a cozy pumpkin patch,
// tied golden wheat bundle, and steaming pumpkin pie in the bottom-left corner,
// plus a cheeky plump turkey strutting cheerfully along the harvest verge.

export const harvestCornerSvg = `
<svg viewBox="0 0 158 98" fill="none" aria-hidden="true">
  <!-- Soft grounded harvest shadow & tiny grass tufts -->
  <ellipse class="tg-shadow" cx="79" cy="93.5" rx="74" ry="4"/>
  <path class="tg-tuft" d="M12 91c-1-3-3-5-5-6m5 6c.6-3.5 1.8-5.5 3.2-6.5M81 92c-1-2.8-2.2-4.5-3.6-5.5m3.6 5.5c.8-3 1.8-4.8 3-5.8M146 91c-1-3-2.5-5-4.5-6m4.5 6c.6-3.2 1.8-5 3.2-6" stroke-width="1.6" stroke-linecap="round"/>

  <!-- Tied golden wheat bundle standing behind the pumpkins -->
  <g class="tg-wheat">
    <!-- Left wheat stalk -->
    <path d="M72 86c-4-20-10-38-18-52" stroke="#ca8a04" stroke-width="2" stroke-linecap="round"/>
    <ellipse cx="52" cy="30" rx="2.6" ry="5" transform="rotate(-28 52 30)" fill="#facc15"/>
    <ellipse cx="57" cy="36" rx="2.5" ry="4.6" transform="rotate(-48 57 36)" fill="#eab308"/>
    <ellipse cx="51" cy="39" rx="2.5" ry="4.6" transform="rotate(8 51 39)" fill="#facc15"/>
    <ellipse cx="60" cy="44" rx="2.4" ry="4.4" transform="rotate(-45 60 44)" fill="#eab308"/>
    <ellipse cx="55" cy="47" rx="2.4" ry="4.4" transform="rotate(10 55 47)" fill="#fde047"/>

    <!-- Center-left stalk -->
    <path d="M74 86c-2-23-4-44-6-62" stroke="#ca8a04" stroke-width="2.1" stroke-linecap="round"/>
    <ellipse cx="68" cy="19" rx="2.6" ry="5.2" transform="rotate(-8 68 19)" fill="#fde047"/>
    <ellipse cx="64.5" cy="26" rx="2.6" ry="4.8" transform="rotate(-30 64.5 26)" fill="#facc15"/>
    <ellipse cx="71.5" cy="26.5" rx="2.6" ry="4.8" transform="rotate(24 71.5 26.5)" fill="#eab308"/>
    <ellipse cx="65" cy="35" rx="2.5" ry="4.6" transform="rotate(-28 65 35)" fill="#eab308"/>
    <ellipse cx="72" cy="35.5" rx="2.5" ry="4.6" transform="rotate(22 72 35.5)" fill="#facc15"/>

    <!-- Center-right stalk -->
    <path d="M76 86c2-22 6-42 12-58" stroke="#ca8a04" stroke-width="2.1" stroke-linecap="round"/>
    <ellipse cx="89" cy="24" rx="2.6" ry="5.1" transform="rotate(16 89 24)" fill="#fde047"/>
    <ellipse cx="84.5" cy="31" rx="2.5" ry="4.7" transform="rotate(-12 84.5 31)" fill="#facc15"/>
    <ellipse cx="91" cy="33" rx="2.5" ry="4.7" transform="rotate(40 91 33)" fill="#eab308"/>
    <ellipse cx="82" cy="40" rx="2.4" ry="4.5" transform="rotate(-10 82 40)" fill="#eab308"/>
    <ellipse cx="88" cy="42" rx="2.4" ry="4.5" transform="rotate(38 88 42)" fill="#facc15"/>

    <!-- Far-right wheat stalk -->
    <path d="M77 86c5-17 13-32 23-44" stroke="#b45309" stroke-width="1.9" stroke-linecap="round"/>
    <ellipse cx="102" cy="39" rx="2.4" ry="4.8" transform="rotate(36 102 39)" fill="#facc15"/>
    <ellipse cx="96.5" cy="44" rx="2.3" ry="4.4" transform="rotate(6 96.5 44)" fill="#eab308"/>
    <ellipse cx="101" cy="48" rx="2.3" ry="4.4" transform="rotate(56 101 48)" fill="#fde047"/>

    <!-- Crimson harvest ribbon tie -->
    <rect x="66.5" y="61" width="17" height="4.8" rx="2" fill="#dc2626"/>
    <path d="M76 65.5l5 8.5m-5-8.5l-4 7.5" stroke="#b91c1c" stroke-width="2.2" stroke-linecap="round"/>
  </g>

  <!-- Large ribbed heirloom orange pumpkin -->
  <g>
    <!-- Curled harvest stem -->
    <path d="M35 48c0-6.5 2.5-10.5 7-12 1.8-.6 3.2.8 2.4 2.6-1.8 2.4-3.4 5-3.4 9.4z" fill="#65a30d"/>
    <path d="M37.5 47.5c0-4.8 1.5-8 4.4-9.8" stroke="#3f6212" stroke-width="1.3" stroke-linecap="round" opacity="0.6"/>
    <!-- Sculpted 5-rib rounded silhouette -->
    <ellipse cx="22.5" cy="69" rx="11.5" ry="18.5" fill="#c2410c"/>
    <ellipse cx="49.5" cy="69" rx="11.5" ry="18.5" fill="#c2410c"/>
    <ellipse cx="28.5" cy="69.5" rx="12" ry="20" fill="#ea580c"/>
    <ellipse cx="43.5" cy="69.5" rx="12" ry="20" fill="#ea580c"/>
    <ellipse cx="36" cy="70" rx="11.5" ry="21" fill="#f97316"/>
    <!-- Soft specular highlight -->
    <path d="M29.5 55c-2.2 5-2.6 12-1.8 18" stroke="#fdba74" stroke-width="2" stroke-linecap="round" opacity="0.55"/>
    <path d="M34 53.5c-.6 4-.6 9 0 14" stroke="#fed7aa" stroke-width="1.8" stroke-linecap="round" opacity="0.5"/>
  </g>

  <!-- Plump cream mini heirloom pumpkin -->
  <g>
    <path d="M62 67c0-3.5 1.4-5.8 3.6-6.5.9-.3 1.7.5 1.2 1.4-.9 1.2-1.8 2.5-1.8 5.1z" fill="#78350f"/>
    <ellipse cx="55.5" cy="79.5" rx="7.2" ry="11.2" fill="#e5d5b7"/>
    <ellipse cx="69.5" cy="79.5" rx="7.2" ry="11.2" fill="#dfd0b0"/>
    <ellipse cx="62.5" cy="80" rx="8.2" ry="12" fill="#fef3c7"/>
    <path d="M58.8 72.5c-.8 3-.9 6.8-.4 10" stroke="#ffffff" stroke-width="1.5" stroke-linecap="round" opacity="0.72"/>
  </g>

  <!-- Warm steaming pumpkin pie in a fluted pewter tin -->
  <g>
    <!-- Rising curled steam wisps -->
    <path class="tg-steam s1" d="M104 60c-3-4.5 2.5-8.5-.5-13" stroke-width="1.8" stroke-linecap="round"/>
    <path class="tg-steam s2" d="M115 57c-3-5 2.5-9.5-.5-14.5" stroke-width="1.8" stroke-linecap="round"/>
    <path class="tg-steam s3" d="M126 60c-2.8-4.2 2.4-8-.4-12.5" stroke-width="1.7" stroke-linecap="round"/>

    <!-- Pewter pie dish -->
    <path d="M89 77.5h52l-5.5 13a3 3 0 0 1-2.8 2H97.3a3 3 0 0 1-2.8-2l-5.5-13z" fill="#94a3b8"/>
    <path d="M126 77.5h15l-5.5 13a3 3 0 0 1-2.8 2H121c3.2-2.5 5-8 5-15z" fill="#64748b" opacity="0.65"/>
    <path d="M95 82h40" stroke="#e2e8f0" stroke-width="1.3" stroke-linecap="round" opacity="0.6"/>

    <!-- Scalloped golden pastry crust rim -->
    <ellipse cx="115" cy="76.5" rx="27" ry="8.5" fill="#d97706"/>
    <ellipse cx="115" cy="75.5" rx="25.5" ry="7.4" fill="#f59e0b"/>
    <path d="M91 75.5q4-4.2 8 0q4-4.2 8 0q4-4.2 8 0q4-4.2 8 0q4-4.2 8 0q4-4.2 8 0" stroke="#fbbf24" stroke-width="2" stroke-linecap="round"/>

    <!-- Spiced cinnamon pumpkin pie filling -->
    <ellipse cx="115" cy="75.2" rx="20.5" ry="5.2" fill="#c2410c"/>
    <ellipse cx="114" cy="74.6" rx="18" ry="4" fill="#ea580c"/>

    <!-- Swirled whipped cream dollop -->
    <path d="M107.5 74.2c0-2.5 3.4-4 7.5-4s7.5 1.5 7.5 4c0 2-3.4 3.2-7.5 3.2s-7.5-1.2-7.5-3.2z" fill="#fffbeb"/>
    <path d="M110.2 71.5c.8-2.6 2.8-4.5 4.8-5.5.4 2 2.4 3.2 4.4 5.2-1.8 1.4-6.8 1.6-9.2.3z" fill="#ffffff"/>
    <circle cx="115" cy="67.5" r="0.8" fill="#d97706" opacity="0.65"/>
  </g>

  <!-- Crisp fallen maple leaves nestled along the ground -->
  <ellipse cx="15" cy="92.5" rx="4.5" ry="2.2" transform="rotate(-14 15 92.5)" fill="#dc2626"/>
  <ellipse cx="83" cy="93" rx="4.2" ry="2" transform="rotate(16 83 93)" fill="#f59e0b"/>
  <ellipse cx="143" cy="92.5" rx="4.4" ry="2.1" transform="rotate(-18 143 92.5)" fill="#ea580c"/>
</svg>`;

export const turkeySvg = `
<svg viewBox="-22 0 118 88" fill="none" aria-hidden="true">
  <!-- Tiny fluttering autumn feathers trailing behind -->
  <g class="tg-puff p1">
    <ellipse cx="-12" cy="72" rx="4.5" ry="2.2" transform="rotate(-24 -12 72)" fill="#b91c1c"/>
    <ellipse cx="-9" cy="70.8" rx="1.6" ry="0.9" transform="rotate(-24 -9 70.8)" fill="#fde047"/>
  </g>
  <g class="tg-puff p2">
    <ellipse cx="-2" cy="64" rx="4" ry="2" transform="rotate(18 -2 64)" fill="#ea580c"/>
    <ellipse cx="0.6" cy="64.8" rx="1.4" ry="0.8" transform="rotate(18 0.6 64.8)" fill="#fef3c7"/>
  </g>

  <g class="tg-bird">
    <!-- Fanned multi-tone storybook tail feathers -->
    <g class="tg-tail">
      <g transform="rotate(-54 34 52)">
        <rect x="27" y="13" width="14" height="39" rx="7" fill="#92400e"/>
        <path d="M27.6 19.5a6.4 6.4 0 0 1 12.8 0v2.5H27.6v-2.5z" fill="#f59e0b"/>
      </g>
      <g transform="rotate(-36 34 52)">
        <rect x="27" y="10" width="14" height="42" rx="7" fill="#b91c1c"/>
        <path d="M27.6 16.5a6.4 6.4 0 0 1 12.8 0v2.5H27.6v-2.5z" fill="#fef3c7"/>
      </g>
      <g transform="rotate(-18 34 52)">
        <rect x="27" y="8" width="14" height="44" rx="7" fill="#d97706"/>
        <path d="M27.6 14.5a6.4 6.4 0 0 1 12.8 0v2.5H27.6v-2.5z" fill="#fef08a"/>
      </g>
      <g transform="rotate(0 34 52)">
        <rect x="27" y="8" width="14" height="44" rx="7" fill="#ea580c"/>
        <path d="M27.6 14.5a6.4 6.4 0 0 1 12.8 0v2.5H27.6v-2.5z" fill="#fef3c7"/>
      </g>
      <g transform="rotate(18 34 52)">
        <rect x="27" y="11" width="14" height="41" rx="7" fill="#b91c1c"/>
        <path d="M27.6 17.5a6.4 6.4 0 0 1 12.8 0v2.5H27.6v-2.5z" fill="#fde047"/>
      </g>
      <g transform="rotate(36 34 52)">
        <rect x="27" y="16" width="14" height="36" rx="7" fill="#92400e"/>
        <path d="M27.6 22.5a6.4 6.4 0 0 1 12.8 0v2.5H27.6v-2.5z" fill="#f59e0b"/>
      </g>
    </g>

    <!-- Alternating stepping orange legs -->
    <g class="tg-leg tg-leg-a">
      <path d="M46 66l-3 15.5M43 81.5h7.5m-4.5 0l3.5 3.2m-3.5-3.2l-3.5 2.5" stroke="#d97706" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>
    </g>
    <g class="tg-leg tg-leg-b">
      <path d="M56 66l3 15.5M59 81.5h7.5m-4.5 0l3.5 3.2m-3.5-3.2l-3.5 2.5" stroke="#f59e0b" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>
    </g>

    <!-- Plump rounded chestnut turkey body -->
    <ellipse cx="49" cy="54" rx="22" ry="17" fill="#854d27"/>
    <path d="M35 58c6 6 20 7.5 30 1-5 6.5-19 8.5-30-1z" fill="#6b3a1a" opacity="0.65"/>
    <!-- Warm lighter breast patch & scalloped feather tufts -->
    <ellipse cx="57" cy="54" rx="12" ry="11.5" fill="#a66335"/>
    <path d="M45 50q3 2.5 6 0m-3 6q3 2.5 6 0m-10 3q3 2.5 6 0" stroke="#6b3a1a" stroke-width="1.3" stroke-linecap="round" opacity="0.5"/>

    <!-- Gently flapping sculpted wing -->
    <g class="tg-wing">
      <path d="M36 47c10-2 20 3 22 11.5-7 3.5-18 2-23.5-4.5-1.5-2-.5-6.5 1.5-7z" fill="#733e1c"/>
      <path d="M39 51c7 0 13 3 15 7.5" stroke="#c07a45" stroke-width="1.5" stroke-linecap="round" opacity="0.65"/>
    </g>

    <!-- Neck & cheerful bobbing head -->
    <path d="M58 45c2-8 5-14 9-16h9c0 10-3 18-7 23z" fill="#854d27"/>
    <circle cx="71" cy="27.5" r="10.5" fill="#9a5a2e"/>

    <!-- Ruby-red wattle beneath chin -->
    <path d="M75.5 34.5c2.5 2.5 2.5 7.5-0.5 8.5-2.8.8-4.5-2.8-2.5-7.2z" fill="#dc2626"/>

    <!-- Warm golden beak -->
    <path d="M79.5 26.5l10 3.2-10 3.8z" fill="#f59e0b"/>
    <path d="M79.5 29.8l9.6 0" stroke="#b45309" stroke-width="1" opacity="0.6"/>

    <!-- Iconic dangling red snood over the beak -->
    <path d="M78 23.5c3.5.5 5.2 3.5 3.6 7.5-1.2 2.5-3.6 1.5-3.4-1.2.2-2.2-.8-4.2-1.8-5z" fill="#ef4444"/>

    <!-- Soft rosy cheek -->
    <ellipse cx="73.5" cy="31.5" rx="2.8" ry="1.7" fill="#fb7185" opacity="0.52"/>

    <!-- Blinking ink eye -->
    <g class="tg-eye">
      <circle cx="73.8" cy="26" r="2.3" fill="#1d2433"/>
      <circle cx="74.6" cy="25.2" r="0.75" fill="#ffffff"/>
    </g>
  </g>
</svg>`;

export const featherSvg = `
<svg viewBox="0 0 18 10" fill="none" aria-hidden="true">
  <path d="M1 7.5C4.5 2.5 11.5 1 17 3.5 13 7.5 6.5 9.2 1 7.5z" fill="#b91c1c"/>
  <path d="M11.8 2.4c2.2.2 3.8.6 5.2 1.1-1.2 1.3-2.6 2.3-4.2 3z" fill="#fde047"/>
  <path d="M1.5 7.2C6 5.2 10.5 4.2 15.5 3.8" stroke="#fef3c7" stroke-width="0.9" stroke-linecap="round" opacity="0.7"/>
</svg>`;
