// Smoke for the drawn themes: curls that are drawn once and stamped many times.
import { fbm, smooth, type RGB, type Stage } from "./draw";

/** One curl of smoke, in each of these colors. Another seed curls another way. */
export function smoke(
  stage: Stage,
  seed: number,
  ...colors: RGB[]
): HTMLCanvasElement[] {
  const N = 160;
  const alpha = new Uint8ClampedArray(N * N);
  for (let i = 0; i < N * N; i++) {
    const x = (i % N) / N;
    const y = Math.floor(i / N) / N;
    // Noise that is bent by more noise curls like smoke
    const a = fbm(x * 3 + seed, y * 3, 3);
    const b = fbm(x * 3, y * 3 + seed + 9, 3);
    const f = fbm(x * 3.2 + a * 2.6 + seed, y * 3.2 + b * 2.6, 4);
    const edge = smooth(1, 0.15, Math.hypot(x - 0.5, y - 0.5) * 2);
    alpha[i] = 255 * edge * smooth(0.28, 0.72, f);
  }
  return colors.map((color) => {
    const { el, c } = stage.canvas(N, N, 1);
    const image = c.createImageData(N, N);
    alpha.forEach((a, i) => image.data.set([...color, a], i * 4));
    c.putImageData(image, 0, 0);
    return el;
  });
}
