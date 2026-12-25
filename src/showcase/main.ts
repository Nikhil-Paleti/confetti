import { mountTheme, themes, type ThemeEntry } from "../themes";
import { allThemes } from "../themes/all";
import { nextOccurrence } from "../themes/shared/dates";

const ordered = [...themes].sort((a, b) => a.calendarOrder - b.calendarOrder);
const today = new Date();
const todayTheme = themes.find((t) => t.runsOn(today));

const grid = document.getElementById("calendar-grid")!;
const nowSwatch = document.getElementById("now-swatch")!;
const nowStatus = document.getElementById("now-status")!;
const nowName = document.getElementById("now-name")!;
const nowGreeting = document.getElementById("now-greeting")!;
const previewParam = document.getElementById("preview-param")!;
const stopBtn = document.getElementById("stop-theme") as HTMLButtonElement;
const prevBtn = document.getElementById("prev-theme") as HTMLButtonElement;
const nextBtn = document.getElementById("next-theme") as HTMLButtonElement;
const themeToggle = document.getElementById(
  "theme-toggle",
) as HTMLButtonElement;
const copyBtn = document.getElementById("copy-embed") as HTMLButtonElement;
const embedCode = document.getElementById("embed-code")!;
const surpriseBtn = document.getElementById(
  "sample-cycle",
) as HTMLButtonElement;
const todayBtn = document.getElementById("sample-today") as HTMLButtonElement;

let activeStop: (() => void) | undefined;
let activeId: string | undefined;

const dateFmt = new Intl.DateTimeFormat(undefined, {
  month: "short",
  day: "numeric",
  year: "numeric",
});

function formatNext(entry: ThemeEntry): string {
  if (entry.runsOn(today)) return "Running today";
  const next = nextOccurrence(entry.runsOn, today);
  return next ? `Next: ${dateFmt.format(next)}` : entry.when;
}

function updateButtons(): void {
  for (const btn of grid.querySelectorAll<HTMLButtonElement>(
    ".festival-card",
  )) {
    btn.setAttribute("aria-pressed", String(btn.dataset.id === activeId));
  }
  stopBtn.textContent = activeId ? "Turn off" : "Off";
  stopBtn.disabled = !activeId;
}

function updateUrl(id: string | undefined): void {
  const url = new URL(location.href);
  if (id) {
    url.searchParams.set("confetti", id);
  } else {
    url.searchParams.delete("confetti");
  }
  history.replaceState(null, "", url);
}

function selectTheme(entry: ThemeEntry | undefined, syncUrl = true): void {
  activeStop?.();
  activeStop = undefined;
  activeId = entry?.id;

  if (!entry) {
    nowSwatch.style.background = "var(--muted)";
    nowStatus.textContent = "Celebration paused";
    nowName.textContent = "None";
    nowGreeting.textContent = "Pick any festival below to preview";
    if (syncUrl) updateUrl(undefined);
    updateButtons();
    return;
  }

  nowSwatch.style.background = entry.accent;
  nowStatus.textContent =
    todayTheme?.id === entry.id ? "Active today" : `Previewing · ${entry.when}`;
  nowName.textContent = entry.name;
  nowGreeting.textContent = `“${entry.greeting}”`;
  previewParam.textContent = `?confetti=${entry.id}`;
  if (syncUrl) updateUrl(entry.id);
  updateButtons();

  const loaded = allThemes[entry.id];
  if (loaded) {
    const activeLabel =
      todayTheme?.id === entry.id
        ? "Active today"
        : `Previewing · ${entry.when}`;
    activeStop = mountTheme(loaded, {
      onToggle: (active) => {
        nowStatus.textContent = active
          ? activeLabel
          : "Hidden · Click bottom-right tab to restore";
      },
    });
  }
}

for (const entry of ordered) {
  const card = document.createElement("button");
  card.type = "button";
  card.className = "festival-card";
  card.dataset.id = entry.id;
  card.setAttribute("aria-pressed", "false");

  const isToday = todayTheme?.id === entry.id;
  card.innerHTML = `
    <div class="card-top">
      <span class="card-when">
        <span class="dot" style="background:${entry.accent}"></span>
        ${entry.when}
      </span>
      ${isToday ? '<span class="badge-today">Today</span>' : ""}
    </div>
    <div class="card-name">${entry.name}</div>
    <div class="card-greeting">“${entry.greeting}”</div>
    <div class="card-next">${formatNext(entry)}</div>
  `;
  card.addEventListener("click", () => {
    void selectTheme(activeId === entry.id ? undefined : entry);
  });
  grid.append(card);
}

function step(delta: number): void {
  const idx = activeId ? ordered.findIndex((t) => t.id === activeId) : -1;
  const nextIdx =
    idx === -1
      ? delta > 0
        ? 0
        : ordered.length - 1
      : (idx + delta + ordered.length) % ordered.length;
  void selectTheme(ordered[nextIdx]);
}

prevBtn.addEventListener("click", () => step(-1));
nextBtn.addEventListener("click", () => step(1));
stopBtn.addEventListener("click", () => void selectTheme(undefined));

surpriseBtn.addEventListener("click", () => {
  const others = ordered.filter((t) => t.id !== activeId);
  const pick = others[Math.floor(Math.random() * others.length)];
  void selectTheme(pick);
});

todayBtn.addEventListener("click", () => {
  void selectTheme(todayTheme);
});

function isDarkMode(): boolean {
  const explicit = document.documentElement.dataset.theme;
  if (explicit === "dark") return true;
  if (explicit === "light") return false;
  return matchMedia("(prefers-color-scheme: dark)").matches;
}

function syncThemeToggle(): void {
  themeToggle.textContent = isDarkMode() ? "Light mode" : "Dark mode";
}

themeToggle.addEventListener("click", () => {
  document.documentElement.dataset.theme = isDarkMode() ? "light" : "dark";
  syncThemeToggle();
});
syncThemeToggle();

copyBtn.addEventListener("click", async () => {
  const text = embedCode.textContent ?? "";
  try {
    await navigator.clipboard.writeText(text);
    copyBtn.textContent = "Copied!";
    setTimeout(() => {
      copyBtn.textContent = "Copy snippet";
    }, 1800);
  } catch {
    copyBtn.textContent = "Select & copy";
  }
});

// Pick initial preview: ?confetti=<id> -> today's theme -> next upcoming festival.
const requested = new URLSearchParams(location.search).get("confetti")?.trim();
if (requested === "off" || requested === "none") {
  void selectTheme(undefined, false);
} else {
  const forced = requested
    ? ordered.find((t) => t.id === requested)
    : undefined;
  const upcoming = ordered
    .map((entry) => ({ entry, next: nextOccurrence(entry.runsOn, today) }))
    .filter((item): item is { entry: ThemeEntry; next: Date } => !!item.next)
    .sort((a, b) => a.next.getTime() - b.next.getTime())[0]?.entry;

  void selectTheme(forced ?? todayTheme ?? upcoming ?? ordered[0], false);
}
