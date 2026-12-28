// What a heart looks like: blown up like a balloon, glossy, and lit from the
// top left whichever way it turns.
import { clamp, mix, smooth, TAU, type RGB, type Stage } from "../shared/draw";

interface Skin {
  /** Its color in the light, in the shade, and where light shines through. */
  base: RGB;
  deep: RGB;
  through: RGB;
  shine: number;
}

export const SKINS: readonly Skin[] = [
  // Cherry, rose, pink, blush and wine
  {
    base: [226, 22, 58],
    deep: [112, 2, 34],
    through: [255, 74, 84],
    shine: 1,
  },
  {
    base: [246, 62, 118],
    deep: [158, 10, 74],
    through: [255, 128, 150],
    shine: 0.95,
  },
  {
    base: [255, 132, 168],
    deep: [206, 54, 112],
    through: [255, 186, 196],
    shine: 0.9,
  },
  {
    base: [255, 190, 204],
    deep: [226, 112, 146],
    through: [255, 224, 222],
    shine: 0.9,
  },
  {
    base: [176, 10, 52],
    deep: [72, 0, 30],
    through: [232, 40, 70],
    shine: 1.05,
  },
];

type Point = readonly [x: number, y: number];

/** From the point, up the right side and down into the dip. */
const RIGHT: readonly (readonly [Point, Point, Point, Point])[] = [
  [
    [0, 0.93],
    [0.3, 0.68],
    [1, 0.28],
    [1, -0.3],
  ],
  [
    [1, -0.3],
    [1, -0.7],
    [0.74, -0.93],
    [0.47, -0.93],
  ],
  [
    [0.47, -0.93],
    [0.25, -0.93],
    [0.07, -0.8],
    [0, -0.56],
  ],
];

/** The outline of a heart, one unit from its middle to each side. */
const OUTLINE: readonly Point[] = (() => {
  const right = RIGHT.flatMap(([a, b, c, d]) =>
    Array.from({ length: 16 }, (_, i): Point => {
      const t = i / 16;
      const u = 1 - t;
      const on = (k: 0 | 1) =>
        u * u * u * a[k] +
        3 * u * u * t * b[k] +
        3 * u * t * t * c[k] +
        t * t * t * d[k];
      return [on(0), on(1)];
    }),
  );
  const left = right.slice(1).reverse();
  return [...right, [0, -0.56], ...left.map(([x, y]): Point => [-x, y])];
})();

/** Makes a path around a heart of this size. */
export function outline(c: CanvasRenderingContext2D, size: number): void {
  c.beginPath();
  for (const [x, y] of OUTLINE) c.lineTo(x * size, y * size);
  c.closePath();
}

/** How far inside the outline a spot is, and below 0 outside it. */
function depth(x: number, y: number): number {
  let near = 9;
  let odd = false;
  let [ax, ay] = OUTLINE.at(-1)!;
  for (const [bx, by] of OUTLINE) {
    const ex = bx - ax;
    const ey = by - ay;
    const t = clamp(((x - ax) * ex + (y - ay) * ey) / (ex * ex + ey * ey || 1));
    near = Math.min(near, Math.hypot(x - ax - ex * t, y - ay - ey * t));
    if (ay > y !== by > y && x < (ex * (y - ay)) / ey + ax) odd = !odd;
    [ax, ay] = [bx, by];
  }
  return odd ? near : -near;
}

/** Pixels across a picture of a heart, and how much of a heart they show. */
const N = 208;
const SMALL = 60;
const SIDE = 1.09;
const CELL = (2 * SIDE) / N;

/** Which way the skin faces in each pixel, and how far inside it is. */
interface Balloon {
  edge: Float32Array;
  x: Float32Array;
  y: Float32Array;
  z: Float32Array;
}

let balloon: Balloon | undefined;

