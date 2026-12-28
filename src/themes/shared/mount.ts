import type { Theme } from "..";
import { createSignpost } from "./signpost";
import signpostCss from "./signpost.css?raw";

export interface MountOptions {
  /** Mount initially collapsed to the quiet bottom-right restore tab. */
  startDismissed?: boolean;
  /** Called whenever the visitor hides or restores the celebration via signpost controls. */
  onToggle?: (active: boolean) => void;
}

/**
 * Mounts a theme onto the current document using a CSP-safe adopted stylesheet,
 * plants its floor greeting signpost with subtle hide/restore controls, and
 * returns a cleanup function that tears down DOM, listeners, and stylesheet.
 */
export function mountTheme(theme: Theme, options?: MountOptions): () => void {
  const sheet = new CSSStyleSheet();
  sheet.replaceSync(`${theme.css}\n${signpostCss}`);
  document.adoptedStyleSheets = [...document.adoptedStyleSheets, sheet];

  let active = !options?.startDismissed;
  let stopTheme: (() => void) | void;

  const sign = createSignpost({
    greeting: theme.greeting,
    about: theme.about?.(),
    themeId: theme.id,
    themeName: theme.name,
    initialDismissed: !active,
    onDismiss: () => {
      if (!active) return;
      active = false;
      stopTheme?.();
      stopTheme = undefined;
      options?.onToggle?.(false);
    },
    onRestore: () => {
      if (active) return;
      active = true;
      stopTheme = theme.start(sign.root);
      options?.onToggle?.(true);
    },
  });
  if (active) stopTheme = theme.start(sign.root);
  document.body.append(sign.root);

  let stopped = false;
  return () => {
    if (stopped) return;
    stopped = true;
    sign.stop();
    stopTheme?.();
    stopTheme = undefined;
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
