import { mountTheme, themes } from "./themes";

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
  return mountTheme(theme);
}

void startConfetti();
