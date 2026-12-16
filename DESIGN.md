---
name: Bennett
description: 一个前端工程师的工程规格表——作品、写作与开源
colors:
  paper: "#f2f2ee"
  paper-raised: "#ecece6"
  paper-sunk: "#e5e5de"
  ink: "#0e0e0c"
  ink-secondary: "#5a5a52"
  ink-faint: "#6a6a61"
  rule: "#d7d7cf"
  rule-strong: "#8a8a80"
  signal: "#ff481c"
  signal-ink: "#c9350c"
  signal-wash: "rgb(255 72 28 / 0.12)"
  paper-night: "#0c0d0b"
  paper-night-raised: "#131511"
  paper-night-sunk: "#191c17"
  ink-night: "#ecebe3"
  ink-night-secondary: "#a4a49a"
  ink-night-faint: "#7f8176"
  rule-night: "#272a23"
  rule-night-strong: "#6f7467"
  signal-night: "#ff6a3d"
  signal-night-bright: "#ff8a63"
typography:
  display:
    fontFamily: "Inter Tight, PingFang SC, Noto Sans SC, sans-serif"
    fontSize: "clamp(2.25rem, 10.5vw, 5.75rem)"
    fontWeight: 500
    lineHeight: 0.98
    letterSpacing: "-0.055em"
  title:
    fontFamily: "Inter Tight, PingFang SC, Noto Sans SC, sans-serif"
    fontSize: "clamp(2.25rem, 5vw, 4rem)"
    fontWeight: 500
    lineHeight: 1.02
    letterSpacing: "-0.045em"
  heading:
    fontFamily: "Inter Tight, PingFang SC, Noto Sans SC, sans-serif"
    fontSize: "1.5rem"
    fontWeight: 500
    lineHeight: 1.2
    letterSpacing: "-0.02em"
  body:
    fontFamily: "Inter Tight, PingFang SC, Noto Sans SC, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.75
    letterSpacing: "0em"
  small:
    fontFamily: "Inter Tight, PingFang SC, Noto Sans SC, sans-serif"
    fontSize: "0.8125rem"
    fontWeight: 400
    lineHeight: 1.6
    letterSpacing: "0em"
  caption:
    fontFamily: "Inter Tight, PingFang SC, Noto Sans SC, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 400
    lineHeight: 1.5
    letterSpacing: "0em"
  label:
    fontFamily: "IBM Plex Mono, ui-monospace, monospace"
    fontSize: "0.6875rem"
    fontWeight: 400
    lineHeight: 1.2
    letterSpacing: "0.1em"
  stat:
    fontFamily: "Inter Tight, PingFang SC, Noto Sans SC, sans-serif"
    fontSize: "clamp(2.25rem, 4vw, 3.5rem)"
    fontWeight: 500
    lineHeight: 1
    letterSpacing: "-0.05em"
rounded:
  sm: "0px"
  md: "0px"
  lg: "0px"
  xl: "0px"
spacing:
  block: "3rem"
  section: "6rem"
components:
  button-primary:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
    typography: "{typography.label}"
    rounded: "{rounded.md}"
    padding: "0 1rem"
    height: "2.5rem"
  button-primary-hover:
    backgroundColor: "{colors.signal}"
    textColor: "#ffffff"
  button-outline:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    rounded: "{rounded.md}"
    padding: "0 1rem"
    height: "2.5rem"
  button-ghost:
    backgroundColor: "transparent"
    textColor: "{colors.ink-secondary}"
    typography: "{typography.label}"
    rounded: "{rounded.md}"
    padding: "0 0.75rem"
    height: "2.5rem"
  entry:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    rounded: "{rounded.sm}"
    padding: "1.25rem 0"
  section-heading:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    padding: "0 0 0.75rem"
  toc-link:
    backgroundColor: "transparent"
    textColor: "{colors.ink-secondary}"
    typography: "{typography.small}"
    padding: "0.375rem 0"
---

# Design System: Bennett

## Overview

**Creative North Star: "一张正在运行的工程规格表"**

这个站不是作品集模板，而是一张被排版过的工程规格纸。它要传达的不是「我很会设计」，而是「我做事有刻度」：每个区块有编号，每个条目有年份和技术栈，每个数字可核对，每条线都有理由。

