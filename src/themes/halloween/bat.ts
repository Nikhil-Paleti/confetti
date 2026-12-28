// One bat in flight: a small skeleton in three dimensions with skin between
// its fingers. A unit is about the length of its body.
import {
  TAU,
  clamp,
  lerp,
  mix,
  rgba,
  seeded,
  shade,
  type RGB,
} from "../shared/draw";

/** Forward, to its left, and up. On the page: right, down, and nearer. */
type Point = [number, number, number];
type Flat = readonly [along: number, forward: number];

/** Black ink on a light page, and moonlight along the edges on a dark one. */
const INK = {
  skin: [
    [28, 20, 44],
    [66, 52, 90],
  ] as [RGB, RGB],
  thin: [128, 98, 140] as RGB,
  bone: "rgb(18,11,30)",
  fur: "rgb(22,14,32)",
  hair: [
    [14, 8, 22],
    [96, 78, 108],
  ] as [RGB, RGB],
  ear: "rgb(96,62,84)",
  eye: "rgb(240,190,120)",
  rim: "",
  light: [-0.4, -0.75, 0.52] as Point,
};
const MOON: typeof INK = {
  skin: [
    [30, 34, 62],
    [78, 88, 138],
  ],
  thin: [142, 154, 212],
  bone: "rgb(18,20,38)",
  fur: "rgb(26,26,44)",
  hair: [
    [20, 20, 36],
    [140, 152, 200],
  ],
  ear: "rgb(92,78,112)",
  eye: "rgb(255,214,140)",
  rim: "rgba(214,226,255,.95)",
  light: [0.42, -0.78, 0.46],
};

const at = (a: Point, b: Point, t = 0.5): Point => [
  lerp(a[0], b[0], t),
  lerp(a[1], b[1], t),
  lerp(a[2], b[2], t),
];

/**
 * Where a wing's joints and finger tips are at `beat`, from 0 to 1. It cups
 * the air on the way down, and folds up on the way back.
 */
function wing(beat: number) {
  const w = beat < 0.55 ? beat / 1.1 : 0.5 + (beat - 0.55) / 0.9;
  const up = Math.cos(TAU * w);
  const down = Math.sin(TAU * w);
  const rise = 0.16 + up * (up > 0 ? 0.8 : 0.69);
  const open = w > 0.5 ? 1 - 0.66 * (-down) ** 1.3 : 1;
  const bend = down * (down > 0 ? 0.42 : 0.85);
  const cup = Math.max(0, down) * 0.13;
  const wrist = lerp(0.6, 1.02, open);
  const point = (wide: Flat, folded: Flat, lift = 0): Point => {
    const along = lerp(folded[0], wide[0], open);
    const inner = Math.min(along, wrist);
    const outer = along - inner;
    return [
      0.2 + lerp(folded[1], wide[1], open) - 0.16 * up * along,
      0.12 + inner * Math.cos(rise) + outer * Math.cos(rise + bend),
      0.07 + inner * Math.sin(rise) + outer * Math.sin(rise + bend) + lift,
    ];
  };
  // Each finger has a joint and a tip
  return {
    shoulder: point([0, 0], [0, 0]),
    elbow: point([0.42, -0.2], [0.36, -0.36]),
    wrist: point([1.02, 0.2], [0.6, 0.2]),
    thumb: point([1.1, 0.42], [0.68, 0.42], -0.05),
    j1: point([1.66, 0.2], [0.8, -0.1]),
    t1: point([1.98, 0.02], [0.92, -0.36]),
    j2: point([1.72, 0.12], [0.8, -0.2], cup / 2),
    t2: point([2.42, -0.44], [1.02, -0.92]),
    j3: point([1.5, -0.26], [0.72, -0.4], cup),
    t3: point([1.72, -0.98], [0.8, -1.1]),
    j4: point([1.16, -0.36], [0.6, -0.42], cup),
    t4: point([1, -1.1], [0.52, -1.12]),
    ankle: [-0.86, 0.2, -0.05 * up] as Point,
    hip: [-0.5, 0.1, 0.02] as Point,
  };
}

/** Down its back: how far along, how high, and how thick it is there. */
const SPINE: readonly Point[] = [
  [-0.62, 0.02, 0.1],
  [-0.4, 0.02, 0.165],
  [-0.1, 0.03, 0.215],
  [0.16, 0.05, 0.22],
  [0.36, 0.07, 0.17],
  [0.52, 0.1, 0.15],
  [0.62, 0.09, 0.125],
  [0.74, 0.06, 0.075],
];

