# GOTY Atlas

[![Deploy](https://github.com/ineam/goty-atlas/actions/workflows/deploy.yml/badge.svg)](https://github.com/ineam/goty-atlas/actions/workflows/deploy.yml)
**Live:** https://ineam.github.io/goty-atlas/

An interactive explorer for four video game award shows — **The Game Awards**, **Golden Joystick Awards**, **GDC Awards** and **Steam Awards** — with winners, nominees, cover art and a cross-show comparison.

## Run

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # static site in dist/
```

## Views

- **Ceremonies** – pick a year, see the Game of the Year hero and every category.
- **Categories** – one category type across all years as a timeline.
- **Games** – searchable poster wall with wins / nominations; click for the full history.
- **Leaderboard** – most wins, most nominations, never-won, biggest sweep of each year.
- **Main menu** – landing screen with a card per show; **Compare** is the 5th entry of the menu (Game of the Year agreement matrix across shows and games honoured at several shows).

## Data

Datasets live in `src/data/*.json` (committed, so the app runs right after cloning).

| Show | Coverage | Source |
| --- | --- | --- |
| The Game Awards | 2014–2026, winners + nominees | Wikipedia, thegameawards.com (2026) |
| Golden Joystick | 1983–2026 winners; nominees 2012–2026 | Wikipedia, 1me.com, GamesRadar |
| GDC Awards | 2001–2026 winners; nominees 2017–2026 | Wikipedia |
| Steam Awards | 2016–2025, winners + nominees | Wikipedia |

Cover art comes from Wikipedia / Wikimedia Commons, with fallbacks to the Steam store, Wikidata and the Apple iTunes Search API (pm run covers).

Rebuild the data (slow – it queries Wikipedia politely, one batch at a time):

```bash
npm run data        # every show
npm run data:tga    # or: data:gj, data:gdc, data:steam
```

Parsers are in `scripts/sources/`, shared logic in `scripts/lib/common.mjs`, category grouping in `scripts/groups.mjs`.

## Versions

- `1.0.0` – The Game Awards explorer
- `1.1.0` – Golden Joystick Awards + multi-show architecture
- `1.2.0` – GDC Awards
- `1.2.1` – Golden Joystick nominees
- `1.3.0` – Steam Awards
- `2.0.0` - Compare view
- `2.0.1` - Cover audit: Steam / Wikidata / Wikipedia / iTunes fallbacks, non-game entries removed
- `2.1.0` - Main menu: landing screen and Compare as the fifth menu entry
- `2.1.1` - Renamed to GOTY Atlas
- `2.1.2` - GitHub Pages deployment (Actions workflow, `/goty-atlas/` base path)

Unofficial fan project.

