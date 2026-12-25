export interface SignSpec {
  /** Exact greeting text (e.g. "Happy Diwali!"). */
  text: string;
  /** Sign board background color. */
  bg: string;
  /** Sign board border stroke color. */
  border: string;
  /** Lettering color. */
  ink: string;
  /** Wooden/festive post color. */
  post: string;
  /** Optional small top decoration SVG markup positioned relative to board. */
  topAccent?: (boardX: number, boardY: number, boardW: number) => string;
  /** Optional subtle tilt in degrees (default -2.4). */
  tilt?: number;
  /** X anchor on the right side of the sign board (default -6, extending left of character #2). */
  rightX?: number;
}

/**
 * Generates an inline SVG group for a hand-crafted wooden/festive signpost
 * held in the inner-right character's paw/wing, extending cleanly to the left
 * into open space so it never collides with the corner character or viewport edge.
 */
export function svgSignGroup({
  text,
  bg,
  border,
  ink,
  post,
  topAccent,
  tilt = -2.4,
  rightX = -6,
}: SignSpec): string {
  const boardW = Math.max(82, Math.round(text.length * 6.2 + 22));
  const boardX = rightX - boardW;
  const boardY = 18;
  const boardH = 22;
  const cx = boardX + boardW / 2;

  return `<g transform="rotate(${tilt} ${cx} ${boardY + boardH})">
    <rect fill="${post}" x="${cx - 2.6}" y="${boardY + boardH - 2}" width="5.2" height="44" rx="2.5"/>
    <rect fill="${bg}" stroke="${border}" stroke-width="2.4" x="${boardX}" y="${boardY}" width="${boardW}" height="${boardH}" rx="6.5"/>
    ${topAccent ? topAccent(boardX, boardY, boardW) : ""}
    <text class="confetti-sign" x="${cx}" y="${boardY + 14.5}" fill="${ink}" font-family="system-ui,-apple-system,sans-serif" font-size="9.2" font-weight="700" text-anchor="middle">${text}</text>
  </g>`;
}