纸是偏灰的冷纸（`#f2f2ee`），不是暖米色，也不是纯白；墨是接近黑的炭墨；全站只有一个彩色——信号橙，像印刷校样上的套准标记，只在需要指出位置时出现。版式靠 12 栏、强横线、等宽元数据和巨大的字距收紧来建立秩序，不靠卡片、阴影、渐变或圆角。

形态上它是一张连续的纸：顶栏是 54px 的规格线，首屏是「主叙事 + 能力地图」——大标题与简介在上，四行能力表在下，索引行右侧的数字注脚记项目、文章与 npm 包数量；作品是带编号的单栏行式索引（封面缩略图在前，一屏看全项目数与每条的一句定位），写作是按日期排列的日志，页脚是一行被裁掉下缘的超大字标。详情页把标题区做成规格表（年份 / 技术栈 / 链接），正文落在 8 栏、目录落在 4 栏。

**Key Characteristics:**
- 冷纸 + 炭墨 + 一个信号橙
- 一套无衬线（Inter Tight）负责标题、正文与 UI；等宽（IBM Plex Mono）只做元数据
- 12 栏硬网格，分区线用墨色，条目线用细灰
- 单栏行式索引，封面缩略图在前，不用卡片网格
- 0 圆角，直角是版面基线
- 等宽小标签 + 负字距大标题
- 大面积留白 + 可核对的数字

## Colors

一套三档冷灰加一个信号橙。暗色不是反相，而是把纸换成暖炭、墨换成暖白。

### Primary
- **Signal** (`#ff481c`): 只用于大字号、色块、图形、悬停反色后的强调，以及页脚字标的最后一个字母。它在纸底只有 3.0:1，**不能**承担小字正文。
- **Signal Ink** (`#c9350c`): 同一角色的文字安全版。纸底 4.68:1，用于 10–12px 的编号、链接下划线、当前目录项。小字一律用它。
- **Signal Night** (`#ff6a3d`): 暗色下同一角色的文字版，暗底 6.85:1；`#ff8a63` 只给图形。

### Neutral
- **Paper** (`#f2f2ee`): 页面底。永远不用 `#fff`。
- **Paper Raised** (`#ecece6`): 浮起面——弹层、下拉、输入面板。
- **Paper Sunk** (`#e5e5de`): 代码块、行内码、悬停面、图片占位。
- **Ink** (`#0e0e0c`): 标题与正文。
- **Ink Secondary** (`#5a5a52`): 摘要、说明、导航。纸底 6.3:1。
- **Ink Faint** (`#6a6a61`): 日期、坐标、计数、图注。纸底 4.86:1、下沉面 4.55:1，12px 也过 AA。
- **Rule** (`#d7d7cf`): 条目分隔线、表格线。
- **Rule Strong** (`#8a8a80`): 输入框、表头、需要被看作界面元素的边界，至少 3.1:1。
- **暖炭与配套** (`#0c0d0b` / `#131511` / `#191c17` / `#ecebe3` / `#a4a49a` / `#7f8176` / `#272a23` / `#6f7467`): 暗色模式的同一组角色。

### Named Rules
**The One Signal Rule.** 全站只有一个彩色。一屏内信号橙出现两处以上，就说明有一处该改成墨色加下划线。

**The Graphic vs Text Rule.** `#ff481c` 只给大字号、色块和图形；小字用 `#c9350c`。两者是同一色相的两个明度，不是两种颜色。

**The No Pure White Rule.** 底色只用冷纸；`#fff`、`bg-white` 和纯黑正文一律不出现。

## Typography

**Display / Body Font:** Inter Tight（中文回落 PingFang SC / Noto Sans SC）
**Label / Mono Font:** IBM Plex Mono，只用于标签、日期、坐标、图注、代码与需要对齐的数字

**Character:** Inter Tight 是紧凑的几何无衬线，标题压到负字距后像工程图纸上的字，正文回到 16px / 1.75 又足够耐读。IBM Plex Mono 带一点机械感，但只出现在元数据里——它标记「这是注脚」，不负责表达「技术感」。

