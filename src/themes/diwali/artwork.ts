// Storybook flat-vector artwork for Diwali: a cozy Cracker Corner (emerald
// glass bottle + rocket, foil-wrapped Anar cone, ornate coiled Chakri, mango
// leaves & layered marigold blooms), a braided herringbone Mirchi Ladi garland,
// and sculpted lotus-rimmed terracotta diyas.

export const crackerCornerSvg = `
<svg viewBox="0 0 156 104" fill="none" aria-hidden="true">
  <!-- Grounded soft shadow -->
  <ellipse class="diwali-shadow" cx="78" cy="100" rx="74" ry="4"/>

  <!-- Fresh mango leaves peeking behind the props -->
  <path d="M51 94c-7-10-8-22-2-28 5 7 7 18 4 28z" fill="#15803d"/>
  <path d="M50.5 91c-3-9-3.5-17-1.5-23" stroke="#86efac" stroke-width="1" stroke-linecap="round" opacity="0.65"/>
  <path d="M101 94c6-9 14-14 21-12-4 7-11 12-20 13z" fill="#16a34a"/>
  <path d="M103 93c6-5 12-8 17-9.5" stroke="#bbf7d0" stroke-width="1" stroke-linecap="round" opacity="0.65"/>

  <!-- Reloadable paper rocket seated in the green glass bottle -->
  <g class="diwali-bottle-rocket">
    <!-- Slender bamboo guide stick -->
    <rect x="27.8" y="30" width="2.4" height="36" rx="1" fill="#d6a56d"/>
    <rect x="29" y="30" width="1.2" height="36" rx="0.5" fill="#a16207" opacity="0.5"/>
    <!-- Tiny curled fuse -->
    <path d="M27.5 34c-3.5 1-5 3.5-3.5 6" stroke="#78350f" stroke-width="1.2" stroke-linecap="round"/>
    <circle cx="23.8" cy="40.5" r="1.4" fill="#fb923c" opacity="0.85"/>
    <!-- Angled paper stabilizing fins -->
    <path d="M22.5 29l-4.5 6.5 5-2z" fill="#b91c1c"/>
    <path d="M35.5 29l4.5 6.5-5-2z" fill="#991b1b"/>
    <!-- Crimson cylindrical body with right-side shading & spiral gold foil -->
    <rect x="22" y="13.5" width="14" height="20.5" rx="2.4" fill="#dc2626"/>
    <path d="M31.5 13.5H33.6A2.4 2.4 0 0 1 36 15.9V31.6A2.4 2.4 0 0 1 33.6 34H31.5V13.5z" fill="#991b1b" opacity="0.65"/>
    <path d="M22 19.5l14-4.2v3.2L22 22.7z" fill="#facc15"/>
    <path d="M22 26.8l14-4.2v3L22 29.8z" fill="#fef3c7" opacity="0.92"/>
    <path d="M24.2 15.5v16" stroke="#fca5a5" stroke-width="1.2" stroke-linecap="round" opacity="0.55"/>
    <!-- Gleaming gold foil pointed nose cone -->
    <path d="M29 3l8 11.2c.6.8 0 1.8-1 1.8H22c-1 0-1.6-1-1-1.8L29 3z" fill="#f59e0b"/>
    <path d="M29 3l8 11.2c.6.8 0 1.8-1 1.8h-7V3z" fill="#ca8a04" opacity="0.55"/>
    <path d="M27.6 6.8l-3.6 6.6" stroke="#fef9c3" stroke-width="1.5" stroke-linecap="round" opacity="0.85"/>
  </g>

  <!-- Classic emerald glass soda bottle -->
  <g>
    <rect x="23" y="42" width="12" height="4.2" rx="1.8" fill="#15803d"/>
    <rect x="23" y="42" width="6.5" height="2" rx="1" fill="#4ade80" opacity="0.55"/>
    <path d="M24.5 46.2h9v9.6C38.5 59.4 42 63.8 42 70.5V93a5.5 5.5 0 0 1-5.5 5.5h-15A5.5 5.5 0 0 1 16 93V70.5c0-6.7 3.5-11.1 8.5-14.7v-9.6z" fill="#16a34a"/>
    <!-- Bottle depth shading -->
    <path d="M31 46.2h2.5v9.6C38.5 59.4 42 63.8 42 70.5V93a5.5 5.5 0 0 1-5.5 5.5H31c3.5 0 5-2.5 5-6V71c0-6.5-2.2-10.8-5-14.5V46.2z" fill="#14532d" opacity="0.52"/>
    <!-- Glass specular highlight curves -->
    <path d="M20.2 70.5c0-4.2 1.8-7.4 4.8-9.6" stroke="#bbf7d0" stroke-width="2" stroke-linecap="round" opacity="0.72"/>
    <path d="M19.8 75v14.5" stroke="#bbf7d0" stroke-width="1.8" stroke-linecap="round" opacity="0.55"/>
    <!-- Vintage festive cream & crimson waist label -->
    <rect x="17.2" y="73" width="23.6" height="12.5" rx="1.5" fill="#fef3c7"/>
    <rect x="17.2" y="75" width="23.6" height="8.5" fill="#dc2626" opacity="0.16"/>
    <path d="M17.2 75h23.6M17.2 83.5h23.6" stroke="#dc2626" stroke-width="1.1"/>
    <path d="M29 76.2l2.4 3.1-2.4 3.1-2.4-3.1z" fill="#f59e0b"/>
    <circle cx="29" cy="79.3" r="1.1" fill="#fef3c7"/>
  </g>

  <!-- Sculpted foil-wrapped terracotta Anar (flowerpot fountain) -->
  <g>
    <!-- Flared clay base ring -->
    <ellipse cx="75" cy="94" rx="22.5" ry="5.2" fill="#9a3412"/>
    <path d="M52.5 91.5c0 3 10 5.5 22.5 5.5s22.5-2.5 22.5-5.5l-1.5 3.6c0 3.2-9.4 5.5-21 5.5s-21-2.3-21-5.5l-1.5-3.6z" fill="#7c2d12"/>
    <!-- Curved vermilion cone body -->
    <path d="M75 40c2.6 0 18.8 39 20.6 52.8-6 2.8-13.2 4.1-20.6 4.1s-14.6-1.3-20.6-4.1C56.2 79 72.4 40 75 40z" fill="#dc2626"/>
    <!-- Right-side 3D rounded shading -->
    <path d="M75 40c2.6 0 18.8 39 20.6 52.8-4.5 2.1-9.6 3.3-15 3.8 2.8-13.5-2-42-5.6-56.6z" fill="#991b1b" opacity="0.58"/>
    <!-- Soft left highlight streak -->
    <path d="M71.5 47.5c-4.8 11.5-9.8 28.5-12.5 41.5" stroke="#fca5a5" stroke-width="2" stroke-linecap="round" opacity="0.45"/>

    <!-- Ornate scalloped gold-foil bands -->
    <path d="M67.2 57.5q7.8 2.8 15.6 0" stroke="#facc15" stroke-width="3" stroke-linecap="round"/>
    <path d="M61.6 72q13.4 4.2 26.8 0" stroke="#facc15" stroke-width="3.2" stroke-linecap="round"/>
    <path d="M56.6 85.8q18.4 5 36.8 0" stroke="#facc15" stroke-width="3.2" stroke-linecap="round"/>

    <!-- Festive diamond jewel dots along middle foil zone -->
    <path d="M75 63l3.2 4.2-3.2 4.2-3.2-4.2z" fill="#fde047"/>
    <circle cx="75" cy="67.2" r="1.35" fill="#10b981"/>
    <path d="M66.2 77l2.8 3.6-2.8 3.6-2.8-3.6z" fill="#fde047"/>
    <circle cx="66.2" cy="80.6" r="1.2" fill="#fb7185"/>
    <path d="M75 78.2l3 3.9-3 3.9-3-3.9z" fill="#fde047"/>
    <circle cx="75" cy="82.1" r="1.25" fill="#0ea5e9"/>
    <path d="M83.8 77l2.8 3.6-2.8 3.6-2.8-3.6z" fill="#fde047"/>
    <circle cx="83.8" cy="80.6" r="1.2" fill="#10b981"/>

    <!-- Metallic gold collar & white tissue fuse plug -->
    <ellipse cx="75" cy="41.5" rx="4.6" ry="2.2" fill="#facc15"/>
    <path d="M71 41.5l.8-4.5h6.4l.8 4.5c-2.2 1.2-5.8 1.2-8 0z" fill="#fef3c7"/>
    <ellipse cx="75" cy="37" rx="3.2" ry="1.3" fill="#78350f"/>

    <!-- Pulsing ember tip ready to erupt -->
    <g class="diwali-anar-tip">
      <circle cx="75" cy="35.5" r="7.5" fill="#f59e0b" opacity="0.34"/>
      <circle cx="75" cy="35.5" r="3" fill="#fb923c"/>
      <circle cx="75" cy="35.5" r="1.4" fill="#fef9c3"/>
    </g>
  </g>

  <!-- Ornate 3/4-perspective coiled Chakri (ground spinner) -->
  <g>
    <!-- Crimson rolled outer side thickness -->
    <path d="M103 82v8.2c0 5.8 9.8 10.5 22 10.5s22-4.7 22-10.5V82h-44z" fill="#be123c"/>
    <path d="M103 85.2c0 5.8 9.8 10.5 22 10.5s22-4.7 22-10.5" stroke="#facc15" stroke-width="1.3" opacity="0.72"/>
    <!-- Emerald top foil disc -->
    <ellipse cx="125" cy="82" rx="22" ry="10.5" fill="#047857"/>
    <ellipse cx="125" cy="81.6" rx="20.2" ry="9.4" fill="#059669"/>
    <!-- Crisp concentric spiral coil bands -->
    <ellipse cx="125" cy="81.6" rx="16.8" ry="7.8" stroke="#fde047" stroke-width="1.8"/>
    <ellipse cx="125" cy="81.6" rx="12.8" ry="5.9" stroke="#ec4899" stroke-width="1.8"/>
    <ellipse cx="125" cy="81.6" rx="8.8" ry="4" stroke="#fb923c" stroke-width="1.6"/>
    <!-- Brass center cap with specular glint -->
    <ellipse cx="125" cy="81.5" rx="4.8" ry="2.4" fill="#facc15"/>
    <ellipse cx="124" cy="81" rx="2" ry="0.9" fill="#fef9c3"/>
    <!-- Curled side fuse & ember glint -->
    <path d="M146.5 85c4.5 1.5 7 4.2 5.5 7.5" stroke="#78350f" stroke-width="1.4" stroke-linecap="round"/>
    <circle cx="152" cy="92.8" r="1.4" fill="#fb923c"/>
  </g>

  <!-- Layered marigold (genda phool) blooms framing the base -->
  <g transform="translate(13 95)">
    <circle cx="0" cy="-4.5" r="3.4" fill="#ea580c"/><circle cx="4.3" cy="-1.4" r="3.4" fill="#ea580c"/><circle cx="2.7" cy="3.7" r="3.4" fill="#ea580c"/><circle cx="-2.7" cy="3.7" r="3.4" fill="#ea580c"/><circle cx="-4.3" cy="-1.4" r="3.4" fill="#ea580c"/>
    <circle cx="0" cy="0" r="4.4" fill="#f59e0b"/>
    <circle cx="0" cy="0" r="1.8" fill="#fde047"/>
  </g>
  <g transform="translate(49 95.5)">
    <circle cx="0" cy="-4.2" r="3.1" fill="#f59e0b"/><circle cx="4" cy="-1.3" r="3.1" fill="#f59e0b"/><circle cx="2.5" cy="3.4" r="3.1" fill="#f59e0b"/><circle cx="-2.5" cy="3.4" r="3.1" fill="#f59e0b"/><circle cx="-4" cy="-1.3" r="3.1" fill="#f59e0b"/>
    <circle cx="0" cy="0" r="4" fill="#fbbf24"/>
    <circle cx="0" cy="0" r="1.7" fill="#ea580c"/>
  </g>
  <g transform="translate(101 96)">
    <circle cx="0" cy="-3.9" r="3" fill="#ea580c"/><circle cx="3.7" cy="-1.2" r="3" fill="#ea580c"/><circle cx="2.3" cy="3.2" r="3" fill="#ea580c"/><circle cx="-2.3" cy="3.2" r="3" fill="#ea580c"/><circle cx="-3.7" cy="-1.2" r="3" fill="#ea580c"/>
    <circle cx="0" cy="0" r="3.8" fill="#f59e0b"/>
    <circle cx="0" cy="0" r="1.6" fill="#fde047"/>
  </g>
</svg>`;

