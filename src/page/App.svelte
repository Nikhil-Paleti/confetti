<script lang="ts">
  import { tick } from "svelte";
  import { MediaQuery } from "svelte/reactivity";
  import { Badge, Button, Card, Icon, PageHeader, Subhead } from "mica";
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

  <section>
    <Subhead title="Themes" class="controls">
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
    </Subhead>
    <ul>
      {#each list as theme (theme.id)}
        <Card
          element="li"
          label={theme.name}
          selected={theme.id === picked}
          onclick={() => pick(theme.id === picked ? undefined : theme.id)}
        >
          <span class="name">{theme.name}</span>
          <span class="when">{theme.when}</span>
          <span class="foot">
            <Badge size="sm" color={theme.accent}>
              {theme.id === today?.id ? "Today" : date.format(theme.next)}
            </Badge>
          </span>
        </Card>
      {/each}
    </ul>
  </section>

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
    /* Room for the themes, which sit along the bottom of the screen. */
    padding: 0 var(--mica-space-5) 200px;
  }
  @media (min-width: 900px) {
    main {
      padding-inline: var(--mica-space-10);
    }
  }
  /* In line with the cards. */
  main :global(.mica-page-header-bar) {
    padding-inline: 0;
  }
  section {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: var(--mica-space-2);
  }
  /* In reach while the cards scroll. */
  section :global(.controls) {
    position: sticky;
    top: 0;
    z-index: var(--mica-z-sticky);
    padding-block: var(--mica-space-1);
    background: var(--mica-surface);
  }
  /* As many columns as fit, as on the skills site. */
  ul {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(min(100%, 300px), 1fr));
    gap: var(--mica-space-3);
    padding: 0;
  }
  .name {
    font: var(--mica-type-title-medium);
  }
  .when {
    color: var(--mica-on-surface-variant);
  }
  .foot {
    display: flex;
  }
  p code {
    white-space: nowrap;
  }
</style>
