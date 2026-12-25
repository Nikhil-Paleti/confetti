# confetti

Holiday themes for my websites and apps.

## Use it

Put this line in the page's `<head>`:

<!-- prettier-ignore -->
```html
<script type="module" src="https://nikhil-paleti.github.io/confetti/v1.js"></script>
```

It runs today's theme, if there is one. If the page has a Content-Security-Policy, add that address to `script-src`.

## Turn it off

- On one site: remove the line.
- Everywhere: take the theme out of the list in `src/themes/index.ts`.

## Add a theme

1. Copy `src/themes/snow/` and change its name, greeting, days, styles and `start()`.
2. Add it to the list in `src/themes/index.ts`.
3. Run `./dev.sh` to see it and `./dev.sh verify` to check it. Both need only Docker.

A merge to `main` puts it live on every site.