### Hierarchy
- **Display** (500, `clamp(2.25rem, 10.5vw, 5.75rem)`, 0.98, -0.055em): 首页与列表页的 `h1`。最多两行，超出就删字。
- **Title** (500, `clamp(2.25rem, 5vw, 4rem)`, 1.02, -0.045em): 文章与项目详情页的 `h1`。
- **Heading** (500, `1.5rem`, 1.2, -0.02em): 条目名、正文 `h2`、卡片标题。
- **Body** (400, `1rem` / 16px, 1.75): 正文与长段落，行宽 68ch。
- **Small** (400, `0.8125rem` / 13px, 1.6): 摘要、说明、列表副行。
- **Caption** (400, `0.75rem` / 12px, 1.5): 日期、图注、计数。全站最小正文档。
- **Label** (400, `0.6875rem` / 11px, 0.1em, 大写): 分区英文注脚、技术栈、坐标。等宽。
- **Note** (400, `0.8125rem` / 13px, 1.6): 规格表里的值。
- **Stat** (500, `clamp(2.25rem, 4vw, 3.5rem)`, 1, -0.05em): 开源数字，配 `tabular-nums`。
- **Masthead** (600, `clamp(3.25rem, 15vw, 13.125rem)`, 0.76, -0.07em): 页脚报头，全站只出现一次，下缘被裁掉。

### Named Rules
**The Two Faces Rule.** 一个页面只用两族：Inter Tight 负责所有标题与正文，IBM Plex Mono 负责所有元数据。没有第三种，也没有衬线。

**The Mono Is Metadata Rule.** 等宽只出现在标签、日期、坐标、图注、代码和数字里。不用它排正文，不用它排大标题，不用它制造「技术感」。

**The Display Stays Under Six Rem Rule.** 展示体上限 5.75rem；再大就是海报，不是规格表。

**The No Italic Rule.** 中文没有真斜体。强调靠字重、信号橙、下划线或一块底色，不用 `italic`。

**The Index Is Not an Eyebrow Rule.** 大标题上方的 `01 — Profile` 是版面索引，用等宽小字；它不是营销眉标，下面必须紧跟一个真正的大标题，一屏只出现一次。

### Table of Contents
- **Style:** 11px 等宽「目录」+ 1px 左轨；当前项换成信号橙、文字转墨色。
- **Placement:** 桌面端 sticky 在右栏（正文 8 / 目录 4）；窄屏折成正文上方的 `<details>`，不重复渲染两份。
- **Source:** 目录由正文标题自动生成，文章正文里不要再手写一份。

## Layout

**版心。** 全站一条 `77.5rem`（1240px）容器，两侧内边距 20px（`sm` 以上 40px），所有页面共用同一个 `PageContainer`。

**栅格。** 12 栏。首页首屏是「主叙事 + 能力地图」：索引行左边是 `01 — Profile`，右边是 `NN projects · NN essays · N packages` 等宽注脚；下面通栏大标题、简介与两个操作；再下面是四行能力表，每行左 2 栏放能力名（13px 中文 + 等宽 9px 英文小注），右 10 栏放「能做的事」（` · ` 分隔）与下一行技术栈（` / ` 分隔）。能力表行间用 1px 细灰线，组名不编号、不排优先级。详情页标题区是 2 / 10，正文与目录是 8 / 4。窄屏全部塌成 6 栏，再窄塌成单栏；能力表塌成标签在上、内容在下。

**节奏。** 分区之间 `--spacing-section: 6rem`，分区内部 `--spacing-block: 3rem`。分区之间永远比分区内的大。

**分隔。** 两层线：分区标题下方一条 1px 墨线；条目之间一条 1px 细灰线。墨线分「章」，灰线分「行」。不用底色块切割，也不用卡片包裹。

**索引。** 作品列表是单栏行式索引：编号 / 16:9 封面缩略图 / 名称 + 一句定位 + 两行介绍 + 技术栈 / 年份 / 箭头，整行悬停反色（墨底纸字），这是全站唯一的大面积反色交互。封面缩略图直角、1px 边线、按顶部对齐裁切（`object-top`），只做入口不做画廊；文章列表沿用同一套行式索引，只是不带封面。