function buildLadiPairs(): string {
  let out = "";
  for (let i = 0; i < 10; i++) {
    const x = 22 + i * 14.5;
    const topFill = i % 2 === 0 ? "#dc2626" : "#e11d48";
    const botFill = i % 2 === 0 ? "#e11d48" : "#dc2626";
    const tipX = x + 3;
    out += `
      <g>
        <rect x="${x}" y="4.5" width="4.4" height="9" rx="1.5" transform="rotate(-38 ${x + 2.2} 9)" fill="${topFill}"/>
        <path d="M${x - 1.5} 7.2l3.8-2.4" stroke="#facc15" stroke-width="1.3"/>
        <circle cx="${tipX}" cy="11.5" r="0.9" fill="#fef3c7"/>
        <rect x="${x + 1.5}" y="12.5" width="4.4" height="9" rx="1.5" transform="rotate(38 ${x + 3.7} 17)" fill="${botFill}"/>
        <path d="M${x + 2.6} 20.8l3.8-2.4" stroke="#facc15" stroke-width="1.3"/>
        <circle cx="${tipX + 0.6}" cy="14.2" r="0.9" fill="#fef3c7"/>
      </g>`;
  }
  return out;
}

export const ladiSvg = `
<svg viewBox="0 0 176 26" fill="none" aria-hidden="true">
  <!-- Soft floor shadow -->
  <ellipse class="diwali-shadow" cx="92" cy="22.5" rx="79" ry="2.8"/>

  <!-- Twisted jute spine cord -->
  <path d="M12 13Q90 11 168 13" stroke="#b0895a" stroke-width="2.2" stroke-linecap="round"/>
  <path d="M20 12.6h140" stroke="#7c5a32" stroke-width="1.1" stroke-dasharray="3 5" stroke-linecap="round"/>

  <!-- Curled ignited left fuse -->
  <path d="M12 13c-4.5 1-6.5 4.2-4 7.2" stroke="#78350f" stroke-width="1.4" stroke-linecap="round"/>
  <g class="diwali-ladi-ember">
    <circle cx="8" cy="20" r="4.4" fill="#f59e0b" opacity="0.35"/>
    <circle cx="8" cy="20" r="1.7" fill="#fb923c"/>
    <circle cx="8" cy="20" r="0.85" fill="#fef9c3"/>
  </g>

  <!-- 10 tightly braided herringbone pairs (20 miniature crackers) -->
  ${buildLadiPairs()}
</svg>`;

