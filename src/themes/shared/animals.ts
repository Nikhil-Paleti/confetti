/** One of the characters at the bottom of the window, without its arms. */
export interface Animal {
  /** Its viewBox, 64 wide or more. A wider one makes it smaller. */
  box: string;
  art: string;
}

export const penguin: Animal = {
  box: "-6 -14 76 86",
  art: `
  <path fill="#2f74fa" d="M32 8c13 0 21 9 21 23v21c0 13-8 20-21 20s-21-7-21-20V31C11 17 19 8 32 8z"/>
  <path fill="#fff" d="M32 25c3-5 14-5 14 5 0 5-2 7-2 13v9c0 10-5 14-12 14s-12-4-12-14v-9c0-6-2-8-2-13 0-10 11-10 14-5z"/>
  <path class="eyes" d="M25 29h0M39 29h0" stroke="#1d2433" stroke-width="4.6" stroke-linecap="round"/>
  <path fill="#fb8a00" d="M28 33h8q2 0 1 1.6l-3.8 4.4q-1.2 1.2-2.4 0L27 34.6Q26 33 28 33z"/>
  <path d="M11 25C11 1 53 1 53 25" stroke="#ff4f87" stroke-width="5"/>
  <path d="M10.5 24.5v5M53.5 24.5v5" stroke="#ff4f87" stroke-width="9" stroke-linecap="round"/>`,
};

export const fox: Animal = {
  box: "-3.5 -8 71 80",
  art: `
  <path fill="#fb8a00" d="M42 70c-4-10 2-14 6-19q6 8 14 6-1 9-9 14-5 1-11-1zM30 40c12 0 18 12 18 32H12c0-20 6-32 18-32z"/>
  <path fill="#fff" d="M48 51c3-4 3-8 6-8 6 0 9 8 8 14q-8 2-14-6zM30 46c6 0 8 8 8 15s-3 11-8 11-8-4-8-11 2-15 8-15zM10 24h40v7q-7 11-20 11T10 31z"/>
  <path fill="#fb8a00" d="M9 8q1-3 4-1.5L22 13q8-2 16 0l9-6.5Q50 5 51 8q4 14-1 23.5-12-4.5-20 5-8-9.5-20-5Q5 22 9 8z"/>
  <path class="eyes" d="M21 27h0M39 27h0" stroke="#1d2433" stroke-width="4.6" stroke-linecap="round"/>
  <ellipse fill="#1d2433" cx="30" cy="36.5" rx="3" ry="2.4"/>
  <path d="M20 45h20M22 46v10" stroke="#00a5c6" stroke-width="8" stroke-linecap="round"/>`,
};

export const bear: Animal = {
  box: "0 0 64 72",
  art: `
  <path d="M16 14h0M48 14h0" stroke="#cbdcf8" stroke-width="14" stroke-linecap="round"/>
  <path fill="#cbdcf8" d="M32 38c14 0 21 13 21 34H11c0-21 7-34 21-34z"/>
  <rect fill="#cbdcf8" x="10" y="8" width="44" height="35" rx="17"/>
  <ellipse fill="#fff" cx="32" cy="32" rx="10" ry="8"/>
  <path class="eyes" d="M22 25h0M42 25h0" stroke="#1d2433" stroke-width="4.6" stroke-linecap="round"/>
  <path d="M30.5 29.5h3" stroke="#1d2433" stroke-width="5" stroke-linecap="round"/>
  <path d="M20.5 45.5h23M41.5 46v11.5" stroke="#119d58" stroke-width="9" stroke-linecap="round"/>`,
};

export const bunny: Animal = {
  box: "0 -14 64 86",
  art: `
  <path d="M23 16 20-5M41 16l3-21" stroke="#ffb3c9" stroke-width="12" stroke-linecap="round"/>
  <path d="M22.5 12 20.3-4M41.5 12l2.2-16" stroke="#ff7ba3" stroke-width="4.6" stroke-linecap="round"/>
  <path fill="#ffb3c9" d="M32 38c14 0 21 13 21 34H11c0-21 7-34 21-34z"/>
  <path fill="#fff" d="M32 52c7 0 10 8 10 20H22c0-12 3-20 10-20z"/>
  <rect fill="#ffb3c9" x="10" y="9" width="44" height="35" rx="17"/>
  <ellipse fill="#fff" cx="32" cy="34" rx="9" ry="6.5"/>
  <path d="M17 33.5h0M47 33.5h0" stroke="#ff7ba3" stroke-width="6" stroke-linecap="round"/>
  <path class="eyes" d="M22 26h0M42 26h0" stroke="#1d2433" stroke-width="4.6" stroke-linecap="round"/>
  <path fill="#e23d74" d="M29.8 30h4.4q1.6 0 .7 1.3l-2 2.3q-.9.9-1.8 0l-2-2.3q-.9-1.3.7-1.3z"/>
  <path d="M20.5 46h23M22.5 46.5v11.5" stroke="#ffb800" stroke-width="9" stroke-linecap="round"/>`,
};

/** Draws one, with what is behind it and in front of it, such as its arms. */
export function draw({ box, art }: Animal, behind = "", front = ""): string {
  return `<svg viewBox="${box}" fill="none">${behind}${art}${front}</svg>`;
}
