<div align="center">

# 🏆 GOTY Atlas

### 所有获奖者，所有提名，所有年份。

四大游戏奖项，并排呈现。

[![在线演示](https://img.shields.io/badge/▶_在线演示-ineam.github.io/goty--atlas-f5c542?style=for-the-badge&labelColor=0b0d14)](https://ineam.github.io/goty-atlas/)

[English](README.md) · [العربية](README.ar.md) · [Español](README.es.md) · **中文** · [हिन्दी](README.hi.md)

<img src="docs/demo.gif" alt="GOTY Atlas 演示" width="88%" />

</div>

---

## ✨ 这是什么？

*玩家、开发者和 Steam 用户，是否曾在年度游戏上达成一致？*
GOTY Atlas 把 **The Game Awards**、**金摇杆奖**、**GDC 游戏开发者选择奖**和 **Steam 大奖**汇集在一起，并配有游戏封面。你可以浏览某一届典礼、跟踪某个奖项类别的历年变化、查看一款游戏的完整获奖史，或一眼看出各奖项的分歧。

## 🧩 功能

| | |
|---|---|
| 🗓️ **颁奖典礼** | 选择年份，查看年度游戏、其提名和所有奖项类别。 |
| 🏷️ **奖项类别** | 以时间线查看某一类别（角色扮演、独立、手游、叙事……）的历年获奖者。 |
| 🎮 **游戏** | 可搜索的海报墙；打开游戏即可查看它的全部获奖与提名。 |
| 📊 **排行榜** | 获奖最多、提名最多、*提名最多却从未获奖*，以及每年的最大赢家。 |
| 🔀 **对比** | 各奖项的年度游戏共识矩阵，以及在多个奖项中获奖的游戏。 |
| 🔎 **搜索与分享** | 按 `/` 或 `Ctrl+K` 即可在所有奖项中查找游戏。每个视图都有自己的链接（`#/tga/2023`、`#/tga/2023/game/elden-ring`），后退按钮可用。 |
| 🌍 **5 种语言** | English、العربية（支持从右到左）、Español、中文、हिन्दी。 |

## 📚 数据

| 奖项 | 年份 | 提名 |
|---|---|:---:|
| 🏆 The Game Awards | 2014 – 2026 | ✅ |
| 🕹️ 金摇杆奖 | 1983 – 2026 | ✅ 2012 – 2026 |
| 🛠️ GDC 奖 | 2001 – 2026 | ✅ 2017 – 2026 |
| 🎮 Steam 大奖 | 2016 – 2025 | ✅ |

数据来源：维基百科、Wikidata、1me.com、GamesRadar+ 及各奖项官网。封面：维基百科 / 维基共享资源、Steam 与 iTunes API。

## 🚀 快速开始

```bash
git clone https://github.com/ineam/goty-atlas.git
cd goty-atlas
npm install
npm run dev        # http://localhost:5173/goty-atlas/
```

首次访问时会根据浏览器语言自动选择并记住；你可随时切换，也可在网址后加上 `?lang=zh`。更多细节、示意图和路线图请见[英文 README](README.md)。

## 🤝 参与贡献与许可

欢迎提交问题报告、数据修正、新的奖项以及**翻译**，请阅读 [CONTRIBUTING.md](CONTRIBUTING.md)。代码与数据采用 [MIT](LICENSE) 许可。这是非官方的粉丝项目；游戏名称、封面与商标归其各自所有者所有。
