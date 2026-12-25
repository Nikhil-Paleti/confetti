import type { Theme } from "..";
import { schedule } from "../schedule";
import baseCss from "../shared/base.css?raw";
import { watchDucking } from "../shared/duck";
import { startFireworks } from "../shared/fireworks";
import { createLayer } from "../shared/mount";
import { svgSignGroup } from "../shared/svgSign";
import themeCss from "./july-fourth.css?raw";

const COLORS = ["#dc2626", "#2563eb", "#60a5fa", "#f87171", "#f59e0b"];

const julySign = svgSignGroup({
  text: "Happy 4th of July!",
  bg: "#172554",
  border: "#dc2626",
  ink: "#fef9c3",
  post: "#2563eb",
  rightX: -8,
  topAccent: (x, y, w) =>
    `<path fill="#dc2626" d="M${x + 6} ${y}h${w - 12}" stroke="#dc2626" stroke-width="2.6" stroke-linecap="round"/>`,
});

// Four rounded summer friends: star-hat eagle chick, bear (holding the striped
// 4th of July sign), bandana puppy, and sparkler fox.
const characters = `
<b><svg viewBox="0 -8 64 80" fill="none">
  <rect fill="#1d4ed8" x="19" y="-6" width="26" height="16" rx="3"/>
  <path d="M24 -6v16M32 -6v16M40 -6v16" stroke="#ffffff" stroke-width="3.2"/>
  <rect fill="#dc2626" x="14" y="8" width="36" height="5" rx="2.5"/>
  <path fill="#78350f" d="M32 39c14 0 21 11 21 33H11c0-22 7-33 21-33z"/>
  <circle fill="#f8fafc" cx="32" cy="27" r="16"/>
  <path fill="#f8fafc" d="M20 37l6 7 6-5 6 5 6-7z"/>
  <path class="eyes" d="M24 25h0M40 25h0" stroke="#1d2433" stroke-width="4.4" stroke-linecap="round"/>
  <path fill="#f59e0b" d="M28 29h8q2 0 1 2l-4 5q-1 1-2 0l-4-5q-1-2 1-2z"/>
</svg></b>
<b><svg viewBox="-4 -6 72 78" fill="none">
  ${julySign}
  <path d="M16 14h0M48 14h0" stroke="#a0673a" stroke-width="14" stroke-linecap="round"/>
  <path fill="#a0673a" d="M32 38c14 0 21 13 21 34H11c0-21 7-34 21-34z"/>
  <rect fill="#a0673a" x="10" y="8" width="44" height="35" rx="17"/>
  <ellipse fill="#f7dec0" cx="32" cy="32" rx="10" ry="8"/>
  <path d="M12 46 -6 44" stroke="#a0673a" stroke-width="8.5" stroke-linecap="round"/>
  <path class="eyes" d="M22 25h0M42 25h0" stroke="#1d2433" stroke-width="4.6" stroke-linecap="round"/>
  <path d="M30.5 29.5h3" stroke="#1d2433" stroke-width="5" stroke-linecap="round"/>
  <path d="M20.5 45.5h23" stroke="#2563eb" stroke-width="8.5" stroke-linecap="round"/>
  <circle fill="#fef08a" cx="32" cy="57" r="5"/>
</svg></b>
<b class="left"><svg viewBox="0 0 64 72" fill="none">
  <ellipse fill="#b4733e" cx="12" cy="30" rx="8" ry="15" transform="rotate(12 12 30)"/>
  <ellipse fill="#b4733e" cx="52" cy="30" rx="8" ry="15" transform="rotate(-12 52 30)"/>
  <path fill="#f5ede3" d="M32 41c14 0 21 11 21 31H11c0-20 7-31 21-31z"/>
  <rect fill="#f5ede3" x="13" y="13" width="38" height="32" rx="16"/>
  <path class="eyes" d="M24 28h0M40 28h0" stroke="#1d2433" stroke-width="4.4" stroke-linecap="round"/>
  <ellipse fill="#1d2433" cx="32" cy="34" rx="3.2" ry="2.4"/>
  <polygon fill="#dc2626" points="19,45 45,45 32,60"/>
</svg></b>
<b class="left"><svg viewBox="-3.5 -8 71 80" fill="none">
  <path fill="#fb8a00" d="M42 70c-4-10 2-14 6-19q6 8 14 6-1 9-9 14-5 1-11-1zM30 40c12 0 18 12 18 32H12c0-20 6-32 18-32z"/>
  <path fill="#fff" d="M48 51c3-4 3-8 6-8 6 0 9 8 8 14q-8 2-14-6zM30 46c6 0 8 8 8 15s-3 11-8 11-8-4-8-11 2-15 8-15zM10 24h40v7q-7 11-20 11T10 31z"/>
  <path fill="#fb8a00" d="M9 8q1-3 4-1.5L22 13q8-2 16 0l9-6.5Q50 5 51 8q4 14-1 23.5-12-4.5-20 5-8-9.5-20-5Q5 22 9 8z"/>
  <path class="eyes" d="M21 27h0M39 27h0" stroke="#1d2433" stroke-width="4.6" stroke-linecap="round"/>
  <ellipse fill="#1d2433" cx="30" cy="36.5" rx="3" ry="2.4"/>
  <path d="M20 45h20M22 46v10" stroke="#dc2626" stroke-width="8" stroke-linecap="round"/>
</svg></b>`;

function start(): () => void {
  const stage = createLayer("confetti-stage");
  const glow = document.createElement("div");
  glow.className = "confetti-july4-glow";
  stage.append(glow);

  const fw = startFireworks({
    colors: COLORS,
    intervalMs: 2100,
    fireflies: true,
  });
  const cast = createLayer("confetti-cast");
  cast.insertAdjacentHTML("beforeend", characters);
  document.body.append(stage, fw.canvas, cast);

  const stopDuck = watchDucking(() => cast.querySelectorAll("b"));
  return () => {
    stopDuck();
    fw.stop();
    stage.remove();
    cast.remove();
  };
}

export const julyFourth: Theme = {
  id: "july-fourth",
  name: "Fourth of July",
  greeting: "Happy 4th of July!",
  when: "Jul 4",
  accent: "#2563eb",
  runsOn: schedule.julyFourth,
  css: `${baseCss}\n${themeCss}`,
  start,
};