**裁切标记。** 宽屏（≥1280px）四角有 12px 的印刷裁切标记，纯装饰，`pointer-events-none`，不参与点击。

## Elevation & Depth

**平面优先。** 静止的表面上没有阴影，也没有边框 + 阴影的组合。深度靠纸色三档、墨线层级和字号跳跃表达；一个元素需要「浮起来」的唯一理由是它真的离开了文档流——弹层、抽屉、Select 面板、Toast。

### Named Rules
**The Tonal Depth Rule.** 需要层级时，先换纸色，再调字号，最后才考虑阴影。三级之内解决不了的问题，通常是内容该拆。

**The One Elevation Rule.** 一个元素要么有边界（1px 细线），要么有阴影，不同时具备两者。

## Shapes

**直角。** `--radius: 0`。内容、按钮、输入框、弹层一律直角。没有 4px，也没有 6px——圆角不是这套系统的语法。

**细线。** 1px 是排版工具：分章、分条、分栏。它不用来给卡片勾边——这套系统里没有卡片。

**块面。** 封面图 16:9、直角、1px 边线，图注在下方，等宽 9px 大写。图片是规格表里的 FIG，不是浮起的卡片。

## Components

### Buttons
- **Shape:** 直角，高 40px（`px-4 py-2.5`）。
- **Primary:** 墨底纸字，等宽 10px 大写；hover 换成信号橙底白字。
- **Outline:** 透明底 + 墨色 1px 线；hover 换成墨底纸字。
- **Ghost:** 透明底 + 墨次字；hover 换成下沉面。
- **Focus:** 原生可聚焦元素由 base 层统一给 2px 信号橙外描边、2px 偏移。shadcn 组件继续用 `focus-visible:ring-1 ring-ring`，两者不叠加。
- **Disabled:** `opacity-50`，不改颜色，不动布局。

### Tags / Labels
- **Style:** 等宽 9–10px 大写，字距 `0.06–0.1em`，墨微色，斜杠分隔（`Python / FastAPI / PostgreSQL`）。
- **No pills.** 没有底色、没有边框、没有圆角。标签是注脚，不是徽章。
- **While in a list:** 最多三项，超出截断，不换行。

### Rows / Entries
- **Structure:** `编号 | 标题 + 副行 | 技术栈 | 年份 | 箭头`，五列，底部 1px `rule`。
- **Title:** Inter Tight 500，21–24px，负字距 -0.025em；副行 13px 墨次，单行截断。
- **Hover:** 整行 `bg-foreground text-background`；编号转亮橙，副行与元数据降到 60–70% 纸色。
- **Padding:** 纵向 1.25rem，横向 0——文字始终贴齐版心。
- **Thumbnail:** 列表页（`/projects`）每行前放 16:9 封面缩略图（直角、1px 边线、顶部裁切）；首页精选行不加图，封面留给下方的 FIG 大图。

### Capability Table
- **Where:** 只出现在首页首屏，回答「会什么」。不放经历、地点、联系方式，也不写「核心方向」「主攻」这类求职向的排序。
- **Structure:** 四行；左 2 栏能力名（13px 500 墨色 + 等宽 9px 墨微英文注脚），右 10 栏上行是能做的事（13px 墨次，` · ` 分隔），下行是技术栈（等宽 10px 墨微，` / ` 分隔）。
- **Dividers:** 表头一条墨线，行间 1px `rule` 灰线；无编号、无底色、无 hover 反色。
- **Copy:** 只写能力与技术栈，不写「精通 / 熟练」等级；文案走 locales，中英各一份。

### Section Heading
- **Style:** `编号（等宽 10px 信号橙） + 中文名（20px 500） + 英文注脚（等宽 10px 墨微） + 右侧操作`，底部一条 1px 墨线。
- **Numbering:** 分区编号是版面索引，从 01 开始，跨页连续；不要为了「好看」跳号。

### Navigation
- **Style:** 54px 吸顶规格线，底部一条 `rule` 细线，纸底不透明，不做毛玻璃。
- **Left:** 9px 信号橙方块 + `Bennett` 字标 + 等宽 `PORTFOLIO / 2026`。
- **Center:** 等宽 10px 大写入口（作品 / 写作 / GitHub），当前页在栏底压一条 2px 信号橙线。
- **Right:** 状态点 + `中国 / 远程 · UTC+8`（≥1024px）、主题切换、语言切换（ZH / EN 等宽小字）。
- **Mobile:** 不折叠成汉堡菜单；藏掉期号、状态与 GitHub，保留两个入口、主题与语言，单行不换行。

