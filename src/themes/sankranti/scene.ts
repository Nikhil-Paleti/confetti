// Paper kites in the margins, flown by the wind from the mouse.
import { makeBoard } from "../shared/board";
import { clamp, rgba, type RGB, type Stage } from "../shared/draw";
import type { Scene } from "../shared/scene";
import {
  blow,
  fling,
  fly,
  lift,
  makeKite,
  onKite,
  type Kite,
  type Spot,
} from "./kite";

interface Paper {
  light: readonly [RGB, RGB];
  dark: readonly [RGB, RGB];
  tail: RGB;
}

const SAFFRON: Paper = {
  light: [
    [234, 88, 12],
    [245, 158, 11],
  ],
  dark: [
    [251, 146, 60],
    [253, 224, 71],
  ],
  tail: [249, 115, 22],
};
const MAGENTA: Paper = {
  light: [
    [219, 39, 119],
    [244, 114, 182],
  ],
  dark: [
    [244, 114, 182],
    [251, 207, 232],
  ],
  tail: [236, 72, 153],
};
const TEAL: Paper = {
  light: [
    [13, 148, 136],
    [45, 212, 191],
  ],
  dark: [
    [45, 212, 191],
    [153, 246, 228],
  ],
  tail: [20, 184, 166],
};
const CRIMSON: Paper = {
  light: [
    [190, 18, 60],
    [245, 158, 11],
  ],
  dark: [
    [251, 113, 133],
    [252, 211, 77],
  ],
  tail: [244, 63, 94],
};
const COBALT: Paper = {
  light: [
    [29, 78, 216],
    [56, 189, 248],
  ],
  dark: [
    [96, 165, 250],
    [186, 230, 253],
  ],
  tail: [56, 189, 248],
};

/**
 * Where each kite flies and where its string is tied, from 0 to 1 across the
 * window, and `low` for windows without margins, where the page's text is.
 */
const PLACES = [
  { paper: SAFFRON, x: 0.05, y: 0.36, low: 0.67, peg: 0.024, size: 19 },
  { paper: TEAL, x: 0.112, y: 0.64, low: 0.82, peg: 0.078, size: 16 },
  { paper: MAGENTA, x: 0.835, y: 0.58, low: 0.74, peg: 0.775, size: 17 },
  { paper: COBALT, x: 0.892, y: 0.3, low: 0.64, peg: 0.812, size: 20 },
  { paper: CRIMSON, x: 0.957, y: 0.5, low: 0.84, peg: 0.975, size: 15 },
] as const;

/** The paper, its two folds, its spars and its little paper tail. */
function drawPaper(
  c: CanvasRenderingContext2D,
  s: number,
  { light, dark }: Paper,
  night: boolean,
): void {
  const [p1, p2] = night ? dark : light;
  const shape = (color: string, ...points: [x: number, y: number][]) => {
    c.fillStyle = color;
    c.beginPath();
    for (const [x, y] of points) c.lineTo(x * s, y * s);
    c.closePath();
    c.fill();
  };
  shape(rgba(p2), [0, 0.9], [-0.34, 1.38], [0.34, 1.38]);
  shape(rgba(p1), [0, -1], [0.92, 0], [0, 1], [-0.92, 0]);
  shape(rgba(p2, night ? 0.68 : 0.58), [0, -1], [0.92, 0], [0, 0.16]);
  shape(rgba(p2, night ? 0.35 : 0.32), [-0.92, 0], [0, 0.16], [0, 1]);
  c.strokeStyle = "rgba(255,255,255,.8)";
  c.lineWidth = Math.max(0.6, s * 0.055);
  c.lineCap = "round";
  c.beginPath();
  c.moveTo(0, -s * 0.96);
  c.lineTo(0, s * 0.96);
  c.moveTo(-s * 0.88, 0);
  c.quadraticCurveTo(0, -s * 0.44, s * 0.88, 0);
  c.stroke();
}

/** A soft line through all of these. */
function trace(c: CanvasRenderingContext2D, knots: readonly Spot[]): void {
  c.beginPath();
  c.moveTo(knots[0]!.x, knots[0]!.y);
  for (let i = 1; i < knots.length - 1; i++) {
    const a = knots[i]!;
    const b = knots[i + 1]!;
    c.quadraticCurveTo(a.x, a.y, (a.x + b.x) / 2, (a.y + b.y) / 2);
  }
  c.lineTo(knots.at(-1)!.x, knots.at(-1)!.y);
  c.stroke();
}

