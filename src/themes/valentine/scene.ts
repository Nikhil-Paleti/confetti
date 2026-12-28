// Shiny hearts that float up the page like balloons, to bat, throw and pop.
import { makeBoard } from "../shared/board";
import {
  clamp,
  easeOut,
  lerp,
  makeGlow,
  mix,
  rgba,
  seeded,
  smooth,
  TAU,
  type RGB,
  type Stage,
} from "../shared/draw";
import type { Scene } from "../shared/scene";
import {
  bat,
  bump,
  float,
  hold,
  isOn,
  makeHeart,
  push,
  wobble,
  type Heart,
  type Hold,
} from "./heart";
import { makeBrush, outline, SKINS, type Look } from "./skin";

/** A tiny heart from one that popped. */
interface Bit extends Look {
  vx: number;
  vy: number;
  spin: number;
  size: number;
  phase: number;
  age: number;
  life: number;
}

/** What a heart leaves behind for a moment when it pops. */
interface Ring {
  x: number;
  y: number;
  size: number;
  turn: number;
  skin: number;
  age: number;
}

/** How wide the page's text is on the widest of the websites with margins. */
const TEXT = 960;
/** A press that is this short and moves this little pops a heart. */
const TAP = { seconds: 0.32, pixels: 9 };

export function hearts(S: Stage): Scene {
  const { W, H, dark, phone } = S;
  const r = seeded(214);
  const glow = makeGlow(S);
  const brush = makeBrush(S);
  const anySkin = () => Math.floor(r() * SKINS.length);

  const margin = (W - Math.min(W, TEXT)) / 2;
  const roomy = margin > 150;
  // On a phone they hang out at the sides, to leave the text free.
  const room = { w: W, h: H, out: phone ? 0.6 : 0 };
  const small = phone ? 14 : 19;
  let left = false;
  /** Only small ones cross the text, and the others keep beside it. */
  const lane = (size: number) => {
    if (size < small && r() < 0.4) return lerp(0.1, 0.9, r()) * W;
    const side = roomy ? margin - size * 0.6 : W * (phone ? 0.05 : 0.13);
    const x =
      size * (phone ? 0.4 : 0.75) + r() * Math.max(0, side - size * 1.1);
    // They take turns, so that both sides get the same.
    left = !left;
    return left ? x : W - x;
  };
  const make = (y?: number) => {
    const size = phone
      ? lerp(10, 26, r() ** 1.5)
      : lerp(15, roomy ? clamp(margin * 0.2, 38, 56) : 38, r() ** 1.35);
    const x = lane(size);
    return makeHeart({
      x,
      y: y ?? H + size + 20 + r() * 160,
      size,
      turn: (r() - 0.5) * 0.7,
      skin: anySkin(),
      phase: r() * TAU,
      lane: x,
      lift: lerp(17, 34, r()) * (0.7 + size / 90),
    });
  };
  const count = phone ? 12 : Math.round(clamp((W * H) / 40000, 14, 44));
  // From the back to the front
  const flock = Array.from({ length: count }, (_, i) =>
    make(((i + r()) / count) * (H + 60)),
  );
  let bits: Bit[] = [];
  let rings: Ring[] = [];
  /** How long until a new one comes for each that popped. */
  let due: number[] = [];

  let now = 0;
  let mouse: { x: number; y: number } | undefined;
  let before: typeof mouse;
  let held: (Hold & { since: number; moved: number }) | undefined;

  const sign = makeBoard(S, "Happy Valentine's Day!", {
    x: phone ? 14 : W - Math.max(24, margin * 0.5 - 100) - 230,
    post: phone ? 28 : 44,
    tilt: -2,
    board: [150, 26, 58],
    edge: [246, 158, 176],
    ink: "#fff1ee",
    lip: "rgba(60,0,20,.5)",
    pad: 34,
    // A heart at each end of the wood
    under(c, w, h) {
      const flat = { y: h / 2, sx: 0, sy: 0, wide: 1 };
      brush.heart(c, { ...flat, x: 19, turn: -0.24, skin: 2 }, 9.5);
      brush.heart(c, { ...flat, x: w - 19, turn: 0.24, skin: 3 }, 9.5);
    },
  });

  const throwBit = (
    x: number,
    y: number,
    speed: number,
    skin: number,
    size: number,
  ) => {
    const angle = r() * TAU;
    const v = speed * (0.45 + r() * 0.75);
    bits.push({
      x,
      y,
      vx: Math.cos(angle) * v,
      vy: Math.sin(angle) * v - speed * 0.12,
      turn: (r() - 0.5) * 1.4,
      spin: (r() - 0.5) * 7,
      size,
      skin,
      sx: 0,
      sy: 0,
      wide: 1,
      phase: r() * TAU,
      age: 0,
      life: 1.7 + r() * 1.9,
    });
  };

  const pop = (heart: Heart) => {
    const { x, y, size, skin, turn } = heart;
    flock.splice(flock.indexOf(heart), 1);
    due.push(0.5 + r() * 1.6);
    rings.push({ x, y, size, turn, skin, age: 0 });
    for (let i = Math.round(9 + size * 0.34); i--;) {
      const angle = r() * TAU;
      const far = Math.sqrt(r()) * size * 0.7;
      throwBit(
        x + Math.cos(angle) * far,
        y + Math.sin(angle) * far,
        130 + size * 4.2,
        r() < 0.7 ? skin : anySkin(),
        clamp(size * (0.12 + r() * 0.17), 3.6, 13),
      );
    }
    // The others feel it.
    for (const h of flock) {
      const far = Math.hypot(h.x - x, h.y - y) || 1;
      const near = clamp(1 - (far - size) / (size * 3 + 60));
      const [nx, ny] = [(h.x - x) / far, (h.y - y) / far];
      if (near) push(h, nx, ny, near * 190, h.x, h.y, near * h.size * 0.25);
    }
  };

  const touch = (dt: number) => {
    for (const [i, a] of flock.entries())
      for (const b of flock.slice(i + 1)) {
        const met = bump(a, b, dt, held?.heart);
        if (!met || met.speed < 130 || now - Math.max(a.hit, b.hit) < 0.5)
          continue;
        // A hard one shakes a few tiny hearts loose.
        a.hit = b.hit = now;
        for (let n = r() < 0.5 ? 3 : 2; n--;)
          throwBit(met.x, met.y, 60, a.skin, 5 + r() * 3);
      }
  };

  const step = (dt: number) => {
    now += dt;
    if (mouse && before && !held)
      for (const h of flock) bat(h, before, mouse, dt);
    before = mouse;
    // Twice, so that fast ones don't pass through each other
    for (let n = 0; n < 2; n++) {
      for (const h of flock) float(h, now, dt / 2, room, held);
      touch(dt / 2);
      for (const h of flock) wobble(h, now, dt / 2);
    }
    for (const [i, h] of flock.entries())
      if (h.y < -h.size * 1.3) flock[i] = make();
    due = due.map((left) => left - dt);
    for (const left of due)
      if (left <= 0) {
        const heart = make();
        // It hurries, since there is a gap to fill.
        heart.vy = -lerp(160, 480, r());
        flock.unshift(heart);
      }
    due = due.filter((left) => left > 0);

    for (const b of bits) {
      b.age += dt;
      b.vx += (Math.sin(now * 2.2 + b.phase) * 22 - b.vx) * 2.1 * dt;
      b.vy += (-34 - b.vy) * 2.1 * dt;
      b.spin -= (b.spin * 1.4 + Math.sin(b.turn) * 6) * dt;
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.turn += b.spin * dt;
      b.wide = 0.72 + 0.28 * Math.cos(now * 3 + b.phase);
    }
    bits = bits.filter((b) => b.age < b.life);
    for (const ring of rings) ring.age += dt * 3.4;
    rings = rings.filter((ring) => ring.age < 1);
  };
  // They have met already when the page opens.
  for (let i = 0; i < 90; i++) step(1 / 60);

  /** The one in front here, with room for a finger around it. */
  const at = (x: number, y: number) =>
    flock.filter((h) => isOn(h, x, y, phone ? 12 : 3)).at(-1);

  const drop = () => {
    if (!held) return;
    const { heart, since, moved } = held;
    held = undefined;
    if (moved < TAP.pixels && now - since < TAP.seconds) return pop(heart);
    const slow = Math.min(1, 1700 / (Math.hypot(heart.vx, heart.vy) || 1));
    heart.vx *= slow;
    heart.vy *= slow;
    // It stays where it was put, unless it is large and over the text.
    const beside = heart.x < margin || heart.x > W - margin;
    heart.lane =
      roomy && (beside || heart.size < small) ? heart.x : lane(heart.size);
  };

  const drawRing = (
    c: CanvasRenderingContext2D,
    air: CanvasRenderingContext2D,
    { x, y, size, turn, skin, age }: Ring,
  ) => {
    const { base, through } = SKINS[skin]!;
    const left = 1 - age;
    const light: RGB = dark ? through : mix(through, [255, 220, 226], 0.5);
    glow(air, x, y, size * (1.5 + age * 1.6), light, left * (dark ? 0.6 : 0.8));
    c.save();
    c.translate(x, y);
    c.rotate(turn);
    c.strokeStyle = rgba(dark ? [255, 226, 230] : base, left * 0.7);
    c.lineWidth = size * 0.13 * left;
    outline(c, size * (1 + easeOut(age) * 0.75));
    c.stroke();
    c.restore();
  };

  return {
    close: sign.close,
    step,
    pose: brush.wait,
    move(x, y, fromX, fromY) {
      mouse = { x, y };
      if (!held) return;
      held.moved += Math.hypot(x - fromX, y - fromY);
      held.handX = x;
      // On a phone it floats above the finger, where it can be seen.
      held.handY = y - (phone && held.moved > TAP.pixels ? 34 : 0);
    },
    down(x, y) {
      const heart = at(x, y);
      if (!heart) return;
      // To the front
      flock.splice(flock.indexOf(heart), 1);
      flock.push(heart);
      held = { ...hold(heart, x, y), since: now, moved: 0 };
    },
    up: drop,
    leave() {
      drop();
      mouse = before = undefined;
    },
    hand: (x, y) => (held ? "grabbing" : at(x, y) ? "grab" : false),
    holds: (x, y) => !!at(x, y),
    draw(c, air) {
      for (const h of flock) brush.shadow(c, h, h.size);
      for (const h of flock) brush.heart(c, h, h.size);
      for (const ring of rings) drawRing(c, air, ring);
      for (const b of bits) {
        const shown =
          Math.min(1, b.age * 9) * (1 - smooth(0.6, 1, b.age / b.life));
        if (shown > 0.03) brush.heart(c, b, b.size * shown);
      }
      // In front, so it can always be read
      sign.draw(c);
      brush.rest();
    },
  };
}
