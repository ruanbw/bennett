# bennett

一个前端工程师的工程规格表：作品、写作与开源。

- 站点：<https://bennett-website.vercel.app>
- 设计规范：[`DESIGN.md`](./DESIGN.md)（纸墨 + 信号橙，直角、1px 细线、两族字体）

## 技术栈

Nuxt 4 · Vue 3 · TypeScript · Tailwind CSS 4 · Nuxt Content（SQLite）· Nuxt i18n（zh / en）· Nitro

## 本地开发

```bash
pnpm install
pnpm dev          # http://localhost:4100
```

环境变量（可选）：

| 变量 | 用途 |
| --- | --- |
| `NUXT_PUBLIC_SITE_URL` | 站点绝对地址，canonical / JSON-LD / og / RSS 都读它，默认生产域名 |
| `NUXT_GITHUB_TOKEN` | GitHub PAT，提高 API 限额（首页统计） |
| `NUXT_NPM_MAINTAINER` / `NUXT_NPM_ORG` / `NUXT_NPM_PACKAGES` | NPM 下载量统计 |

`pnpm dev` 会读 `.env.development`，`pnpm build` 读 `.env.production`（缺文件时按默认值运行）。

## 常用命令

```bash
pnpm build        # 生产构建（node-server preset）
pnpm preview      # 本地跑构建产物
pnpm generate     # 全静态导出
pnpm lint         # ESLint
pnpm lint:fix     # ESLint 自动修
```

## 目录

```
app/            页面、布局、组件、composables
content/        博客与项目（Markdown + Front Matter）
server/         API 路由（GitHub / NPM 统计）、RSS、sitemap 数据源
theme/          shiki 代码块主题（github-light/dark 副本，注释色调到 AA）
public/fonts/   自托管 webfont（Inter Tight / IBM Plex Mono）
modules/        Nitro/Nuxt 本地模块
```

## 约定

- 字体自托管，不请求 `fonts.googleapis.com`：大陆不可达，且 SSR 的 `media="print"` 非阻塞写法在水合后会失效。
- 代码块注释色必须 ≥ 4.5:1（正文对比度），改主题时用 `theme/` 里的副本，别直接换回上游默认。
- 站点地址只有一个来源：`runtimeConfig.public.siteUrl`，不要在页面里硬编码域名。

## License

[MIT](./LICENSE)
