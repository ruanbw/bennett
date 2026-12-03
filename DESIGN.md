---
name: Bennett
description: 一个前端工程师的个人刊物——作品、写作与开源
colors:
  paper: "oklch(0.987 0.003 95)"
  paper-raised: "oklch(0.973 0.004 93)"
  paper-sunk: "oklch(0.953 0.005 90)"
  ink: "oklch(0.205 0.012 75)"
  ink-secondary: "oklch(0.44 0.012 78)"
  ink-faint: "oklch(0.52 0.011 80)"
  rule: "oklch(0.9 0.006 88)"
  rule-strong: "oklch(0.66 0.008 85)"
  vermilion: "oklch(0.5 0.16 32)"
  vermilion-wash: "oklch(0.5 0.16 32 / 0.12)"
  paper-night: "oklch(0.168 0.006 75)"
  paper-night-raised: "oklch(0.205 0.007 76)"
  paper-night-sunk: "oklch(0.24 0.008 78)"
  ink-night: "oklch(0.925 0.006 90)"
  ink-night-secondary: "oklch(0.745 0.008 86)"
  ink-night-faint: "oklch(0.66 0.008 82)"
  rule-night: "oklch(0.315 0.008 78)"
  rule-night-strong: "oklch(0.5 0.009 78)"
  vermilion-night: "oklch(0.735 0.135 34)"
  vermilion-night-wash: "oklch(0.735 0.135 34 / 0.18)"
typography:
  display:
    fontFamily: "Instrument Serif, ui-serif, Georgia, Songti SC, Noto Serif SC, serif"
    fontSize: "clamp(2.4rem, 7vw, 4.5rem)"
    fontWeight: 400
    lineHeight: 0.98
    letterSpacing: "-0.02em"
  title:
    fontFamily: "Instrument Serif, ui-serif, Georgia, Songti SC, Noto Serif SC, serif"
    fontSize: "clamp(1.9rem, 4.6vw, 2.75rem)"
    fontWeight: 400
    lineHeight: 1.04
    letterSpacing: "-0.018em"
  heading:
    fontFamily: "Instrument Serif, ui-serif, Georgia, Songti SC, Noto Serif SC, serif"
    fontSize: "1.375rem"
    fontWeight: 400
    lineHeight: 1.35
    letterSpacing: "-0.012em"
  body:
    fontFamily: "DM Sans, ui-sans-serif, system-ui, PingFang SC, Hiragino Sans GB, Microsoft YaHei, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 400
    lineHeight: 1.75
    letterSpacing: "0em"
  small:
    fontFamily: "DM Sans, ui-sans-serif, system-ui, PingFang SC, Hiragino Sans GB, Microsoft YaHei, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.6
    letterSpacing: "0em"
  label:
    fontFamily: "DM Sans, ui-sans-serif, system-ui, PingFang SC, Hiragino Sans GB, Microsoft YaHei, sans-serif"
    fontSize: "0.6875rem"
    fontWeight: 500
    lineHeight: 1.2
    letterSpacing: "0.16em"
rounded:
  sm: "4px"
  md: "5px"
  lg: "6px"
  xl: "10px"
spacing:
  block: "3rem"
  section: "7rem"
components:
  button-primary:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
    typography: "{typography.small}"
    rounded: "{rounded.md}"
    padding: "0 1rem"
    height: "2.25rem"
  button-primary-hover:
    backgroundColor: "oklch(0.205 0.012 75 / 0.9)"
  button-outline:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    typography: "{typography.small}"
    rounded: "{rounded.md}"
    padding: "0 1rem"
    height: "2.25rem"
  button-ghost:
    backgroundColor: "transparent"
    textColor: "{colors.ink-secondary}"
    typography: "{typography.small}"
    rounded: "{rounded.md}"
    padding: "0 0.75rem"
    height: "2.25rem"
  entry:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    rounded: "{rounded.sm}"
    padding: "0"
  section-heading:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    padding: "0 0 1rem"
  toc-link:
    backgroundColor: "transparent"
    textColor: "{colors.ink-secondary}"
    typography: "{typography.small}"
    padding: "0.25rem 0"
---

# Design System: Bennett

## Overview

**Creative North Star: "纸上的技术刊物"**

这个站是一本自己编的刊物。纸不是屏幕的白，而是微微偏暖的纸白；字不是 UI 的灰，而是铜版墨的黑；层级不靠卡片、阴影和描边堆出来，而靠字号跳跃、留白和纸色的三档明度差。读者先看到排版，再看到内容——排版本身要证明「这个人写得清楚」。

