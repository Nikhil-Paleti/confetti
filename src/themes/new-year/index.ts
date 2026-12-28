// The snow and its four animals, with a few small fireworks above them when the
// page opens. The snowman holds up the greeting.
import type { Theme } from "..";
import { schedule } from "../schedule";
import { covered } from "../shared/covered";
import { startSnow } from "../snow";
import snowCss from "../snow/snow.css?raw";
import { playFireworks } from "./fireworks";
import css from "./new-year.css?raw";

/** How long the sign stands on arrival, even over text. A scroll ends it. */
const GREETING_MS = 6000;

function start(sign: HTMLElement): () => void {
  const stop = new AbortController();
  const { signal } = stop;
  let greeting = true;

  // After the greeting, the sign goes down into the snow while it is over text.
  // The keyboard brings it back up, since its button is in the tab order.
  const duck = () => {
    const stay = greeting || sign.querySelector(":focus-visible");
    sign.classList.toggle(
      "down",
      !stay && covered(sign.getBoundingClientRect()),
    );
  };
  const stopSnow = startSnow((layer) => {
    // The snowman is the first of the four.
    const snowman = layer.querySelector("b")!;
    for (const [name, from] of [
      ["--depth", snowman],
      ["--pace", layer],
    ] as const) {
      sign.style.setProperty(name, from.style.getPropertyValue(name));
    }
    duck();
  });

  let wait: ReturnType<typeof setTimeout> | undefined;
  const onScroll = () => {
    greeting = false;
    wait ??= setTimeout(() => {
      wait = undefined;
      duck();
    }, 100);
  };
  addEventListener("scroll", onScroll, {
    capture: true,
    passive: true,
    signal,
  });
  sign.addEventListener("focusin", duck, { signal });
  sign.addEventListener("focusout", duck, { signal });

  let greet: ReturnType<typeof setTimeout> | undefined;
  let stopFireworks: (() => void) | undefined;
  const open = () => {
    stopFireworks = playFireworks(document.querySelector(".confetti-snow")!);
    greet = setTimeout(() => {
      greeting = false;
      duck();
    }, GREETING_MS);
  };
  // In a tab opened in the background, it waits for the visitor.
  if (document.hidden) {
    document.addEventListener("visibilitychange", open, { once: true, signal });
  } else open();

  return () => {
    stop.abort();
    clearTimeout(wait);
    clearTimeout(greet);
    stopFireworks?.();
    stopSnow();
    sign.classList.remove("down");
  };
}

export const newYear: Theme = {
  id: "new-year",
  name: "New Year",
  greeting: "Happy New Year!",
  about() {
    const today = new Date();
    const eve = today.getMonth() === 11;
    return `January 1, the first day of ${today.getFullYear() + Number(eve)}.`;
  },
  when: "Dec 31 – Jan 1",
  accent: "#eab308",
  runsOn: schedule.newYear,
  css: `${snowCss}\n${css}`,
  start,
};
