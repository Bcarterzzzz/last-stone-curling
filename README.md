# 最后一壶 LAST STONE

一款完整、原创的冰壶游戏。入口 `game/index.html`，无构建、零外部依赖，
资源均为相对路径，双击即可在桌面浏览器离线运行，无需联网、无需安装。

**差异化设计**：转播式镜头（主画面聚焦当前区段、石壶放大，右上角画中画
大本营特写，底部比分 ticker，可切换整道全景）；角色化对手「老周·周铁壶」
（爱击打不爱守，投壶前台词预告战术，倾向可读）；教练模式（金色建议线路
+ 一句理由）；本地双人 hotseat。暖阳纸感配色，避开深蓝极光套路。

## 玩法

- **赛制**：4 局（Ends），每局红蓝两队各投 4 壶，交替投壶。
- **后手（Hammer）**：每局最后一壶由后手方投出；得分方下一局交出后手，
  空白局（营垒内无壶）后手不变——与真实冰壶规则一致。
- **计分**：一局投完后，营垒内离圆心最近的壶所属队伍得分；
  得分 = 该队所有比对方最近壶更靠近圆心的壶数。
- **出界规则**：壶滑出边线或越过背线即移出；未过前掷线（Hog Line）
  且未碰到任何壶的壶同样移出。
- **物理**：冰面摩擦、旋转带来的弯曲（Curl，速度越慢弯得越明显）、
  壶与壶之间的弹性碰撞、击打与保护壶战术均可实现。

## 模式

- **对战 AI**：三档难度（入门 / 进阶 / 大师）。AI 会判断局势：
  对方占优时击打、自己占优时放保护壶（大师）、其余投向圆心，
  并用轨迹模拟反推角度抵消旋转弯曲，误差随难度减小。
- **本地双人 hotseat**：红蓝两队轮流在同一台电脑上投壶。
- **教练模式**：投壶前给出建议线路（金色虚线）与一句理由，可开关。
- **转播镜头**：主画面跟随当前区段，画中画盯大本营；可切整道全景。
- **练习模式**：连投 8 壶，结算进营垒壶数与距圆心最近距离。

## 操作

| 操作 | 方式 |
| --- | --- |
| 瞄准方向 | 鼠标在冰面上移动，或方向滑杆 / `←` `→` |
| 力度 | 力度滑杆 / `↑` `↓`；或按住投壶键（或空格）蓄力、松开投出 |
| 旋转 | 左旋 / 直行 / 右旋按钮，或 `A` / `S` / `D` |
| 投壶 | 点击「投壶」按钮，或松开蓄力的空格 |
| 扫冰 | 壶滑行时按住「扫冰」按钮或空格：减小摩擦、压制旋转，消耗体力条 |

瞄准时冰面会显示轨迹预览点与预计停点（不含碰撞），
方便判断力度与旋转的配合；扫冰可以救回偏短、偏弯的壶。

## 仓库结构

- `game/index.html` — 游戏入口（键盘 + 鼠标，离线可玩）
- `game/css/style.css` — 暖阳纸感界面样式
- `game/js/core.js` — 常量、全局状态、对手人设
- `game/js/match.js` — 对局流程、回合、计分、结算
- `game/js/ai.js` — 老周 AI 战术与教练建议
- `game/js/physics.js` — 摩擦、旋转、扫冰、碰撞
- `game/js/render.js` — 转播镜头、画中画、ticker、冰面渲染
- `game/js/ui.js` — 比分牌与按钮
- `game/js/input.js` — 鼠标/键盘/蓄力/扫冰输入
- `game/js/main.js` — 主循环与演示场景（`?scene=cover|sweep|opponent|scoring`）
- `screenshots/` — 4 张真实渲染截图（封面为第一张，含一张完整俯视全景）
- `main.ts` — Node 22 标准库打包入口：复制 `game/`、`screenshots/` 到
  `/output` 并生成 `dossier.json`（vendor 接口占位见文件头注释）
- `LICENSE` — MIT

[![make.fun · best-curling-game-20261228-2125](https://make.fun/badge/best-curling-game-20261228-2125.svg)](https://make.fun/bounty/best-curling-game-20261228-2125?utm_source=github&utm_medium=readme&utm_campaign=best-curling-game-20261228-2125)
[![rank](https://make.fun/badge/best-curling-game-20261228-2125/Bcarterzzzz/last-stone-curling/rank.svg)](https://make.fun/bounty/best-curling-game-20261228-2125/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-curling-game-20261228-2125)
[![reward](https://make.fun/badge/best-curling-game-20261228-2125/Bcarterzzzz/last-stone-curling/reward.svg)](https://make.fun/bounty/best-curling-game-20261228-2125?utm_source=github&utm_medium=readme&utm_campaign=best-curling-game-20261228-2125)
