import type { Theme } from "..";

/**
 * Mounts a theme onto the current document using a CSP-safe adopted stylesheet
 * and returns a cleanup function that tears down both the DOM and the sheet.
 */
export function mountTheme(theme: Theme): () => void {
  const sheet = new CSSStyleSheet();
  sheet.replaceSync(theme.css);
  document.adoptedStyleSheets = [...document.adoptedStyleSheets, sheet];
  const stopTheme = theme.start();

  let stopped = false;
  return () => {
    if (stopped) return;
    stopped = true;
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
