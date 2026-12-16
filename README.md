<div align="center">

<img src="docs/social-preview.jpg" alt="GOTY Atlas" width="100%" />

# 🏆 GOTY Atlas

### Every winner. Every nominee. Every year. Four game award shows, side by side.

[![Live demo](https://img.shields.io/badge/▶_Live_demo-ineam.github.io/goty--atlas-f5c542?style=for-the-badge&labelColor=0b0d14)](https://ineam.github.io/goty-atlas/)

[![Deploy](https://img.shields.io/github/actions/workflow/status/ineam/goty-atlas/deploy.yml?branch=main&label=deploy&logo=githubactions&logoColor=white&style=flat-square)](https://github.com/ineam/goty-atlas/actions/workflows/deploy.yml)
[![Release](https://img.shields.io/github/v/release/ineam/goty-atlas?display_name=tag&sort=semver&style=flat-square&color=f5c542)](https://github.com/ineam/goty-atlas/releases)
[![Last commit](https://img.shields.io/github/last-commit/ineam/goty-atlas?style=flat-square&color=7c8cff)](https://github.com/ineam/goty-atlas/commits/main)
[![License: MIT](https://img.shields.io/github/license/ineam/goty-atlas?style=flat-square&color=2fe0c4)](LICENSE)
[![Stars](https://img.shields.io/github/stars/ineam/goty-atlas?style=flat-square&logo=github&color=ff9d2e)](https://github.com/ineam/goty-atlas/stargazers)
[![Repo size](https://img.shields.io/github/repo-size/ineam/goty-atlas?style=flat-square&color=ff6b81)](https://github.com/ineam/goty-atlas)

![React](https://img.shields.io/badge/React-18-61dafb?style=flat-square&logo=react&logoColor=black)
![Vite](https://img.shields.io/badge/Vite-5-646cff?style=flat-square&logo=vite&logoColor=white)
![Framer Motion](https://img.shields.io/badge/Framer_Motion-11-ff0055?style=flat-square&logo=framer&logoColor=white)
![Data](https://img.shields.io/badge/data-Wikipedia_·_Wikidata_·_Steam-1f6feb?style=flat-square&logo=wikipedia&logoColor=white)
![PRs welcome](https://img.shields.io/badge/PRs-welcome-brightgreen?style=flat-square)

**🌍 English** · [العربية](README.ar.md) · [Español](README.es.md) · [中文](README.zh.md) · [हिन्दी](README.hi.md)

[**Live demo**](https://ineam.github.io/goty-atlas/) · [**Report a bug**](https://github.com/ineam/goty-atlas/issues/new?template=bug_report.yml) · [**Suggest a show**](https://github.com/ineam/goty-atlas/issues/new?template=add_show.yml) · [**Contribute**](CONTRIBUTING.md)

<br />

<img src="docs/demo.gif" alt="GOTY Atlas demo" width="88%" />

</div>

---

## ✨ Why GOTY Atlas?

*Did the fans, the critics, the developers and Steam players ever agree on the Game of the Year?*
GOTY Atlas puts **The Game Awards**, the **Golden Joystick Awards**, the **GDC Awards** and the **Steam Awards** in one place, with cover art, so you can browse a ceremony, follow a category through the years, hunt a game's whole awards history, or see at a glance where the shows disagree.

## 🧩 Features

| | |
|---|---|
| 🗓️ **Ceremonies** | Pick a year and get the Game of the Year hero, its nominees and every category. |
| 🏷️ **Categories** | One category type (RPG, Indie, Mobile, Narrative…) across all years, as a timeline. |
| 🎮 **Games** | A searchable poster wall; open a game for its complete wins and nominations. |
| 📊 **Leaderboards** | Most wins, most nominations, *nominated but never won*, and the biggest sweep of each year. |
| 🔀 **Compare** | A Game of the Year agreement matrix across shows, plus games honoured at several shows. |
| 🔎 **Search & share** | Press `/` or `Ctrl+K` to find any game across all shows. Every view has its own link (`#/tga/2023`, `#/tga/2023/game/elden-ring`), and the back button works. |
| 🎨 **Per-show themes** | Gold, red, teal and blue, so you always know where you are. |
| 🖼️ **99% covers** | Wikipedia first, then Steam, Wikidata, and the iTunes API as fallbacks. |
| 🌍 **5 languages** | English, العربية (right-to-left), Español, 中文, हिन्दी — detected from your browser on the first visit and remembered afterwards; switch any time in the header or open `?lang=ar`. |
| 🌗 **Light & dark** | Follows your system by default; the ☀️/🌙/🖥️ button in the header cycles light, dark and system, and your choice is remembered. Both palettes pass WCAG AA contrast, checked in CI (`npm run a11y:contrast`). |
| 📱 **Responsive** | Works from a phone to a wide monitor. |

## 🖼️ Screenshots

<table>
  <tr>
    <td width="50%"><img src="docs/screenshots/home.jpg" alt="Main menu" /><br /><sub><b>Main menu</b>: a card per show, plus Compare</sub></td>
    <td width="50%"><img src="docs/screenshots/ceremony.jpg" alt="Ceremony" /><br /><sub><b>Ceremony</b>: Game of the Year hero and categories</sub></td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/compare.jpg" alt="Compare" /><br /><sub><b>Compare</b>: who agrees on the Game of the Year?</sub></td>
    <td><img src="docs/screenshots/game.jpg" alt="Game history" /><br /><sub><b>Game pop-up</b>: a game's full awards history</sub></td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/golden-joystick.jpg" alt="Golden Joystick" /><br /><sub><b>Golden Joystick</b>: its own red theme</sub></td>
    <td><img src="docs/screenshots/leaderboard.jpg" alt="Leaderboard" /><br /><sub><b>Leaderboard</b>: wins, nominations, sweeps</sub></td>
  </tr>
</table>

<div align="center"><img src="docs/screenshots/mobile.jpg" alt="Mobile view" width="240" /><br /><sub>Mobile</sub></div>

<table>
  <tr>
    <td width="50%"><img src="docs/screenshots/home-light.jpg" alt="Light theme: main menu" /><br /><sub><b>Light theme</b>: main menu</sub></td>
    <td width="50%"><img src="docs/screenshots/compare-light.jpg" alt="Light theme: Compare" /><br /><sub><b>Light theme</b>: Compare</sub></td>
  </tr>
</table>

## 📚 What's inside

| Show | Years | Winners | Nominees | Source |
|---|---|:---:|:---:|---|
| 🏆 **The Game Awards** | 2014 – 2026 | ✅ | ✅ | Wikipedia · thegameawards.com (2026) |
| 🕹️ **Golden Joystick Awards** | 1983 – 2026 | ✅ | ✅ 2012 – 2026 | Wikipedia · 1me.com · GamesRadar |
| 🛠️ **GDC Awards** | 2001 – 2026 | ✅ | ✅ 2017 – 2026 | Wikipedia |
| 🎮 **Steam Awards** | 2016 – 2025 | ✅ | ✅ | Wikipedia |

**By the numbers:** ~1,760 distinct games · 39 category groups · 4 shows · 86 ceremonies. Only games are covered; people and team prizes are left out on purpose.

## 🧭 How it works

```mermaid
flowchart LR
  W[Wikipedia] --> P
  G[1me · GamesRadar] --> P
  P["scripts/sources/*.mjs<br/>(parsers)"] --> J[("src/data/*.json")]
  C["Covers<br/>Wikipedia → Steam → Wikidata → iTunes"] --> J
  J --> A["React + Vite app"]
  A --> D["GitHub Pages"]
```

- **Parsers** turn wikitext tables into one common shape (`years → categories → winner + nominees`).
- **Category grouping** (`scripts/groups.mjs`) maps ~240 award names onto 39 comparable groups.
- **Game identity** (`gameId`) normalises titles (roman numerals, "The …", ™) so the same game matches across shows.
- **The datasets are committed**, so the site builds and deploys without touching any API.

## 🚀 Quick start

```bash
git clone https://github.com/ineam/goty-atlas.git
cd goty-atlas
npm install
npm run dev        # http://localhost:5173/goty-atlas/
npm run build      # static site in dist/
```

<details>
<summary><b>🔄 Rebuilding the data</b> (slow on purpose, it is gentle with Wikipedia)</summary>

```bash
npm run data           # every show
npm run data:tga       # or data:gj · data:gdc · data:steam
npm run covers         # fill missing covers from Steam / Wikidata / Wikipedia / iTunes (and align duplicates)
npm run covers:align   # make every game use one single cover everywhere
npm run check:covers   # CI health check: one cover per game, few gaps
```

Results are cached in `scripts/.cache.json` (git-ignored). A full rebuild takes 30+ minutes.
</details>

## 🗂️ Project structure

```text
goty-atlas/
├── src/
│   ├── views/        # Home, Years, Categories, Games, Leaderboard, Compare
│   ├── components/   # Cover, GameModal
│   ├── lib/          # data model, shows registry, cross-show index
│   └── data/         # generated datasets (tga, goldenjoystick, gdc, steam)
├── scripts/
│   ├── sources/      # one parser per show
│   ├── lib/common.mjs
│   ├── groups.mjs    # category → group mapping
│   └── fill-covers.mjs
├── docs/             # screenshots, demo.gif, social preview
└── .github/          # Pages workflow, issue templates, Dependabot
```

## 🗺️ Roadmap

- [x] Four shows with winners, nominees and cover art
- [x] Cross-show Compare view
- [x] Main menu and per-show themes
- [x] GitHub Pages deployment
- [x] 🌍 Translations: Arabic (RTL), Spanish, Mandarin and Hindi
- [x] 🌗 Light / dark mode switch
- [ ] More shows: BAFTA Games, D.I.C.E., Japan Game Awards
- [ ] Shareable deep links to a game or a ceremony
- [ ] Older Golden Joystick nominee lists (pre-2012)

Have an idea? [Open an issue](https://github.com/ineam/goty-atlas/issues/new/choose).

## 🤝 Contributing

Bug reports, data fixes and new shows are welcome. Read [CONTRIBUTING.md](CONTRIBUTING.md); adding a show is one parser file plus one registry entry.

## 🙏 Credits

Data from **Wikipedia** and **Wikidata** (CC BY-SA), **1me.com**, **GamesRadar+**, the official **thegameawards.com**; cover art from **Wikipedia / Wikimedia Commons**, the **Steam store** and the **Apple iTunes Search API**. Thanks to all of them.

## ⚖️ Disclaimer

An unofficial fan project. Game titles, cover art and trademarks belong to their respective owners and are shown for identification and commentary only. Nothing here is endorsed by The Game Awards, Golden Joystick, GDC or Valve.

## 📄 Licence

Code and compiled datasets are released under the [MIT licence](LICENSE).

<div align="center">

### ⭐ If you enjoy it, a star helps others find it

[![Star History](https://api.star-history.com/svg?repos=ineam/goty-atlas&type=Date)](https://star-history.com/#ineam/goty-atlas&Date)

<sub>Made with ❤️ and a little too much Game of the Year debate · [back to top ↑](#-goty-atlas)</sub>

</div>
