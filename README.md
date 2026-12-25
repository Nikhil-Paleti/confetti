# confetti

Holiday themes for my websites and apps, in one line.

Visit the **[live showcase](https://nikhil-paleti.github.io/confetti/)** to preview themes in light and dark mode.

## Use it

Put this line in the page's `<head>`:

<!-- prettier-ignore -->
```html
<script type="module" src="https://nikhil-paleti.github.io/confetti/v1.js"></script>
```

It checks today's date in the visitor's local clock and lazily loads today's theme, if there is one. On ordinary days `v1.js` stays under 1 KB and leaves the page untouched. If the page has a Content-Security-Policy, add `https://nikhil-paleti.github.io/confetti/` to `script-src` (styles use `CSSStyleSheet` / `adoptedStyleSheets`, so no `unsafe-inline` is needed).

### Preview any theme anytime

- Append `?confetti=<id>` to any page using `v1.js` (for example `?confetti=new-year` or `?confetti=snow`).
- Append `?confetti=off` to temporarily silence the active theme on a page.

## Themes

Shorter holidays take priority over longer seasons they fall inside:

| Celebration | ID         | Greeting        | When                             |
| ----------- | ---------- | --------------- | -------------------------------- |
| New Year    | `new-year` | Happy New Year! | Dec 31 – Jan 2                   |
| Snow season | `snow`     | Happy holidays! | Nov (Thanksgiving week) – Jan 10 |

## Turn it off

- On one site: remove the `<script>` line (or test with `?confetti=off`).
- Everywhere: take the theme out of the list in `src/themes/index.ts`.

## Add a theme

1. Add a new folder under `src/themes/<id>/` exporting a `Theme` (with `id`, `name`, `greeting`, `when`, `accent`, `runsOn`, `css`, and `start()` returning a cleanup function).
2. Add its schedule rule to `src/themes/schedule.ts` and register it in `src/themes/index.ts` and `src/themes/all.ts`.
3. Run `./dev.sh` to preview it in the showcase and `./dev.sh verify` to check formatting, types, tests, and the build. Both need only Docker.

A merge to `main` puts it live on every site via GitHub Pages.
