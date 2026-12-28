<script lang="ts">
  import { tick } from "svelte";
  import { MediaQuery } from "svelte/reactivity";
  import {
    Badge,
    Button,
    Icon,
    ListGroup,
    ListRow,
    PageHeader,
    Subhead,
  } from "mica";
  import { mountTheme, themes } from "../themes";
  import { allThemes } from "../themes/all";
  import { nextOccurrence } from "../themes/shared/dates";

  const script =
    '<script type="module" src="https://nikhil-paleti.github.io/confetti/v1.js"><\/script>';

  // Where two themes share a day, the first in the list has it.
  const themeOn = (day: Date) => themes.find((theme) => theme.runsOn(day));
  const now = new Date();
  const today = themeOn(now);
  const list = themes
    .map((theme) => ({
      ...theme,
      next: nextOccurrence((day) => themeOn(day) === theme, now)!,
    }))
    .sort((a, b) => +a.next - +b.next);
  const date = new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
  });

  // ?confetti=<id> picks a theme and ?confetti=off none, as on any site.
  const asked = new URLSearchParams(location.search).get("confetti");
  let picked = $state(
    asked === "off"
      ? undefined
      : (list.find((theme) => theme.id === asked) ?? list[0])?.id,
  );

  $effect(() => {
    if (picked) return mountTheme(allThemes[picked]!);
  });

  function pick(id?: string) {
    picked = id;
    history.replaceState(null, "", `?confetti=${id ?? "off"}`);
  }

  async function step(by: number) {
    const from = list.findIndex((theme) => theme.id === picked);
    const to = from < 0 && by < 0 ? list.length - 1 : from + by;
    pick(list.at(to % list.length)!.id);
    await tick();
    document
      .querySelector("main [aria-current]")
      ?.scrollIntoView({ block: "center" });
  }

  const system = new MediaQuery("(prefers-color-scheme: dark)");
  let chosen: boolean | undefined = $state();
  const dark = $derived(chosen ?? system.current);
  $effect(() => {
    if (chosen !== undefined)
      document.documentElement.dataset.theme = chosen ? "dark" : "light";
  });

  let copied = $state(false);
  async function copy() {
    await navigator.clipboard.writeText(script);
    copied = true;
    setTimeout(() => (copied = false), 1500);
  }
</script>

<main>
  <PageHeader
    title="confetti"
    description="Holiday themes for my websites"
    size="lg"
  >
    {#snippet actions()}
      <Button
        variant="ghost"
        label={dark ? "Light theme" : "Dark theme"}
        onclick={() => (chosen = !dark)}
      >
        {#snippet icon()}<Icon name={dark ? "sun" : "moon"} />{/snippet}
      </Button>
      <Button
        variant="ghost"
        label="GitHub"
        href="https://github.com/Nikhil-Paleti/confetti"
      >
        {#snippet icon()}<Icon name="external" />{/snippet}
      </Button>
    {/snippet}
  </PageHeader>

  <ListGroup title="Themes" collapsible={false} sticky>
    {#snippet actions()}
      <Button variant="ghost" disabled={!picked} onclick={() => pick()}>
        Turn off
      </Button>
      <Button variant="ghost" label="Previous theme" onclick={() => step(-1)}>
        {#snippet icon()}<Icon name="chevron-left" />{/snippet}
      </Button>
      <Button variant="ghost" label="Next theme" onclick={() => step(1)}>
        {#snippet icon()}<Icon name="chevron-right" />{/snippet}
      </Button>
    {/snippet}
    {#each list as theme (theme.id)}
      <ListRow
        current={theme.id === picked}
        onclick={() => pick(theme.id === picked ? undefined : theme.id)}
      >
        {theme.name}
        {#snippet description()}{theme.when}{/snippet}
        {#snippet end()}
          <Badge color={theme.accent}>
            {theme.id === today?.id ? "Today" : date.format(theme.next)}
          </Badge>
        {/snippet}
      </ListRow>
    {/each}
  </ListGroup>

  <section>
    <Subhead title="Add it to a site">
      {#snippet actions()}
        <Button variant="ghost" onclick={copy}>
          {#snippet icon()}<Icon name={copied ? "check" : "copy"} />{/snippet}
          {copied ? "Copied" : "Copy"}
        </Button>
      {/snippet}
    </Subhead>
    <pre><code>{script}</code></pre>
    <p>
      Put this in the page's head. Add <code>?confetti={picked ?? "snow"}</code>
      to the site's address to preview a theme, or <code>?confetti=off</code> to hide
      it.
    </p>
  </section>
</main>

<style>
  main {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: var(--mica-space-6);
    max-width: calc(var(--mica-content-width) + 2 * var(--mica-space-4));
    margin: 0 auto;
    /* Room for the themes, which sit along the bottom of the screen. */
    padding: 0 var(--mica-space-4) 200px;
  }
  section {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: var(--mica-space-2);
    /* In line with the list's own text. */
    padding: 0 var(--mica-space-4);
  }
  p code {
    white-space: nowrap;
  }
</style>
