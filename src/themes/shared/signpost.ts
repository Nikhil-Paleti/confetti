import { prefersReducedMotion } from "./mount";

/**
 * Plants a small wooden greeting signpost along the bottom floor edge of the
 * viewport. Brushing the mouse past it gives it a gentle damped wobble.
 */
export function mountSignpost(greeting: string, themeId: string): () => void {
  const root = document.createElement("div");
  root.className = `confetti-signpost confetti-signpost--${themeId}`;
  root.setAttribute("aria-hidden", "true");

  const board = document.createElement("div");
  board.className = "confetti-signpost-board";

  if (themeId === "snow") {
    const cap = document.createElement("span");
    cap.className = "confetti-signpost-cap";
    board.append(cap);
  }

  const label = document.createElement("span");
  label.className = "confetti-signpost-text";
  label.textContent = greeting;
  board.append(label);

  const post = document.createElement("div");
  post.className = "confetti-signpost-post";

  root.append(board, post);
  document.body.append(root);

  let wobbleTimer: ReturnType<typeof setTimeout> | undefined;
  let lastX = 0;
  let wasInside = false;

  const onMove = (e: PointerEvent) => {
    if (prefersReducedMotion() || e.pointerType !== "mouse") return;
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

  return () => {
    if (wobbleTimer !== undefined) clearTimeout(wobbleTimer);
    removeEventListener("pointermove", onMove);
    root.remove();
  };
}