形态上它是单栏向多栏过渡的刊物版式：一条 72rem 的版心贯穿全站，大标题压在网格里，右栏放日期、指标和目录，段落永远左对齐。强调色只有一种——朱砂，出现在链接、选中文字和被标记的词上，一屏不超过两处。它的稀有就是它的意思。

暗色不是把亮色反相，而是把纸换成暖炭、墨换成暖白、朱砂提亮到能在暗底上读清。两套模式的令牌同构，所以组件不用为暗色写第二套样式。

**Key Characteristics:**
- 暖纸底，不用纯白；墨黑正文，不用中性灰
- 一个强调色（朱砂），稀缺使用
- 衬线展示体 + 无衬线正文 + 等宽只在代码里
- 平面优先：静止元素无阴影，层级靠纸色阶差
- 细线是排版设备（分栏、分节），不是卡片边框
- 六档字号、一档段间距、一个版心

## Colors

一套暖中性色加一点朱砂：纸白到墨黑之间只有三档明度，朱砂是唯一的彩色。

### Primary
- **朱砂 vermilion** (`oklch(0.5 0.16 32)`): 正文链接、`::selection`、`<mark>` 底色（12% 透明）、焦点环，以及极少数需要「指出来」的标记。它不在按钮底色上大面积出现，也不出现在标题里。
- **朱砂夜 vermilion-night** (`oklch(0.735 0.135 34)`): 暗色模式下同一角色的提亮版本，保证在暖炭底上 4.5:1 以上。

### Neutral
- **纸白 paper** (`oklch(0.987 0.003 95)`): 页面底色。永远不用 `#fff`。
- **纸面 paper-raised** (`oklch(0.973 0.004 93)`): 浮起面——卡片、弹层、目录栏、抽屉。
- **下沉面 paper-sunk** (`oklch(0.953 0.005 90)`): 代码块、行内码、次按钮底、hover 面。
- **墨 ink** (`oklch(0.205 0.012 75)`): 标题与正文。正文段落不用灰。
- **墨次 ink-secondary** (`oklch(0.44 0.012 78)`): 摘要、说明、导航、日期。对比度 8:1 以上，是「退后一级」而不是「变淡」。
- **墨微 ink-faint** (`oklch(0.52 0.011 80)`): 只给 12px 日期、面包屑、占位符与标签。它是「最淡但仍可读」的下限——纸底 5.3:1、下沉面 4.8:1，小字号也过 WCAG AA。正文仍然不用它。
- **细线 rule** (`oklch(0.9 0.006 88)`) / **细线重 rule-strong** (`oklch(0.66 0.008 85)`): 分节线、表格框线、分隔条目用 rule；需要更实的边界（输入框、表头、作为下划线承担链接语义的细线）用 rule-strong——它至少 3:1，能被看作界面元素而不是装饰。
- **暖炭 paper-night** (`oklch(0.168 0.006 75)`) 与配套的 `paper-night-raised`、`paper-night-sunk`、`ink-night`、`ink-night-secondary`、`ink-night-faint`、`rule-night`、`rule-night-strong`: 暗色模式的同一组角色。

### Named Rules
**The One Accent Rule.** 全站只有一个彩色。一屏内朱砂出现在两处以上，就说明有一处该改成墨色加下划线。

**The No Pure White Rule.** 底色只用纸白；`#fff`、`bg-white` 和纯黑正文一律不出现，它们会把暖纸衬成脏色。

## Typography

**Display Font:** Instrument Serif（中文回落 Songti SC / Noto Serif SC）
**Body Font:** DM Sans（中文回落 PingFang SC / Microsoft YaHei）
**Label/Mono Font:** JetBrains Mono，仅用于代码块与需要对齐的数字

**Character:** 展示体是一支有笔锋的老衬线，负责把「写得清楚」这件事喊出来；正文是几何无衬线，负责让长文在屏幕上耐读。两者字面宽度接近，混排时行首不容易抖。中文标题落到宋体，与衬线展示体是同一类气质，不是妥协。