### Inputs / Fields
- **Style:** 纸底、`rule-strong` 1px 线、直角、高 36px。
- **Focus:** 边框换成信号橙环，不改变尺寸、不加阴影。
- **Error / Disabled:** 错误用 `destructive` 描边 + 说明文字在下方；禁用降到 50% 不透明度。

## Motion

**三档时长，一种缓动。** `--duration-fast: 120ms`（hover / 颜色）、`--duration-base: 200ms`（面板 / 展开）、`--duration-slow: 420ms`（首屏 / 大图）。缓动统一 `cubic-bezier(0.2, 0, 0, 1)`：快、稳、不回弹。

**允许的动效：** 颜色与底色的切换、行悬停反色、箭头位移 2–4px、图片 `scale(1.02)`、主题切换的圆形扩散、路由淡入淡出 240ms。

**禁止的动效：** 视差、滚动劫持、弹跳、发光、逐字打字机（终端提示符除外）、超过 500ms 的首屏等待。

**Reduced motion:** `prefers-reduced-motion: reduce` 下关掉位移与缩放，只保留颜色变化。

## Accessibility

- **Contrast:** 正文墨色 ≥16:1；墨次 6.3:1；墨微 4.86:1（纸底）/ 4.55:1（下沉面）；小字信号橙用 `#c9350c`（4.68:1），图形用 `#ff481c`（3.0:1）。所有小字过 AA。
- **Focus:** base 层统一 2px 外描边；skip link 在第一个 Tab 出现，落在 `#main-content`。
- **Labels:** 11px 是元数据下限，12px 是正文下限；再小就不可读，不是「更精致」。
- **TOC:** 只在 ≥1024px 挂滚动监听；移动端目录是 `<details>`，不参与高亮计算。
- **Motion:** 所有位移动画在 reduced-motion 下关闭。
- **Semantics:** `aria-current` 由 NuxtLink 自带；装饰性编号、裁切标记、页脚字标一律 `aria-hidden`。

## Do's and Don'ts

### Do:
- **Do** 用 `bg-background` / `text-foreground` / `text-muted-foreground` / `border-border` 这些语义类，色值只在 `tailwindcss.css` 的令牌层定义。
- **Do** 用墨线分章、灰线分行；线的粗细只有 1px 和 2px（当前导航）两种。
- **Do** 让正文落在墨色上；需要退后一级时用 `ink-secondary`（6.3:1），元信息才用 `ink-faint`。
- **Do** 用字号、字重和留白建立层级：一个大标题，一个等宽标签，中间不要第三档。
- **Do** 只在编号、链接、当前目录项和悬停反色上用信号橙；一屏最多两处。
- **Do** 给每个可交互元素键盘焦点；不要 `outline-none` 之后什么都不给。
- **Do** 标题最多两行；放不下先删字，再考虑加宽版心。
- **Do** 保持 0 圆角；需要「软」的时候用留白，不用半径。

### Don't:
- **Don't** 用衬线、暖米纸或朱砂——旧方向已经退役，不要混进来。
- **Don't** 用纯白底、纯黑字或中性灰（`gray-*`、`slate-*`、`zinc-*`）。
- **Don't** 给静止元素加阴影，也不要「1px 边框 + 大阴影」这种双重层级的卡片。
- **Don't** 用渐变、玻璃模糊、彩色发光、噪点纹理当作装饰。
- **Don't** 用卡片网格承载列表；条目用行和细线，图片直角贴边。
- **Don't** 用胶囊标签、圆角徽章、`New ·` 角标。
- **Don't** 把等宽字体当成技术感的装饰；它只属于元数据、代码和数字。
- **Don't** 给正文段落用灰色小字——正文永远 16px、墨色、1.75 行高。
- **Don't** 在标题上玩字体大小之外的把戏：没有描边字、没有渐变字、没有阴影字。
