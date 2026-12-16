# Contributing to GOTY Atlas

Thanks for helping! Bug reports, data fixes and new award shows are all welcome.

## Quick start

```bash
git clone https://github.com/ineam/goty-atlas.git
cd goty-atlas
npm install
npm run dev        # http://localhost:5173/goty-atlas/
```

## Ways to contribute

- **Report a bug** or a wrong winner / cover → open an issue with the template.
- **Fix data**: datasets live in `src/data/*.json` and are *generated*. Prefer fixing the parser in
  `scripts/sources/` (or the category grouping in `scripts/groups.mjs`) and re-running
  `npm run data:<show>` (`tga`, `gj`, `gdc`, `steam`) instead of editing JSON by hand.
- **Add a show** (BAFTA, D.I.C.E., Japan Game Awards…):
  1. add `scripts/sources/<show>.mjs` returning `{ years: [{ year, categories: [{ name, group, winner, nominees }] }] }`
  2. register it in `scripts/build.mjs`
  3. add its theme variables in `src/styles.css` (`[data-show='<id>']`) and an entry in `src/lib/shows.js`
- **Covers**: `npm run covers` fills missing artwork from Steam, Wikidata, Wikipedia and iTunes.

## Guidelines

- Keep commits small and use [Conventional Commits](https://www.conventionalcommits.org/) (`feat:`, `fix:`, `docs:`…).
- Run `npm run build` before opening a pull request.
- Be polite to upstream APIs: the data scripts are intentionally slow and cache their results in
  `scripts/.cache.json` (git-ignored).
- Do not commit scraped images; the app hot-links cover art.

## Licence

By contributing you agree that your contributions are released under the [MIT licence](LICENSE).

## Translations

UI strings live in `src/i18n/<lang>.json` (English is the reference). To fix a translation edit that file; to add a language copy `en.json`, translate it, register it in `src/i18n/index.jsx` and `src/i18n/detect.js`, then run `npm run i18n:check` (it verifies every key and placeholder). Game titles and official award names are intentionally left untouched.

Language detection lives in `src/i18n/detect.js`: URL `?lang=` > saved choice > first supported language of the browser list > English. All Chinese variants map to Simplified Chinese, and no location or timezone is used. `npm run test:detect` covers the rules.