export const diyaSvg = `
<svg viewBox="0 0 54 46" fill="none" aria-hidden="true">
  <!-- Soft breathing radial candlelight halo behind the flame -->
  <g class="diwali-diya-halo">
    <circle cx="27" cy="14" r="19" fill="#f59e0b" opacity="0.18"/>
    <circle cx="27" cy="14" r="11" fill="#fde047" opacity="0.24"/>
  </g>

  <!-- Ground shadow & tiny marigold petals -->
  <ellipse class="diwali-shadow" cx="27" cy="42.5" rx="19" ry="3.2"/>
  <ellipse cx="9" cy="41.5" rx="2.8" ry="1.5" transform="rotate(-18 9 41.5)" fill="#f59e0b"/>
  <ellipse cx="45" cy="41.8" rx="2.6" ry="1.4" transform="rotate(20 45 41.8)" fill="#ea580c"/>

  <!-- Living 3-layer teardrop flame -->
  <g class="diwali-flame">
    <path d="M27 23c-6.2-5-6.6-12.5 0-19.5 6.6 7 6.2 14.5 0 19.5z" fill="#ea580c"/>
    <path d="M27 22c-4.3-3.6-4.6-9 0-14 4.6 5 4.3 10.4 0 14z" fill="#f59e0b"/>
    <path d="M27 21c-2.3-2-2.5-5.3 0-8.4 2.5 3.1 2.3 6.4 0 8.4z" fill="#fef08a"/>
    <ellipse cx="27" cy="17.8" rx="1.2" ry="2.2" fill="#fffdf5"/>
  </g>

  <!-- Braided cotton wick -->
  <path d="M27 26v-5" stroke="#292524" stroke-width="2" stroke-linecap="round"/>

  <!-- Sculpted pointed-spout terracotta clay bowl -->
  <path d="M6.5 25.5C8 35.8 16 41.5 27 41.5s19-5.7 20.5-16C42 22.8 34.8 21.8 27 21.8s-15 1-20.5 3.7z" fill="#c25222"/>
  <path d="M27 41.5c11 0 19-5.7 20.5-16-4.2 3-11.2 4.8-20.5 4.8S10.7 28.5 6.5 25.5C8 35.8 16 41.5 27 41.5z" fill="#8f3212" opacity="0.62"/>
  <!-- Left terracotta warm rim highlight -->
  <path d="M10.5 28.5c2.2 6 7 9.8 12.5 10.8" stroke="#e58958" stroke-width="1.4" stroke-linecap="round" opacity="0.5"/>

  <!-- Embossed gold lotus-petal trim along the bowl belly -->
  <path d="M11 30.8q4 3.4 8 0q4 3.4 8 0q4 3.4 8 0q4 3.4 8 0" stroke="#facc15" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round"/>
  <circle cx="15" cy="35" r="1.4" fill="#fde047"/>
  <circle cx="21" cy="37.4" r="1.4" fill="#fde047"/>
  <circle cx="27" cy="38.2" r="1.6" fill="#fef08a"/>
  <circle cx="33" cy="37.4" r="1.4" fill="#fde047"/>
  <circle cx="39" cy="35" r="1.4" fill="#fde047"/>

  <!-- Upper rim & warm oil pool -->
  <ellipse cx="27" cy="25.2" rx="20.2" ry="4.4" fill="#df763f"/>
  <ellipse cx="27" cy="25.2" rx="16.5" ry="3.1" fill="#3b1909"/>
  <ellipse cx="27" cy="25.5" rx="9.5" ry="1.8" fill="#f59e0b" opacity="0.38"/>
  <!-- Small pinched spout accent -->
  <path d="M24 21.8l3-2.6 3 2.6" fill="#df763f"/>
</svg>`;
