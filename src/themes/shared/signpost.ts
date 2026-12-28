import { prefersReducedMotion } from "./mount";

export interface SignpostOptions {
  greeting: string;
  about?: string;
  themeId: string;
  themeName: string;
  initialDismissed?: boolean;
  onDismiss: () => void;
  onRestore: () => void;
}

const SVG_NS = "http://www.w3.org/2000/svg";

function makeSvg(viewBox: string, size: number, pathD: string): SVGSVGElement {
  const svg = document.createElementNS(SVG_NS, "svg");
  svg.setAttribute("viewBox", viewBox);
  svg.setAttribute("width", String(size));
  svg.setAttribute("height", String(size));
  svg.setAttribute("fill", "none");
  svg.setAttribute("stroke", "currentColor");
  svg.setAttribute("stroke-linecap", "round");
  svg.setAttribute("stroke-linejoin", "round");
  svg.setAttribute("aria-hidden", "true");
  const path = document.createElementNS(SVG_NS, "path");
  path.setAttribute("d", pathD);
  path.setAttribute("stroke-width", "1.75");
  svg.append(path);
  return svg;
}

/**
 * Makes a small wooden greeting signpost for the bottom floor edge of the
 * viewport, with a subtle close button and a quiet floor tab to restore the
 * celebration. The caller puts it on the page. Brushing the mouse past the signpost gives it a gentle wobble.
 */
export function createSignpost(options: SignpostOptions): {
  root: HTMLElement;
  stop: () => void;
} {
  const { greeting, about, themeId, themeName, onDismiss, onRestore } = options;

  const root = document.createElement("div");
  root.className = `confetti-signpost confetti-signpost--${themeId}`;

  const main = document.createElement("div");
  main.className = "confetti-signpost-main";

  const board = document.createElement("div");
  board.className = "confetti-signpost-board";

  if (themeId === "snow") {
    const cap = document.createElement("span");
    cap.className = "confetti-signpost-cap";
    cap.setAttribute("aria-hidden", "true");
    board.append(cap);
  }

  const label = document.createElement(about ? "button" : "span");
  label.className = "confetti-signpost-text";
  label.textContent = greeting;
  board.append(label);

  if (about) {
    const tip = document.createElement("span");
    tip.className = "confetti-signpost-about";
    tip.id = "confetti-about";
    tip.setAttribute("role", "tooltip");
    tip.textContent = about;
    label.setAttribute("type", "button");
    label.setAttribute("aria-describedby", tip.id);
    board.append(tip);
  }

  const closeBtn = document.createElement("button");
  closeBtn.type = "button";
  closeBtn.className = "confetti-signpost-close";
  closeBtn.setAttribute("aria-label", `Hide ${themeName}`);
  closeBtn.title = `Hide ${themeName}`;
  closeBtn.append(makeSvg("0 0 10 10", 9, "M2 2 L8 8 M8 2 L2 8"));

  board.append(closeBtn);

  const post = document.createElement("div");
  post.className = "confetti-signpost-post";
  post.setAttribute("aria-hidden", "true");

  main.append(board, post);

  const restoreBtn = document.createElement("button");
  restoreBtn.type = "button";
  restoreBtn.className = "confetti-signpost-restore";
  restoreBtn.setAttribute("aria-label", `Show ${themeName}`);
  restoreBtn.title = `Show ${themeName}`;
  restoreBtn.append(makeSvg("0 0 12 12", 12, "M2.5 7.5 L6 4 L9.5 7.5"));

  root.append(main, restoreBtn);

  let dismissed = Boolean(options.initialDismissed);
  const sync = () => {
    root.classList.toggle("is-dismissed", dismissed);
    main.hidden = dismissed;
    restoreBtn.hidden = !dismissed;
  };
  sync();

  const stopBubble = (e: Event) => e.stopPropagation();
  closeBtn.addEventListener("pointerdown", stopBubble);
  restoreBtn.addEventListener("pointerdown", stopBubble);

  closeBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    if (dismissed) return;
    dismissed = true;
    sync();
    onDismiss();
  });

  restoreBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    if (!dismissed) return;
    dismissed = false;
    sync();
    onRestore();
  });

  let wobbleTimer: ReturnType<typeof setTimeout> | undefined;
  let lastX = 0;
  let wasInside = false;

  const onMove = (e: PointerEvent) => {
    if (dismissed || prefersReducedMotion() || e.pointerType !== "mouse")
      return;
    const vx = e.clientX - lastX;
    lastX = e.clientX;
    const r = root.getBoundingClientRect();
    if (r.width === 0) return;
    const inside =
      e.clientX >= r.left - 8 &&
      e.clientX <= r.right + 8 &&
      e.clientY >= r.top - 8 &&
      e.clientY <= r.bottom + 8;

    if (inside && !wasInside) {
      root.style.setProperty("--kick", `${vx >= 0 ? 3.5 : -3.5}deg`);
      root.classList.remove("wobble");
      void root.offsetWidth;
      root.classList.add("wobble");
      if (wobbleTimer !== undefined) clearTimeout(wobbleTimer);
      wobbleTimer = setTimeout(() => {
        wobbleTimer = undefined;
        root.classList.remove("wobble");
      }, 660);
    }
    wasInside = inside;
  };

  addEventListener("pointermove", onMove, { passive: true });

  const stop = () => {
    if (wobbleTimer !== undefined) clearTimeout(wobbleTimer);
    removeEventListener("pointermove", onMove);
    root.remove();
  };
  return { root, stop };
}