/**
 * Draws a bat at 0, 0 with `u` pixels to a unit. A `yaw` of 0 heads right, a
 * quarter turn comes at you, and a half turn heads left. `tilt` is how far
 * above or below you it is.
 */
export function drawBat(
  c: CanvasRenderingContext2D,
  u: number,
  { beat, yaw, tilt }: { beat: number; yaw: number; tilt: number },
  dark: boolean,
): void {
  const K = dark ? MOON : INK;
  const [lx, ly, lz] = K.light;
  const see = ([x, y, z]: Point): Point => {
    const far = x * Math.sin(yaw) + y * Math.cos(yaw);
    return [
      (x * Math.cos(yaw) - y * Math.sin(yaw)) * u,
      (far * Math.sin(tilt) - z * Math.cos(tilt)) * u,
      (far * Math.cos(tilt) + z * Math.sin(tilt)) * u,
    ];
  };
  const move = (p: Point) => c.moveTo(p[0], p[1]);
  const line = (p: Point) => c.lineTo(p[0], p[1]);
  const curve = (k: Point, p: Point) =>
    c.quadraticCurveTo(k[0], k[1], p[0], p[1]);
  /** The edge between two tips, which hangs back toward `to`. */
  const slack = (a: Point, b: Point, to: Point, d: number) =>
    curve(at(at(a, b), to, d), b);
  const bone = (width: number, ...p: Point[]) => {
    c.lineWidth = Math.max(0.6, width * u);
    c.beginPath();
    move(p[0]!);
    if (p[2]) curve(p[1]!, p[2]);
    else line(p[1]!);
    c.stroke();
  };
  /** Skin over three corners. It lets light through toward `edge`. */
  const skin = (
    a: Point,
    b: Point,
    d: Point,
    edge: Point,
    path: () => void,
  ) => {
    const [p, q] = [b, d].map((e) => e.map((v, i) => v - a[i]!)) as [
      Point,
      Point,
    ];
    const n = [
      p[1] * q[2] - p[2] * q[1],
      p[2] * q[0] - p[0] * q[2],
      p[0] * q[1] - p[1] * q[0],
    ] as const;
    const lit =
      Math.abs(n[0] * lx + n[1] * ly + n[2] * lz) / (Math.hypot(...n) || 1);
    const color = mix(...K.skin, clamp(lit * 1.15 - 0.1));
    c.fillStyle = shade(
      c.createLinearGradient(a[0], a[1], edge[0], edge[1]),
      [0, rgba(color, 0.97)],
      [1, rgba(mix(color, K.thin, 0.75), 0.86)],
    );
    c.beginPath();
    move(a);
    path();
    c.closePath();
    c.fill();
  };

  const pose = wing(beat);
  const [left, right] = [1, -1].map((side) =>
    Object.fromEntries(
      Object.entries(pose).map(([k, [x, y, z]]) => [k, see([x, y * side, z])]),
    ),
  ) as [typeof pose, typeof pose];

  const drawWing = (w: typeof pose) => {
    const { shoulder, elbow, wrist, hip, ankle } = w;
    const { j1, t1, j2, t2, j3, t3, j4, t4 } = w;
    const front = at(at(shoulder, wrist, 0.55), elbow, 0.2);
    skin(shoulder, elbow, wrist, wrist, () => {
      curve(front, wrist);
      line(elbow);
    });
    skin(elbow, t4, ankle, at(t4, ankle), () => {
      line(wrist);
      curve(j4, t4);
      slack(t4, ankle, elbow, 0.34);
      line(hip);
      line(shoulder);
    });
    const web = (j: Point, t: Point, k: Point, s: Point, d: number) =>
      skin(wrist, j, s, at(t, s), () => {
        curve(j, t);
        slack(t, s, wrist, d);
        curve(k, wrist);
      });
    web(j3, t3, j4, t4, 0.26);
    web(j2, t2, j3, t3, 0.3);
    web(j1, t1, j2, t2, 0);
    c.strokeStyle = K.bone;
    bone(0.024, wrist, j1, t1);
    bone(0.03, wrist, j2, t2);
    bone(0.028, wrist, j3, t3);
    bone(0.03, wrist, j4, t4);
    bone(0.11, shoulder, elbow);
    bone(0.07, elbow, wrist);
    bone(0.035, wrist, w.thumb);
    bone(0.055, hip, ankle);
    if (!K.rim) return;
    // Moonlight on the front edge, and less of it on the back one
    c.strokeStyle = K.rim;
    c.lineWidth = Math.max(0.8, u * 0.045);
    c.beginPath();
    move(shoulder);
    curve(front, wrist);
    curve(j1, t1);
    line(t2);
    c.stroke();
    c.globalAlpha *= 0.55;
    c.lineWidth /= 2;
    c.beginPath();
    move(t2);
    slack(t2, t3, wrist, 0.3);
    slack(t3, t4, wrist, 0.26);
    slack(t4, ankle, elbow, 0.34);
    c.stroke();
    c.globalAlpha /= 0.55;
  };

  const drawBody = () => {
    const tail = see([-1.1, 0, 0]);
    const hips = see([-0.5, 0, 0]);
    skin(hips, left.ankle, right.ankle, tail, () => {
      line(left.ankle);
      slack(left.ankle, tail, hips, 0.2);
      slack(tail, right.ankle, hips, 0.2);
    });
    const ear = (side: number, k: number) => {
      const root = see([0.5, 0.09 * side, 0.15]);
      const [a, b, tip] = (
        [
          [0.57, 0.04 * side, 0.18],
          [0.43, 0.14 * side, 0.13],
          [0.52, 0.22 * side, 0.48],
        ] as Point[]
      ).map((p) => at(root, see(p), k)) as [Point, Point, Point];
      c.beginPath();
      move(a);
      curve(at(at(a, tip), b, -0.35), tip);
      curve(at(at(b, tip), a, -0.45), b);
      c.fill();
    };
    c.fillStyle = K.rim || K.fur;
    ear(1, 1.12);
    ear(-1, 1.12);
    c.fillStyle = K.fur;
    ear(1, 1);
    ear(-1, 1);
    c.fillStyle = K.ear;
    ear(1, 0.6);
    ear(-1, 0.6);
    const spine = SPINE.map(([x, z]) => see([x, 0, z]));
    // Moonlight first, and the body a little to the side of it
    for (const [color, off] of K.rim
      ? ([
          [K.rim, 0],
          [K.fur, 0.028],
        ] as const)
      : ([[K.fur, 0]] as const)) {
      c.fillStyle = color;
      c.beginPath();
      for (let i = 0; i < 29; i++) {
        const j = Math.min(6, Math.floor(i / 4));
        const p = at(spine[j]!, spine[j + 1]!, i / 4 - j);
        const r = lerp(SPINE[j]![2], SPINE[j + 1]![2], i / 4 - j) * u;
        c.moveTo(p[0] + r, p[1]);
        c.arc(p[0] - lx * off * u, p[1] - ly * off * u, r, 0, TAU);
      }
      c.fill();
    }
    // Fur, combed back
    const r = seeded(77);
    const [bx, by] = at(spine[0]!, spine[4]!, -0.12);
    c.lineWidth = Math.max(0.5, u * 0.018);
    for (let i = 0; i < (u > 12 ? 70 : 25); i++) {
      const j = Math.floor(r() * 6);
      const p = at(spine[j]!, spine[j + 1]!, r());
      const a = r() * TAU;
      const d = Math.sqrt(r()) * SPINE[j]![2] * 0.95;
      const x = p[0] + Math.cos(a) * d * u;
      const y = p[1] + Math.sin(a) * d * u;
      const lit = (Math.cos(a) * lx + Math.sin(a) * ly) * d * 3.4 + r() * 0.5;
      const back = (0.09 * u) / (Math.hypot(bx - x, by - y) || 1);
      c.strokeStyle = rgba(mix(...K.hair, clamp(lit)), 0.8);
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(x + (bx - x) * back, y + (by - y) * back);
      c.stroke();
    }
    c.fillStyle = K.eye;
    for (const side of [1, -1]) {
      const eye = see([0.67, 0.085 * side, 0.12]);
      if (eye[2] < see([0.62, 0, 0.09])[2]) continue;
      c.beginPath();
      c.arc(eye[0], eye[1], Math.max(0.6, u * 0.03), 0, TAU);
      c.fill();
    }
  };

  c.lineCap = c.lineJoin = "round";
  const leftFirst = left.wrist[2] < right.wrist[2];
  drawWing(leftFirst ? left : right);
  drawBody();
  drawWing(leftFirst ? right : left);
}
