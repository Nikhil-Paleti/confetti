// The wooden sign that the snowman holds up, over himself and the penguin.
import { font, makeBoard, snowCap } from "../shared/board";
import { surface, type Stage } from "../shared/draw";

/** How far along the snowman his hand is, which holds the post. */
export const HAND = 0.1;
/** Room beside the board for its shadow, and above it for its snow. */
const ROOM = 14;
/** How far the post reaches below the snow at the snowman's feet. */
const FOOT = 24;

/** Draws the sign once its font is there, and again for a new window size. */
export function holdSign(layer: HTMLElement, sign: HTMLElement): () => void {
  const snowman = layer.querySelector("b")!;
  const greeting = sign.textContent!;
  const el = document.createElement("canvas");
  el.setAttribute("aria-hidden", "true");

  const draw = () => {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    const who = snowman.offsetWidth;
    // Over his hat. He stands 7px deep in the snow.
    const post = FOOT + 1.2 * who - 7;
    const stage: Stage = {
      W: (snowman.offsetParent ?? document.body).clientWidth,
      H: post + 54,
      dark: false,
      phone: false,
      dpr,
      canvas: (w, h, scale = dpr) =>
        surface(document.createElement("canvas"), w, h, scale)!,
    };
    const board = makeBoard(stage, greeting, {
      stake: snowman.offsetLeft + HAND * who,
      post,
    });
    const left = board.x - ROOM;
    const w = board.w + 2 * ROOM;
    const { c } = surface(el, w, stage.H, dpr)!;
    c.translate(-left, 0);
    const cap = snowCap(stage, board.w);
    board.draw(c, (c, w, h) => {
      // Rounds off the end of the snow.
      c.save();
      c.beginPath();
      c.roundRect(2 - w / 2, -h / 2 - 8, w, 24, 6);
      c.clip();
      cap(c, w, h);
      c.restore();
    });
    el.style.width = `${w}px`;
    el.style.height = `${stage.H}px`;
    for (const [name, px] of Object.entries({
      "--right": stage.W - left - w,
      "--foot": FOOT,
      "--stake": board.stake - left,
      "--close-x": board.close.x - left,
      "--close-y": stage.H - board.close.y,
    }))
      sign.style.setProperty(name, `${px}px`);
    sign.classList.add("is-drawn");
  };

  let stopped = false;
  sign.style.visibility = "hidden";
  void Promise.allSettled([document.fonts?.load(font(600, 15))]).then(() => {
    if (stopped) return;
    sign.style.removeProperty("visibility");
    if (!el.getContext("2d")) return;
    draw();
    sign.firstElementChild?.append(el);
    addEventListener("resize", draw);
  });
  return () => {
    stopped = true;
    removeEventListener("resize", draw);
    el.remove();
    sign.classList.remove("is-drawn");
    sign.style.removeProperty("visibility");
  };
}
