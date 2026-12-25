import type { Theme } from "..";
import { mountSignpost } from "./signpost";
import signpostCss from "./signpost.css?raw";

/**
 * Mounts a theme onto the current document using a CSP-safe adopted stylesheet,
 * plants its floor greeting signpost, and returns a cleanup function that tears
 * down the DOM, listeners, and adopted stylesheet cleanly.
 */
export function mountTheme(theme: Theme): () => void {
  const sheet = new CSSStyleSheet();
  sheet.replaceSync(`${theme.css}\n${signpostCss}`);
  document.adoptedStyleSheets = [...document.adoptedStyleSheets, sheet];
  const stopTheme = theme.start();
  const stopSignpost = mountSignpost(theme.greeting, theme.id);

  let stopped = false;
  return () => {
    if (stopped) return;
    stopped = true;
    stopSignpost();
    stopTheme?.();
    document.adoptedStyleSheets = document.adoptedStyleSheets.filter(
      (s) => s !== sheet,
    );
  };
}

/**
 * Helper to create a fixed, screen-reader-hidden theme layer element.
 */
export function createLayer(className: string): HTMLDivElement {
  const layer = document.createElement("div");
  layer.className = className;
  layer.setAttribute("aria-hidden", "true");
  return layer;
}

/** Returns true if the visitor prefers reduced motion. */
export function prefersReducedMotion(): boolean {
  return (
    typeof matchMedia === "function" &&
    matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}
