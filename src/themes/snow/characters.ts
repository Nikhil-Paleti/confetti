import { bear, draw, fox, penguin, type Animal } from "../shared/animals";

const snowman: Animal = {
  box: "0 0 64 72",
  art: `
  <path d="M15 50 5 41M49 50l10-9" stroke="#a0673a" stroke-width="3.4" stroke-linecap="round"/>
  <path d="M32 53h0" stroke="#cbdcf8" stroke-width="40" stroke-linecap="round"/>
  <circle fill="#cbdcf8" cx="32" cy="27" r="15"/>
  <path d="M22.5 42.5h19M40.5 43v11.5" stroke="#fb8a00" stroke-width="9" stroke-linecap="round"/>
  <path class="eyes" d="M26 26h0M38 26h0" stroke="#1d2433" stroke-width="4.6" stroke-linecap="round"/>
  <path fill="#e9363d" d="M30 32q0-2 2-1.8l11 1.5q1.6.8 0 1.6l-11 1.2q-2 .2-2-1.6z"/>
  <path fill="#8351f6" d="M18 18a14 13 0 0 1 28 0z"/>
  <path d="M18.5 18.5h27" stroke="#8351f6" stroke-width="7" stroke-linecap="round"/>
  <circle fill="#ff4f87" cx="32" cy="4" r="4.5"/>`,
};

const wings = `<path d="M11 41 7 53M53 41l4 12" stroke="#1f58cc" stroke-width="11" stroke-linecap="round"/>`;

// Who stands in the pile: two on the right and two on the left.
export const characters = `
<b>${draw(snowman)}</b>
<b>${draw(penguin, wings)}</b>
<b class="left">${draw(fox)}</b>
<b class="left">${draw(bear)}</b>`;
