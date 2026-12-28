// The red paper that crackers leave behind. It flutters down, stays on the
// floor, and flies up again for the mouse.
import {
  TAU,
  clamp,
  lerp,
  mix,
  rgba,
  type RGB,
  type Stage,
} from "../shared/draw";

interface Scrap {
  x: number;
  y: number;
  /** How near to you it lands, in pixels up or down. */
  z: number;
  vx: number;
  vy: number;
  w: number;
  h: number;
  /** Its turn, and how far it has tumbled over. */
  a: number;
  va: number;
  f: number;
  vf: number;
  color: RGB;
  curl: number;
  down: boolean;
  /** Above 0 when it is going, and gone at 1. */
  fade: number;
  /** Whether this new string has rolled over it. */
  swept: boolean;
}

/** `floor` is how far down the page the floor is at an x. */
export function makePaper(
  S: Stage,
  size: number,
  floor: (x: number) => number,
  r: () => number,
) {
  const { W, H, dark, phone } = S;
  const MOST = phone ? 300 : W < 1000 ? 560 : 900;
  const DEEP = phone ? 20 : 26;
  let scraps: Scrap[] = [];

  // What lies on the floor stays on two pictures, one behind the string and
  // one before it, so that it takes no time to draw.
  const TOP = Math.floor(H - (phone ? 60 : 110));
  const lying = [0, 1].map(() => {
    const s = S.canvas(W, H - TOP);
    s.c.translate(0, -TOP);
    return s;
  });
  let stale = false;
  let ticks = 0;
  const flat = (p: Scrap) => {
    const { c } = lying[p.z > DEEP * 0.22 ? 1 : 0]!;
    const color = mix(
      [10, 0, 8],
      p.color,
      (0.86 + p.curl * 0.14) * (dark ? 0.8 : 1),
    );
    c.save();
    c.translate(p.x, p.y);
    c.scale(1, 0.55);
    c.rotate(p.a);
    c.fillStyle = dark ? "rgba(0,0,0,.4)" : "rgba(70,20,20,.2)";
    c.fillRect(-p.w / 2 + 0.6, -p.h / 2 + 1.8, p.w, p.h);
    c.fillStyle = rgba(color);
    c.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
    c.fillStyle = rgba(mix(color, [255, 220, 210], 0.34));
    c.fillRect(-p.w / 2, -p.h / 2, p.w * (0.16 + p.curl * 0.24), p.h);
    c.restore();
  };
  const layAgain = () => {
    stale = false;
    for (const { c } of lying) c.clearRect(0, TOP, W, H - TOP);
    for (const p of scraps) if (p.down) flat(p);
  };
  const ground = (p: Scrap) => Math.min(H - 2, floor(p.x) + p.z * 0.62);

  const scrap = (x: number, y: number): Scrap => ({
    x,
    y,
    z: (r() - 0.5) * DEEP,
    vx: 0,
    vy: 0,
    w: (2.4 + r() * 5) * size,
    h: (1.8 + r() * 2.8) * size,
    a: r() * TAU,
    va: (r() - 0.5) * 22,
    f: r() * TAU,
    vf: (r() - 0.5) * 24,
    color:
      r() < 0.86
        ? mix([188, 12, 36], [238, 44, 46], r())
        : r() < 0.6
          ? [236, 176, 64]
          : [246, 226, 200],
    curl: r(),
    down: false,
    fade: 0,
    swept: false,
  });
  const lift = (p: Scrap, vx: number, vy: number) => {
    p.down = false;
    p.vx = vx;
    p.vy = vy;
    p.va = (r() - 0.5) * 16;
    p.f = r() * TAU;
    p.vf = (r() - 0.5) * 18;
    stale = true;
  };

  // A little of it is there already
  for (let i = 0; i < (phone ? 46 : W / 11); i++) {
    const p = scrap(r() * W, 0);
    p.y = ground(p);
    p.down = true;
    scraps.push(p);
  }
  layAgain();

  return {
    /** Throws `n` scraps up from here. */
    tear(x: number, y: number, n: number, power: number) {
      for (let i = 0; i < n; i++) {
        const a = -Math.PI * (0.08 + r() * 0.84);
        const v = (90 + r() ** 1.5 * 230) * power * size;
        const p = scrap(x + (r() - 0.5) * 10, y);
        p.vx = Math.cos(a) * v * 0.8;
        p.vy = Math.sin(a) * v;
        scraps.push(p);
      }
    },
    /** A bang above the floor lifts a few that lie there. */
    shake(x: number) {
      let n = 0;
      for (const p of scraps)
        if (p.down && n < 3 && Math.abs(p.x - x) < 40 && r() < 0.2) {
          lift(p, (p.x - x) * 3, -50 - r() * 100);
          n++;
        }
    },
    /** The mouse brushes past, `vx` pixels across and `speed` in all. */
    brush(x: number, y: number, vx: number, speed: number) {
      let n = 0;
      for (const p of scraps) {
        if (!p.down || n > 5) continue;
        const near = 1 - Math.hypot(p.x - x, (p.y - y) * 1.4) / 38;
        if (near < 0 || r() > 0.3) continue;
        lift(
          p,
          clamp(vx * 14, -240, 240) * near,
          -(20 + r() * 90) * near * Math.min(1, speed / 12),
        );
        n++;
      }
    },
    /** A new string has rolled this far. It takes half of the paper along. */
    sweep(x: number) {
      scraps = scraps.filter((p) => {
        if (!p.down || p.swept || p.x > x + 10) return true;
        p.swept = true;
        const chance = r();
        if (chance < 0.5) {
          stale = true;
          return false;
        }
        if (chance < 0.62) {
          lift(p, 40 + r() * 90, -60 - r() * 90);
          p.fade = 0.001;
        }
        return true;
      });
    },
    /** The string lies there now, and the next one sweeps again. */
    swept() {
      for (const p of scraps) p.swept = false;
    },
    step(dt: number) {
      ticks++;
      scraps = scraps.filter((p) => {
        if (p.down) return true;
        if (p.fade && (p.fade += dt * 0.9) > 1) return false;
        p.vy += 520 * dt;
        // It falls slowly while it lies flat on the air
        const top = 46 + (1 - Math.abs(Math.cos(p.f))) * 120;
        if (p.vy > top) p.vy = lerp(p.vy, top, 0.14);
        p.vx *= 0.975;
        p.vy *= 0.995;
        p.x += (p.vx + Math.sin(p.f) * 26) * dt;
        p.y += p.vy * dt;
        p.a += p.va * dt;
        p.f += p.vf * dt;
        p.va *= 0.99;
        const y = ground(p);
        if (p.y > y && p.vy > 0) {
          p.y = y;
          p.down = true;
          flat(p);
        }
        return true;
      });
      // Only so much of it: some goes, here and there
      if (scraps.length > MOST + 40) {
        for (let i = 0; i < 40; i++)
          scraps.splice((r() * scraps.length * 0.8) | 0, 1);
        stale = true;
      }
      if (stale && ticks % 4 === 0) layAgain();
    },
    behind(c: CanvasRenderingContext2D) {
      c.drawImage(lying[0]!.el, 0, TOP, W, H - TOP);
    },
    before(c: CanvasRenderingContext2D) {
      c.drawImage(lying[1]!.el, 0, TOP, W, H - TOP);
      for (const p of scraps) {
        if (p.down) continue;
        const k = Math.cos(p.f);
        const tone = (0.72 + 0.28 * Math.abs(k)) * (dark ? 0.8 : 1);
        const color = mix([10, 0, 8], p.color, tone);
        const bow = p.h / 2 + p.curl * 2.4;
        c.save();
        c.globalAlpha = 1 - clamp(p.fade);
        c.translate(p.x, p.y);
        c.rotate(p.a);
        c.scale(1, Math.abs(k) * 0.9 + 0.1);
        // Paler on its back
        c.fillStyle = rgba(k > 0 ? color : mix(color, [240, 190, 180], 0.4));
        c.beginPath();
        c.moveTo(-p.w / 2, -p.h / 2);
        c.quadraticCurveTo(0, -bow, p.w / 2, -p.h / 2);
        c.lineTo(p.w / 2, p.h / 2);
        c.quadraticCurveTo(0, p.h - bow, -p.w / 2, p.h / 2);
        c.fill();
        c.restore();
      }
    },
  };
}
