// One firecracker: a rolled red tube with a gold band at each end and an open
// clay mouth. Drawn once in six ways, and then stamped.
import { TAU, seeded, shade, type Stage } from "../shared/draw";

export interface Crackers {
  length: number;
  thick: number;
  /** Draws one of six, from its base at 0, 0 to its mouth on the right. */
  tube(c: CanvasRenderingContext2D, n: number): void;
  /** Its shadow on the floor, in the same place. */
  shadow(c: CanvasRenderingContext2D): void;
  /** One of three seen from its end, with its middle at `x`, `y`. */
  end(c: CanvasRenderingContext2D, n: number, x: number, y: number): void;
}

export const KINDS = 6;
const REDS = [
  ["#d8182f", "#8e0a1c"],
  ["#e02a24", "#97110f"],
  ["#cf1440", "#840a28"],
] as const;
const PAD = 5;

/** Crackers `size` times their smallest, 25 by 7.6 pixels. */
export function makeCrackers(S: Stage, size: number): Crackers {
  const { dark } = S;
  const L = 25 * size;
  const T = 7.6 * size;
  const clay = dark ? "#b48e66" : "#cfa97e";

  const tubes = Array.from({ length: KINDS }, (_, n) => {
    const s = S.canvas(L + PAD * 2, T + PAD * 2, 3);
    const c = s.c;
    const q = seeded(n + 5);
    const [red, deep] = REDS[n % 3]!;
    const down = () => c.createLinearGradient(0, 0, 0, T);
    c.translate(PAD, PAD);
    c.fillStyle = shade(
      down(),
      [0, deep],
      [0.2, red],
      [0.33, dark ? "#f0776e" : "#ff9a90"],
      [0.46, red],
      [0.72, deep],
      [1, dark ? "#3c050e" : "#64081a"],
    );
    c.beginPath();
    c.roundRect(0, 0, L, T, 1.7);
    c.fill();
    c.save();
    c.clip();
    // The grain of the paper, and where it ends
    for (let i = 0; i < 40; i++) {
      c.fillStyle = q() < 0.5 ? "rgba(255,220,200,.1)" : "rgba(60,0,10,.12)";
      c.fillRect(q() * L, q() * T, 1 + q() * 5, 0.35);
    }
    c.strokeStyle = "rgba(70,0,12,.38)";
    c.lineWidth = 0.4;
    c.beginPath();
    c.moveTo(0, T * (0.56 + q() * 0.14));
    c.lineTo(L, T * (0.6 + q() * 0.12));
    c.stroke();
    c.fillStyle = shade(
      down(),
      [0, "#8a5312"],
      [0.18, "#e0a33a"],
      [0.32, "#fff3bc"],
      [0.5, "#e0a33a"],
      [0.78, "#96601a"],
      [1, "#5f3408"],
    );
    const w = 3 * size;
    const bend = T * 0.12;
    for (const x of [2.2 * size, L - 5.6 * size]) {
      c.beginPath();
      c.moveTo(x, 0);
      c.quadraticCurveTo(x + bend, T / 2, x, T);
      c.lineTo(x + w, T);
      c.quadraticCurveTo(x + w + bend, T / 2, x + w, 0);
      c.fill();
    }
    c.restore();
    c.fillStyle = clay;
    c.beginPath();
    c.ellipse(L - 0.3, T / 2, 1.7 * size, T / 2 - 0.3, 0, 0, TAU);
    c.fill();
    c.strokeStyle = deep;
    c.lineWidth = 0.6;
    c.stroke();
    c.fillStyle = "#3f2213";
    c.beginPath();
    c.ellipse(L - 0.1, T / 2, 0.8 * size, T / 4.4, 0, 0, TAU);
    c.fill();
    return s;
  });

  const soft = S.canvas(L + 16, T + 16, 2);
  soft.c.fillStyle = dark ? "rgba(0,0,0,.13)" : "rgba(80,26,20,.055)";
  for (let i = 6; i--;) {
    soft.c.beginPath();
    soft.c.roundRect(8 - i, 8 - i * 0.8, L + i * 2, T + i * 1.6, T / 2);
    soft.c.fill();
  }

  const R = T * 0.62;
  const ends = REDS.map(([red]) => {
    const s = S.canvas(R * 2 + 2, R * 2 + 2, 3);
    const c = s.c;
    const disc = (r: number, color: string | CanvasGradient) => {
      c.fillStyle = color;
      c.beginPath();
      c.arc(0, 0, R * r, 0, TAU);
      c.fill();
    };
    c.translate(R + 1, R + 1);
    disc(
      1,
      shade(
        c.createRadialGradient(-R * 0.4, -R * 0.5, 0, 0, 0, R),
        [0, "#ff8d80"],
        [0.4, red],
        [1, "#6a0818"],
      ),
    );
    disc(0.63, "#e0a33a");
    disc(0.49, clay);
    disc(0.24, "#3f2213");
    return s;
  });

  return {
    length: L,
    thick: T,
    tube(c, n) {
      const s = tubes[n]!;
      c.drawImage(s.el, -PAD, -T / 2 - PAD, s.w, s.h);
    },
    shadow(c) {
      c.drawImage(soft.el, -8, -8 - T / 2, soft.w, soft.h);
    },
    end(c, n, x, y) {
      const s = ends[n % 3]!;
      c.drawImage(s.el, x - s.w / 2, y - s.h / 2, s.w, s.h);
    },
  };
}