export function kites(S: Stage): Scene {
  const { W, H, dark, phone } = S;
  const narrow = W < 1000;
  const sky = { w: W, h: H };
  const big = phone ? 1 : 1.3;
  const flock = PLACES.map((p, i) => {
    const size = p.size * big;
    // Without margins, all of them keep to the edges.
    const x = narrow ? Math.round(p.x) * W : p.x * W;
    const room = size * (narrow ? 1.2 : 1.6);
    const home = { x: clamp(x, room, W - room), y: (narrow ? p.low : p.y) * H };
    return {
      paper: p.paper,
      kite: makeKite(size, home, { x: p.peg * W, y: H + 4 }, i * 1.37),
    };
  });
  const sign = makeBoard(S, "Happy Sankranti!", {
    x: phone ? W : W * 0.945 - 176,
    post: phone ? 26 : 36,
    tilt: -2,
    board: [170, 62, 28],
    edge: [244, 176, 62],
    ink: "#fff3d6",
    pad: 34,
    // A kite at each end of the wood
    under(c, w, h) {
      for (const [x, turn, paper] of [
        [19, -0.35, SAFFRON],
        [w - 19, 0.35, TEAL],
      ] as const) {
        c.save();
        c.translate(x, h / 2 - 1);
        c.rotate(turn);
        drawPaper(c, 8.5, paper, true);
        c.restore();
      }
    },
  });

  let now = 0;
  let mouse: Spot | undefined;
  let before: Spot | undefined;
  let held: { kite: Kite; dx: number; dy: number } | undefined;
  // How fast the hand moves, as felt by what it holds
  let handX = 0;
  let handY = 0;

  /** The kite here, with room for a finger around it. */
  const at = (x: number, y: number) =>
    flock
      .map(({ kite }) => {
        const mid = onKite(kite, 0, 0.2);
        return { kite, far: Math.hypot(mid.x - x, mid.y - y) };
      })
      .filter(({ kite, far }) => far < kite.size * 1.1 + (phone ? 16 : 8))
      .sort((a, b) => a.far - b.far)[0]?.kite;

  const step = () => {
    now += 1 / 60;
    const dx = mouse && before ? mouse.x - before.x : 0;
    const dy = mouse && before ? mouse.y - before.y : 0;
    before = mouse && { ...mouse };
    handX += (dx * 60 - handX) * 0.25;
    handY += (dy * 60 - handY) * 0.25;
    for (const { kite } of flock) {
      const mine = held?.kite === kite && mouse;
      if (mouse && !mine) blow(kite, now, mouse.x, mouse.y, dx, dy);
      fly(
        kite,
        now,
        sky,
        mine ? { x: mine.x + held!.dx, y: mine.y + held!.dy } : undefined,
      );
    }
  };
  // They are in the air already when the page opens.
  for (let i = 0; i < 90; i++) step();

  const string = dark ? "rgba(226,232,240,.42)" : "rgba(51,65,85,.42)";
  const draw = (
    c: CanvasRenderingContext2D,
    { kite: k, paper }: (typeof flock)[number],
  ) => {
    c.lineCap = "round";
    c.lineJoin = "round";
    c.strokeStyle = string;
    c.lineWidth = 1.1;
    trace(c, k.string);
    c.strokeStyle = rgba(paper.tail, dark ? 0.8 : 0.72);
    c.lineWidth = k.size * 0.1;
    trace(c, k.tail);
    c.fillStyle = rgba((dark ? paper.dark : paper.light)[1], 0.9);
    for (const i of [3, 6]) {
      const n = k.tail[i]!;
      const m = k.tail[i + 1]!;
      c.save();
      c.translate(n.x, n.y);
      c.rotate(Math.atan2(m.y - n.y, m.x - n.x));
      const s = k.size * 0.2;
      // A bow, across the tail
      c.beginPath();
      c.moveTo(-s * 0.7, -s);
      c.lineTo(s * 0.7, -s);
      c.lineTo(-s * 0.7, s);
      c.lineTo(s * 0.7, s);
      c.fill();
      c.restore();
    }
    c.save();
    c.translate(k.x, k.y);
    c.rotate(k.turn);
    // It gets narrower as it banks.
    c.transform(1 - Math.abs(k.bank) * 0.34, k.bank * 0.12, 0, 1, 0, 0);
    drawPaper(c, k.size, paper, dark);
    c.restore();
  };

  const drop = () => {
    if (held) fling(held.kite, handX, handY);
    held = undefined;
  };

  return {
    close: sign.close,
    step,
    pose() {},
    move(x, y) {
      mouse = { x, y };
    },
    down(x, y) {
      const kite = at(x, y);
      if (kite) {
        // On a phone it flies above the finger, where it can be seen.
        held = { kite, dx: kite.x - x, dy: kite.y - y - (phone ? 40 : 0) };
        return;
      }
      const reach = Math.max(420, W * 0.75);
      for (const { kite } of flock) lift(kite, now, x, y, reach);
    },
    up: drop,
    leave() {
      drop();
      mouse = undefined;
    },
    hand: (x, y) => (held ? "grabbing" : at(x, y) ? "grab" : false),
    holds: (x, y) => !!at(x, y),
    draw(c) {
      for (const one of flock) draw(c, one);
      // In front, so it can always be read
      sign.draw(c);
    },
  };
}