### Hierarchy
- **Display** (400, `clamp(2.4rem, 7vw, 4.5rem)`, 0.98, -0.02em): 首页与列表页的 `h1`。最多两行，超出就删字，不改字号。
- **Title** (400, `clamp(1.9rem, 4.6vw, 2.75rem)`, 1.04, -0.018em): 文章与项目详情页的 `h1`。
- **Heading** (400, `1.375rem`, 1.35): 条目名、正文 `h2`/`h3`、卡片标题。
- **Body** (400, `1.0625rem` / 17px, 1.75): 正文与长段落，行宽 68ch。
- **Small** (400, `0.875rem`, 1.6): 摘要、元信息、列表说明。
- **Label** (500, `0.6875rem` / 11px, 0.16em, 大写): 分区标题、标签串。这是全站唯一允许大写加字距的地方。
- **Caption** (400, `0.75rem` / 12px, 1.5): 日期、面包屑、条目下方的计数与说明。比 label 小一档，但不需要字距和大写。
- **Note** (400, `0.9375rem` / 15px, 1.6): 首屏与列表页右栏的规格值（所在地、篇数、时间跨度）。
- **Stat** (400, `1.75rem` / 28px, 1.1, -0.01em): 开源区与列表页的统计数字，配 `tabular-nums`。
- **Masthead** (400, `clamp(2.5rem, 9vw, 5rem)`, 0.95, -0.03em): 页脚报头，全站只出现一次。

### Named Rules
**The Two Faces Rule.** 一个页面最多两种字族。等宽只在真代码、命令行和数字表格里出现，不用它表达「技术感」。

**The Label Must Be A Label Rule.** 11px 大写加字距的文字只能是分区标题或元信息。它不是标题上方的眉标（eyebrow），也不在它下面紧跟一个更大的标题——那样两句话在抢同一件事。

**The Display Stays Under Six Rem Rule.** 展示体上限 4.5rem；再大就是海报，不是刊物。

### Table of Contents
- **Style:** 11px 大写「目录」+ 底部一条 `rule`；条目左侧 1px 细线，当前项换成朱砂、文字转墨色。
- **Placement:** 桌面端 sticky 在右栏（正文 8 / 目录 4）；窄屏折成正文上方的 `<details>`，不重复渲染两份。
- **Source:** 目录由正文标题自动生成，文章正文里不要再手写一份目录。

## Layout

**版心。** 全站一条 `72rem`（1152px）容器，两侧内边距 20px（`sm` 以上 32px），所有页面共用同一个 `PageContainer`。页面里的每一栏都从这条容器派生，不另起宽度。

**栅格。** 内容页是 12 栏：正文占 8 栏（行宽 68ch），右栏占 4 栏放目录或元信息；首页首屏是 8 / 4 分栏，左栏大标题，右栏竖排三项元信息（所在地、技术栈、其他入口）。窄屏全部塌成单栏，右栏的元信息移到标题下方。

**节奏。** 段间距只有一档：`--spacing-section: 7rem`（桌面 112px），移动端降到 5rem。分区内部的小间距用 `--spacing-block: 3rem`。分区之间永远比分区内的大。

**分隔。** 分区之间用一条 1px 的 `rule` 细线 + 留白，不用底色块切割，也不用卡片包裹。条目列表靠细线分条，最后一条没有线。

## Elevation & Depth

**平面优先。** 静止的表面上没有阴影，也没有边框 + 阴影的组合。深度靠三档纸色（纸白 / 纸面 / 下沉面）和字号跳跃表达；一个元素需要「浮起来」的唯一理由是它真的离开了文档流——弹层、抽屉、Select 面板、Toast。

### Named Rules
**The Tonal Depth Rule.** 需要层级时，先换纸色，再调字号，最后才考虑阴影。三级之内解决不了的问题，通常是内容该拆，而不是需要更多阴影。

**The One Elevation Rule.** 一个元素要么有边界（1px 细线），要么有阴影，不同时具备两者。

## Shapes

**方角为主。** 内容元素（封面图、条目、分区块）一律直角，圆角为 0。只有真正的控件（按钮、输入框、弹层、标签）才有圆角，且很小：`--radius` 6px，`sm` 4px，`md` 5px，`xl` 10px 只给抽屉顶部。

**细线。** 1px 是排版工具：分节、分条、分栏。它不用来给卡片勾边——需要边界的地方用纸色阶差。

**块面。** 首屏图片按 4:3 裁切、直角、贴齐左边缘；图片是平面印刷的插页，不是浮起的卡片。

## Components