/** A skin held at the outline, with air under it. */
function blowUp(): Balloon {
  const make = () => new Float32Array(N * N);
  const edge = make();
  const air = make();
  for (let j = 0; j < N; j++)
    for (let i = 0; i < N / 2; i++) {
      const d = depth((i + 0.5) * CELL - SIDE, (j + 0.5) * CELL - SIDE);
      edge[j * N + i] = edge[j * N + N - 1 - i] = d;
    }
  for (let q = 0; q < N * N; q++) air[q] = Math.max(0, edge[q]! * 0.3);
  const each = (visit: (q: number) => void) => {
    for (let j = 1; j < N - 1; j++)
      for (let q = j * N + 1; q < j * N + N - 1; q++) visit(q);
  };
  // It settles where the pull of the skin and the push of the air are equal.
  for (let k = 0; k < 170; k++)
    each((q) => {
      if (edge[q]! <= 0) return;
      const around = air[q - 1]! + air[q + 1]! + air[q - N]! + air[q + N]!;
      air[q]! += 1.93 * ((around + CELL * CELL) / 4 - air[q]!);
    });
  const height = (q: number) => Math.sqrt(Math.max(0, air[q]!)) * 1.5;
  const [x, y, z] = [make(), make(), make()];
  each((q) => {
    if (edge[q]! < -CELL * 1.5) return;
    const dx = (height(q - 1) - height(q + 1)) / (2 * CELL);
    const dy = (height(q - N) - height(q + N)) / (2 * CELL);
    const long = Math.hypot(dx, dy, 1);
    x[q] = dx / long;
    y[q] = dy / long;
    z[q] = 1 / long;
  });
  return { edge, x, y, z };
}

/** 1 between `a` and `b`, with soft ends. */
const band = (v: number, a: number, b: number, soft: number) =>
  smooth(a - soft, a + soft, v) * (1 - smooth(b - soft, b + soft, v));

const GLOSS: RGB = [255, 246, 246];

/** The color of skin that faces this way. */
function shine(skin: Skin, x: number, y: number, z: number, dark: boolean) {
  const { base, deep, through } = skin;
  const light = clamp((x * -0.46 + y * -0.6 + z * 0.65) * 0.62 + 0.38);
  const rim = (1 - z) ** 2.6;
  // Light that goes in at the top comes out on the far side.
  const far = clamp(x * 0.42 + y * 0.72 + 0.1) * (1 - z * 0.75);
  const glow = clamp(far * 0.8 + smooth(0.74, 1, light) * 0.38);
  const color = mix(mix(deep, base, smooth(0.06, 0.86, light)), through, glow);
  // It mirrors a window on the left, one farther off, a lamp and the sky.
  const rx = 2 * z * x;
  const ry = 2 * z * y;
  const wx = (rx + 0.57) * 0.94 + (ry + 0.62) * 0.34;
  const wy = (ry + 0.62) * 0.94 - (rx + 0.57) * 0.34;
  const mirrored =
    band(wx, -0.25, 0.25, 0.055) *
      band(wy, -0.16, 0.16, 0.05) *
      (0.79 + wy * 0.75) +
    band(rx, 0.7, 0.93, 0.07) * smooth(0.25, -0.35, ry) * 0.4 +
    (1 - smooth(0.04, 0.2, Math.hypot(rx - 0.5, ry - 0.62))) * 0.2 +
    smooth(-0.2, -1, ry) * 0.2 +
    rim * (dark ? 0.2 : 0.26);
  return mix(
    mix(color, GLOSS, clamp(mirrored * skin.shine)),
    through,
    clamp(ry - 0.25) * rim * 0.5,
  );
}

/** How many ways a heart is painted, turned a little more each time. */
const TURNS = 40;

/** What a heart is drawn from. The skin stretches by `sx` and `sy`. */
export interface Look {
  x: number;
  y: number;
  turn: number;
  skin: number;
  sx: number;
  sy: number;
  /** Below 1 when it isn't quite facing the visitor. */
  wide: number;
}

export interface Brush {
  /** Stamps a heart that is `size` from its middle to each side. */
  heart(c: CanvasRenderingContext2D, look: Look, size: number): void;
  shadow(c: CanvasRenderingContext2D, look: Look, size: number): void;
  /** Paints some more of them ahead of time. Call it after each frame. */
  rest(): void;
}

