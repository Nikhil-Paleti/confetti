/**
 * Detects whether page content (text, images, SVGs, buttons, inputs) overlaps
 * a viewport rectangle so characters and signs can politely duck out of the way.
 */
export function covered(box: DOMRect): boolean {
  if (box.width === 0 || box.height === 0) return false;
  const words = document.createRange();
  return [0, 0.25, 0.5, 0.75, 1].some((down) =>
    [0, 0.25, 0.5, 0.75, 1].some((across) => {
      const over = document.elementFromPoint(
        box.left + across * box.width,
        box.top + down * box.height,
      );
      if (over?.closest("svg, img, button, input, a, select, textarea")) {
        return true;
      }
      return [...(over?.childNodes ?? [])].some((node) => {
        if (!(node instanceof Text) || !node.data.trim()) return false;
        words.selectNode(node);
        return [...words.getClientRects()].some(
          (line) =>
            line.right > box.left &&
            line.left < box.right &&
            line.bottom > box.top &&
            line.top < box.bottom,
        );
      });
    }),
  );
}

/**
 * Watches scroll and resize events (throttled) and toggles `.down` on each
 * target element whenever page content scrolls behind/over it.
 * Returns a cleanup function that removes listeners and pending timers.
 */
export function watchDucking(
  getTargets: () => Iterable<Element>,
  intervalMs = 50,
): () => void {
  const settle = () => {
    for (const el of getTargets()) {
      el.classList.toggle("down", covered(el.getBoundingClientRect()));
    }
  };
  settle();

  let timer: ReturnType<typeof setTimeout> | undefined;
  const settleSoon = () => {
    timer ??= setTimeout(() => {
      timer = undefined;
      settle();
    }, intervalMs);
  };

  addEventListener("scroll", settleSoon, { passive: true, capture: true });
  addEventListener("resize", settleSoon);

  return () => {
    if (timer !== undefined) clearTimeout(timer);
    removeEventListener("scroll", settleSoon, { capture: true });
    removeEventListener("resize", settleSoon);
  };
}
