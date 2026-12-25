import { mountTheme, themes } from "./themes";

const DISMISSED_KEY = "confetti:dismissed";

function readDismissed(): string | null {
  try {
    return typeof sessionStorage !== "undefined"
      ? sessionStorage.getItem(DISMISSED_KEY)
      : null;
  } catch {
    return null;
  }
}

function writeDismissed(id: string | undefined): void {
  try {
    if (typeof sessionStorage === "undefined") return;
    if (id) sessionStorage.setItem(DISMISSED_KEY, id);
    else sessionStorage.removeItem(DISMISSED_KEY);
  } catch {
    // Ignore storage failures in restricted browsing contexts.
  }
}

/**
 * Starts today's celebration (or a preview theme via `?confetti=<id>`).
 * Use `?confetti=off` to temporarily silence it on any page.
 */
export async function startConfetti(
  today = new Date(),
  search = typeof location !== "undefined" ? location.search : "",
): Promise<(() => void) | undefined> {
  const override = new URLSearchParams(search).get("confetti")?.trim();
  if (override === "off" || override === "none") return undefined;

  const entry = override
    ? themes.find((t) => t.id === override)
    : themes.find((t) => t.runsOn(today));
  if (!entry) return undefined;

  const theme = await entry.load();
  return mountTheme(theme, {
    startDismissed: !override && readDismissed() === entry.id,
    onToggle: (active) => writeDismissed(active ? undefined : entry.id),
  });
}

void startConfetti();
