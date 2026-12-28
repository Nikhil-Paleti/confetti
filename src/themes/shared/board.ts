import {
  clamp,
  noise,
  rgba,
  seeded,
  shade,
  TAU,
  type RGB,
  type Stage,
  type Surface,
} from "./draw";

export interface BoardOptions {
  /** Where its left edge goes. It always stays inside the window. */
  x?: number;
  /** Where its post stands, if not under the middle of the board. */
  stake?: number;
  /** How far the board is above the bottom of the window. */
  post?: number;
  /** In degrees. */
  tilt?: number;
  board?: RGB;
  edge?: RGB;
  ink?: string;
  /** The dark line under the letters. */
  lip?: string;
  /** Room on each side of the words. */
  pad?: number;
  size?: number;
  /** Where the post ends, above the bottom of the window. */
  foot?: number;
  /** The close button's colors, when they aren't the board's. */
  mark?: [board: RGB, edge: RGB];
  /** Paints on the wood, under the words. */
  under?(c: CanvasRenderingContext2D, w: number, h: number): void;
}

export interface Board {
  w: number;
  h: number;
  /** Its left, its top and its middle on the page. */
  x: number;
  y: number;
  cx: number;
  cy: number;
  /** Where its post stands. */
  stake: number;
  close: { x: number; y: number };
  /** The board itself, to paint more on. */
  art: Surface;
  /** From a spot on the board to one on the page. */
  page(x: number, y: number): { x: number; y: number };
  /** From a spot on the page to one on the board, if it is on it. */
  local(x: number, y: number): { x: number; y: number } | undefined;
  /** Draws it, and `over` on top, measured from the board's middle. */
  draw(
    c: CanvasRenderingContext2D,
    over?: (c: CanvasRenderingContext2D, w: number, h: number) => void,
  ): void;
}

const WOOD: RGB = [160, 98, 58];
const RIM: RGB = [185, 122, 78];
/** Room around the board for what a theme hangs over its edge. */
const MARGIN = 14;

export const font = (weight: number, size: number) =>
  `${weight} ${size}px "Google Sans Flex", system-ui, sans-serif`;

/** The round close button that every drawn theme has. */
export function closeMark(
  c: CanvasRenderingContext2D,
  x: number,
  y: number,
  board = WOOD,
  edge = RIM,
  ink = "#fff",
): void {
  c.fillStyle = rgba(board);
  c.strokeStyle = rgba(edge);
  c.lineWidth = 2;
  c.beginPath();
  c.arc(x, y, 9, 0, TAU);
  c.fill();
  c.stroke();
  c.strokeStyle = ink;
  c.lineWidth = 1.75;
  c.lineCap = "round";
  c.beginPath();
  c.moveTo(x - 3, y - 3);
  c.lineTo(x + 3, y + 3);
  c.moveTo(x + 3, y - 3);
  c.lineTo(x - 3, y + 3);
  c.stroke();
}

/** The grain of the wood, a little of it light and most of it dark. */
function grain(
  c: CanvasRenderingContext2D,
  w: number,
  h: number,
  seed: number,
): void {
  const r = seeded(seed);
  for (let i = 0; i < 34; i++) {
    const y = r() * h;
    const wave = r() * 3 + 0.6;
    const phase = r() * 6;
    c.strokeStyle =
      r() < 0.6
        ? `rgba(70,34,14,${0.05 + r() * 0.12})`
        : `rgba(255,214,170,${0.04 + r() * 0.07})`;
    c.lineWidth = 0.5 + r() * 1.1;
    c.beginPath();
    for (let x = 0; x <= w; x += 8)
      c.lineTo(
        x,
        y +
          Math.sin(x * 0.02 + phase) * wave +
          Math.sin(x * 0.055 + phase * 2) * wave * 0.3,
      );
    c.stroke();
  }
}

