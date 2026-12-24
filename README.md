# Pack It or Chuck It

A pixel-art packing game for phone and computer browsers. Two friends pack the same trip separately, then see how alike they pack. Nobody gets a solo score. Everything (art, font, sound) is drawn by code. There is no server.

## Run it

Needs Node.js 20 or newer.

```sh
npm install
npm run dev
```

Open the address it prints (http://127.0.0.1:5173). Useful pages: `/?sheet` shows every picture, `/?font` shows the font.

Before committing, run every check:

```sh
npx playwright install chromium webkit
npm run check
npm run e2e
```

`npm run check` runs the type check, the unit tests (rules, balance, launch rules), the build and a no-network playthrough. `npm run e2e` plays the whole game in Chromium and WebKit and saves screenshots to `playtest/`. If port 5173 is taken by another project, set `PW_PORT=5180` (or any free port) for both.

## Change a joke

All items, values and jokes live in the markdown tables in `packs/`. Edit a cell, save, and the dev server reloads. For example, in `packs/singapore.md` change the `Line` of `golf`.

The build checks every table and stops with a message naming the file and the item if something is off, for example a value that is not even or a line over 54 characters. To check the packs on their own:

```sh
npx vitest run tests/content.test.ts
```

`ACTIVE_PACK` at the top of `tasks.md` chooses the pack (`singapore`, `aussie` or `aussie_asian`).

## Publish

```sh
SITE_URL=https://example.com/ npm run build
```

This writes a static folder, `dist/`. Upload everything in it to any static web host. `SITE_URL` is the address the game will live at. It makes the link preview picture an absolute URL, which some chat apps need. To try the built folder locally first:

```sh
npm run preview
```