export function makeBrush(stage: Stage): Brush {
  const { dark } = stage;
  const { edge, x: nx, y: ny, z: nz } = (balloon ??= blowUp());

  const paint = (skin: number, turn: number, size: number) => {
    const { el, c } = stage.canvas(size, size, 1);
    const image = c.createImageData(size, size);
    const cos = Math.cos((turn / TURNS) * TAU);
    const sin = Math.sin((turn / TURNS) * TAU);
    const step = N / size;
    const cell = (i: number) => Math.min(N - 1, Math.floor((i + 0.5) * step));
    const bright = dark ? 0.94 : 1;
    for (let j = 0, o = 0; j < size; j++)
      for (let i = 0; i < size; i++, o += 4) {
        const q = cell(j) * N + cell(i);
        const cover = clamp(edge[q]! / (CELL * step * 1.5) + 0.5);
        if (!cover) continue;
        const [x, y] = [nx[q]!, ny[q]!];
        const color = shine(
          SKINS[skin]!,
          x * cos - y * sin,
          x * sin + y * cos,
          nz[q]!,
          dark,
        );
        for (let k = 0; k < 3; k++) image.data[o + k] = color[k]! * bright;
        image.data[o + 3] = 255 * cover;
      }
    c.putImageData(image, 0, 0);
    return el;
  };

  // They take a while to paint, so each frame gets one or a few small ones.
  const kept = new Map<number, HTMLCanvasElement>();
  const PER_FRAME = 8;
  let left = Infinity;
  const key = (skin: number, turn: number, small: boolean) =>
    (skin * TURNS + turn) * 2 + +small;
  const add = (skin: number, turn: number, small: boolean) => {
    const el = paint(skin, turn, small ? SMALL : N);
    kept.set(key(skin, turn, small), el);
    left -= small ? 1 : PER_FRAME;
    return el;
  };
  /** This one, or the nearest while there is no time to paint it. */
  const get = (skin: number, turn: number, small: boolean) => {
    const at = ((turn % TURNS) + TURNS) % TURNS;
    const mine = kept.get(key(skin, at, small));
    if (mine) return mine;
    if (left <= 0)
      for (let d = 1; d <= TURNS / 2; d++)
        for (const t of [at + d, at - d + TURNS]) {
          const near = kept.get(key(skin, t % TURNS, small));
          if (near) return near;
        }
    return add(skin, at, small);
  };
  // The upright ones first, since most hearts are.
  const ahead: [skin: number, turn: number, small: boolean][] = [];
  for (let d = 0; d <= TURNS / 2; d++)
    for (const small of [false, true])
      for (const skin of SKINS.keys())
        for (const turn of new Set([d, (TURNS - d) % TURNS]))
          ahead.push([skin, turn, small]);

  const shadow = stage.canvas(96, 96, 1);
  const image = shadow.c.createImageData(96, 96);
  for (let j = 0, o = 0; j < 96; j++)
    for (let i = 0; i < 96; i++, o += 4) {
      const d = depth((i / 48 - 1) * 1.5, (j / 48 - 1) * 1.5);
      image.data.set(dark ? [0, 0, 0] : [120, 14, 50], o);
      image.data[o + 3] = 255 * smooth(-0.42, 0.42, d) * (dark ? 0.5 : 0.24);
    }
  shadow.c.putImageData(image, 0, 0);

  const place = (
    c: CanvasRenderingContext2D,
    { x, y, turn, sx, sy, wide }: Look,
    drawIt: () => void,
  ) => {
    c.save();
    c.translate(x, y);
    c.transform(1 + sx, sy, sy, 1 - sx, 0, 0);
    c.rotate(turn);
    c.scale(wide, 1);
    drawIt();
    c.restore();
  };

  return {
    heart(c, look, size) {
      const at = (look.turn / TAU) * TURNS;
      const lower = Math.floor(at);
      const small = size < 14;
      const r = size * SIDE;
      place(c, look, () => {
        c.drawImage(get(look.skin, lower, small), -r, -r, r * 2, r * 2);
        // The next turn over it, so that the light glides
        const next = at - lower;
        if (next < 0.04) return;
        c.globalAlpha *= next;
        c.drawImage(get(look.skin, lower + 1, small), -r, -r, r * 2, r * 2);
      });
    },
    shadow(c, look, size) {
      const r = size * 1.5;
      const under = {
        ...look,
        x: look.x + size * 0.12,
        y: look.y + size * 0.3,
      };
      place(c, under, () => c.drawImage(shadow.el, -r, -r, r * 2, r * 2));
    },
    rest() {
      while (left > 0 && ahead.length) {
        const [skin, turn, small] = ahead.shift()!;
        if (!kept.has(key(skin, turn, small))) add(skin, turn, small);
      }
      left = PER_FRAME;
    },
  };
}