/** The wooden signpost of the drawn themes, with its greeting. */
export function makeBoard(
  stage: Stage,
  text: string,
  {
    stake,
    x,
    post = 34,
    tilt = -2,
    board = WOOD,
    edge = RIM,
    ink = "#fff",
    lip = "rgba(40,16,4,.45)",
    pad = 18,
    size = 1,
    foot = 0,
    mark = [board, edge],
    under,
  }: BoardOptions,
): Board {
  const letters = font(600, 15 * size);
  const measure = stage.canvas(1, 1).c;
  measure.font = letters;
  const w = Math.ceil(measure.measureText(text).width) + pad * 2;
  const h = Math.round(36 * size);

  const art = stage.canvas(w + MARGIN * 2, h + MARGIN * 2);
  const a = art.c;
  a.translate(MARGIN, MARGIN);
  a.fillStyle = rgba(edge);
  a.beginPath();
  a.roundRect(0, 0, w, h, 8);
  a.fill();
  a.save();
  a.beginPath();
  a.roundRect(2, 2, w - 4, h - 4, 6.5);
  a.clip();
  a.fillStyle = rgba(board);
  a.fillRect(0, 0, w, h);
  grain(a, w, h, text.length * 7 + 3);
  a.fillStyle = shade(
    a.createLinearGradient(0, 0, 0, h),
    [0, "rgba(255,230,200,.16)"],
    [0.25, "rgba(255,230,200,0)"],
    [1, "rgba(40,16,4,.2)"],
  );
  a.fillRect(0, 0, w, h);
  a.restore();
  under?.(a, w, h);
  a.font = letters;
  a.textAlign = "center";
  a.textBaseline = "alphabetic";
  const line = h / 2 + 5.4 * size;
  a.fillStyle = lip;
  a.fillText(text, w / 2, line + 1);
  a.fillStyle = ink;
  a.fillText(text, w / 2, line);

  const angle = (tilt * Math.PI) / 180;
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  const left = clamp(x ?? stake! - w / 2, 8, stage.W - w - 14);
  const top = stage.H - post - h;
  const cx = left + w / 2;
  const at = stake ?? cx;
  const cy = top + h / 2;
  const page = (lx: number, ly: number) => ({
    x: cx + (lx - w / 2) * cos - (ly - h / 2) * sin,
    y: cy + (lx - w / 2) * sin + (ly - h / 2) * cos,
  });

  return {
    w,
    h,
    x: left,
    y: top,
    cx,
    cy,
    stake: at,
    close: page(w - 2, 2),
    art,
    page,
    local(px, py) {
      const lx = (px - cx) * cos + (py - cy) * sin + w / 2;
      const ly = (py - cy) * cos - (px - cx) * sin + h / 2;
      return lx > 0 && ly > 0 && lx < w && ly < h
        ? { x: lx, y: ly }
        : undefined;
    },
    draw(c, over) {
      c.fillStyle = shade(
        c.createLinearGradient(at - 4, 0, at + 4, 0),
        [0, "#9c6238"],
        [0.35, "#8a5230"],
        [1, "#5f3518"],
      );
      const end = foot ? stage.H - foot : stage.H + 2;
      c.fillRect(at - 3.5, cy, 7, end - cy);
      c.save();
      c.translate(cx, cy);
      c.rotate(angle);
      c.shadowColor = "rgba(0,0,0,.28)";
      c.shadowBlur = 8 * stage.dpr;
      c.shadowOffsetY = 3 * stage.dpr;
      c.drawImage(
        art.el,
        -w / 2 - MARGIN,
        -h / 2 - MARGIN,
        w + MARGIN * 2,
        h + MARGIN * 2,
      );
      c.shadowColor = "transparent";
      over?.(c, w, h);
      closeMark(c, w / 2 - 2, 2 - h / 2, ...mark);
      c.restore();
    },
  };
}

/** A cap of snow along the top of a board this wide, for its `draw`. */
export function snowCap(
  stage: Stage,
  width: number,
): (c: CanvasRenderingContext2D, w: number, h: number) => void {
  const cap = stage.canvas(width + 8, 16);
  const { c } = cap;
  const q = seeded(5);
  c.fillStyle = shade(
    c.createLinearGradient(0, 0, 0, 12),
    [0, stage.dark ? "#e6eef8" : "#ffffff"],
    [1, stage.dark ? "#a9bdd6" : "#c3d5e6"],
  );
  c.beginPath();
  c.moveTo(2, 11);
  for (let x = 2; x <= width - 14; x += 3)
    c.lineTo(
      x,
      6.5 -
        3.6 *
          Math.sin(clamp((x - 2) / 14) * 1.57) *
          (0.75 + 0.35 * noise(x * 0.06, 3)),
    );
  c.quadraticCurveTo(width - 10, 8, width - 12, 11);
  for (let x = width - 14; x > 2; x -= 9)
    c.quadraticCurveTo(x - 4.5, 12 + q() * 2.6, x - 9, 10.6);
  c.fill();
  return (c, w, h) => c.drawImage(cap.el, -w / 2, -h / 2 - 8, cap.w, cap.h);
}
