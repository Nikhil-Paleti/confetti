# confetti

Holiday themes for websites and apps, in one line.

Visit the **[live showcase & calendar](https://nikhil-paleti.github.io/confetti/)** to preview all 13 celebrations in light or dark mode.

## Use it

Put this line in the page's `<head>`:

<!-- prettier-ignore -->
```html
<script type="module" src="https://nikhil-paleti.github.io/confetti/v1.js"></script>
```

It checks today's date in the visitor's local clock and lazily loads today's celebration, if there is one. On ordinary days `v1.js` stays under 2 KB and leaves the page untouched. If the page has a Content-Security-Policy, add `https://nikhil-paleti.github.io/confetti/` to `script-src` (styles use `CSSStyleSheet` / `adoptedStyleSheets`, so no `unsafe-inline` is needed).

### Preview any festival anytime

- Append `?confetti=<id>` to any page using `v1.js` (for example `?confetti=diwali`, `?confetti=holi`, `?confetti=snow`).
- Append `?confetti=off` to temporarily silence the active celebration on a page.

## Celebrations included

Each theme brings its own ambient visual scene and corner characters holding an in-world greeting sign that politely ducks behind scrolling text, images, and controls. Shorter festivals automatically take precedence over longer seasons they fall inside:

| Celebration              | ID                    | Greeting                | When                             |
| ------------------------ | --------------------- | ----------------------- | -------------------------------- |
| New Year                 | `new-year`            | Happy New Year!         | Dec 31 – Jan 2                   |
| Makar Sankranti / Pongal | `sankranti`           | Happy Sankranti!        | Jan 14 – Jan 15                  |
| Lunar New Year           | `lunar-new-year`      | Happy Lunar New Year!   | Jan–Feb (Lunar, Eve – Day 3)     |
| Valentine's Day          | `valentine`           | Happy Valentine's Day!  | Feb 14                           |
| Holi                     | `holi`                | Happy Holi!             | Feb–Mar (Lunar, 2 days)          |
| Spring & Cherry Blossoms | `spring`              | Happy Spring!           | Mar 20 – Apr 10                  |
| Fourth of July           | `july-fourth`         | Happy 4th of July!      | Jul 4                            |
| Indian Independence Day  | `independence-day-in` | Happy Independence Day! | Aug 15                           |
| Halloween                | `halloween`           | Happy Halloween!        | Oct 25 – Oct 31                  |
| Diwali                   | `diwali`              | Happy Diwali!           | Oct–Nov (Lunar, 3 days)          |
| Thanksgiving             | `thanksgiving`        | Happy Thanksgiving!     | 4th Thu of Nov (Thu–Fri)         |
| Christmas                | `christmas`           | Merry Christmas!        | Dec 24 – Dec 25                  |
| Snow season              | `snow`                | Happy holidays!         | Nov (Thanksgiving week) – Jan 10 |

## Turn it off

- On one site: remove the `<script>` line (or test with `?confetti=off`).
- Everywhere: take the theme out of the list in `src/themes/index.ts`.

## Add a theme

1. Add a new folder under `src/themes/<id>/` exporting a `Theme` (with `id`, `name`, `greeting`, `when`, `accent`, `runsOn`, `css`, and `start()` returning a cleanup function).
2. Add its schedule rule to `src/themes/schedule.ts` and register it in `src/themes/index.ts` (shorter festivals above longer seasons).
3. Run `./dev.sh` to preview it in the showcase and `./dev.sh verify` to check formatting, types, tests, and the build. Both need only Docker.

A merge to `main` puts it live on every site via GitHub Pages.
