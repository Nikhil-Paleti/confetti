# confetti

Holiday themes for my websites and apps. Preview them at [nikhil-paleti.github.io/confetti](https://nikhil-paleti.github.io/confetti/).

## Use it

Put this line in the page's `<head>`:

<!-- prettier-ignore -->
```html
<script type="module" src="https://nikhil-paleti.github.io/confetti/v1.js"></script>
```

It runs today's theme, if there is one. Append `?confetti=<id>` to preview a theme on any day, or `?confetti=off` to hide it. If the page has a Content-Security-Policy, add `https://nikhil-paleti.github.io/confetti/` (with the trailing slash) to `script-src`.

## Turn it off

- On one site: remove the line.
- Everywhere: take the theme out of the list in `src/themes/index.ts`.

## Add a theme

1. Add a folder under `src/themes/` with its name, greeting, days, styles and `start()`.
2. Add it to `src/themes/schedule.ts`, `src/themes/index.ts` and `src/themes/all.ts`.
3. Run `./dev.sh` to see it and `./dev.sh verify` to check it. Both need only Docker.

A merge to `main` puts it live on every site.