### Buttons
- **Shape:** 小圆角（5px），高 36px（`default`）/ 32px（`sm`）/ 40px（`lg`）。
- **Primary:** 墨底纸字（`bg-primary text-primary-foreground`），无阴影、无渐变，hover 时底色降到 90% 不透明度。
- **Outline:** 纸底 + `rule-strong` 细线 + 墨字，hover 换成下沉面。
- **Ghost:** 透明底 + `ink-secondary` 字，hover 换成下沉面。图标按钮同尺寸方形。
- **Focus:** 原生可聚焦元素（链接、按钮、`summary`）由 base 层统一给 `2px` 朱砂外描边、`2px` 偏移；shadcn 组件继续用 `focus-visible:ring-1 ring-ring`。两者不叠加，也不做外发光。
- **Disabled:** `opacity-50`，不改颜色，不动布局。

### Tags / Labels
- **Style:** 11px 大写加字距的无衬线文字，墨微色，斜杠分隔（`TypeScript / Vue / Nuxt`），没有底色和边框，不用等宽字体。
- **While in a list:** 最多三项，超出截断，不换行。

### Cards / Containers
- **Corner Style:** 直角（0）。
- **Entry title:** 作品标题统一是「名字 — 一句说明」：名字用展示体，说明退成小字，两者拆开排，避免三列网格里出现一堵长标题的墙。
- **Background:** 透明或纸面，靠留白与细线分组。
- **Shadow Strategy:** 静止时无阴影（见 Elevation & Depth）。
- **Border:** 只在列表条目之间用 1px `rule`。
- **Internal Padding:** 条目纵向 1.75rem，横向 0——文字始终贴齐版心。

### Inputs / Fields
- **Style:** 纸底、`rule-strong` 1px 线、5px 圆角、高 36px。
- **Focus:** 边框换成朱砂环，不改变尺寸、不加阴影。
- **Error / Disabled:** 错误用 `destructive` 描边 + 说明文字在下方；禁用降到 50% 不透明度。

### Navigation
- **Style:** 刊头式页眉，底部一条 `rule` 细线。左侧头像（34px 圆形，1px 纸色环）+ 名字 + 一句定位，右侧 2–3 个文字入口加主题切换。
- **Typography:** 入口用 `small`（14px）墨次色，hover 换成下沉面底；当前页转墨色并加一条贴着文字下缘的朱砂细线（`after:` 伪元素，1px）。`aria-current="page"` 由 NuxtLink 自动带上，视觉与语义同时成立。
- **Mobile:** 不折叠成汉堡菜单；藏掉定位语与 GitHub，保留两个入口与主题切换，单行不换行。

### Section Heading
- **Style:** 11px 大写加字距的分区名（墨色）+ 右侧可选操作，底部一条 1px `rule`，间距 1rem。
- **No numbering:** 分区不编号。位置和字号已经说明顺序，01 / 02 / 03 只是装饰。

## Do's and Don'ts

### Do:
- **Do** 用 `bg-background` / `text-foreground` / `text-muted-foreground` / `border-border` 这些语义类，色值只在 `tailwindcss.css` 的令牌层定义。
- **Do** 让正文落在墨色上；需要退后一级时用 `ink-secondary`（8:1 以上），不要用 `ink-faint`。
- **Do** 用字号和留白建立层级：一个大标题，一个小标签，中间不要第三档。
- **Do** 只在链接、选中文字、需要被指出的词上用朱砂；一屏最多两处。
- **Do** 给每个可交互元素键盘焦点：优先靠 base 层的外描边，组件内自定义时用 `focus-visible:ring-1 ring-ring`；不要 `outline-none` 之后什么都不给。
- **Do** 标题最多两行；放不下先删字，再考虑加宽版心。
- **Do** 一个页面一种字族组合：展示体 + 正文体，代码才用等宽。

### Don't:
- **Don't** 用纯白底、纯黑字或中性灰（`gray-*`、`slate-*`、`zinc-*`）——它们不在纸墨体系里。
- **Don't** 给静止元素加阴影，也不要「1px 边框 + 大阴影」这种双重层级的卡片。
- **Don't** 用渐变、玻璃模糊、彩色发光当作装饰。
- **Don't** 用卡片网格承载列表；条目用细线分隔，图片直角贴边。
- **Don't** 在标题上方加眉标、徽章或「New ·」标签；分区名只能出现在分区标题的位置。
- **Don't** 把等宽字体当成技术感的装饰；它只属于代码和数据。
- **Don't** 给正文段落用灰色小字——正文永远 17px、墨色、1.75 行高。
- **Don't** 在圆角上做文章：内容直角，控件 4–6px，别额外发明半径档位。
