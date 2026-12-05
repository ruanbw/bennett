---
title: Mosaic — 同一份 brief，多个模型并排跑
description: 浏览器内的多模型网页生成工作台：一次提示词分发到多个模型并行生成，产物按静态页与 Vite 工程两态隔离预览，模型来自 models.dev 的 310 家平台目录（选平台即得协议与地址），用自己的密钥从浏览器直连、不经过任何中转。
url: https://mosaic-model-studio-ruanbws-projects.vercel.app
cover: /projects/images/mosaic-model-studio-cover.webp
images:
  - /projects/images/mosaic-model-studio-1.webp
  - /projects/images/mosaic-model-studio-2.webp
  - /projects/images/mosaic-model-studio-3.webp
  - /projects/images/mosaic-model-studio-4.webp
tags:
  - React 19
  - TypeScript
  - Vite
  - Tailwind CSS v4
  - Radix UI
  - Zustand
  - Zod
  - react-hook-form
  - OpenAI SDK
  - Anthropic SDK
  - Google GenAI
  - WebContainer
  - DOMPurify
  - models.dev
  - Vercel
date: 2026-12-06
---

Mosaic 是一个纯前端的多模型工作台：写一句需求，选几个模型，它们在浏览器里同时开工，回来的页面并排摆在一起——同一份 brief，不同模型各自理解成什么样子，一眼可见。没有后端，没有账号，密钥存在 `localStorage`，请求从浏览器直连各家 API。

工程难点不在"调通一个模型接口"，而在**四件不能含糊的事**：多家协议要收敛到一条请求路径、用户自己的密钥与地址要卡住边界、模型吐出来的东西是不可信代码、以及"同时跑三个模型"意味着三个随时可能失败、随时可能迟到的请求。

```text
提示词 ──┬── provider A → SDK → 模型 ──┐
         ├── provider B → SDK → 模型 ──┤   并发上限 3
         └── provider C → SDK → 模型 ──┘
                                      ▼
                        JSON 项目 → 规范化 → 两种产物
                                   ├── 静态页面：DOMPurify + sandbox iframe
                                   └── Vite 工程：共享 WebContainer
```

## 1. 协议收敛：一个入口，四种 SDK

`src/api.ts` 里只有一条生成路径：按 provider 的 `kind` 动态 import 对应的官方 SDK（OpenAI / Anthropic / Google GenAI），其余全部走 OpenAI 兼容协议。浏览器里用官方 SDK 必须显式 `dangerouslyAllowBrowser: true`——这是对"密钥就在这个页面里"的诚实确认，而不是绕开限制；`maxRetries: 1` 和 120s 超时同理，重试交给用户的重试按钮，别让一个挂住的模型拖着整批。

不同厂商的地址形状并不统一，这一层由 `src/providerUrl.ts` 收口：

- 只接受 `https:` 或回环地址上的 `http:`（`localhost` / `127.x` / `[::1]`）——本机网关能连，局域网明文地址不行；
- 带用户名口令、查询参数或锚点的地址直接判非法，避免"看起来像 base URL 其实是别的东西"；
- 老版本写死的默认地址（`https://api.anthropic.com/v1` 之类）在读取时归一化，不让历史配置在升级后静默失效。

## 2. 平台目录：从 models.dev 进货，而不是让用户抄地址

最初"添加提供商"要求先选手写协议、再粘 Base URL——等于要求用户知道 DeepSeek 说的是 OpenAI 协议。现在目录随仓库发布（`src/providers.catalog.json`，310 家，78 KB），来源是 [models.dev](https://models.dev)，用 `scripts/sync-providers.mjs` 同步：

- models.dev 对自家 SDK 知道地址的厂商（OpenAI、Anthropic、Google、Groq、Mistral…）省略 `api` 字段，脚本按已知表补齐；
- 需要资源名或区域、没法用一个 Base URL 表达的厂商（Azure、Bedrock、Vertex、watsonx…）在同步阶段就剔除——目录里不该出现"选了也连不上"的条目；
- 三家原生 SDK 的地址要留出 SDK 自己要拼的那一段：Anthropic 不能带 `/v1`（SDK 拼 `/v1/messages`），Gemini 不能带 `v1beta`。目录里存的就是干净地址，改错一处就是 `404 /v1/v1/messages`。

选择器本身是无状态的：它从表单当前的 Base URL 反查目录，所以编辑一个已保存的提供商时会自己认出它是哪家；换平台时把上一家的模型 ID 一并清掉——模型属于厂商，留着只会变成一批"对方根本不提供"的选中项。

## 3. 密钥与地址的边界

BYOK 不是"把 key 塞进请求头"这么简单，边界得写在代码里：

- 密钥只进 `localStorage`，不经过任何服务器，页面加载即用；
- 产物预览全部跑在 `sandbox=""` 的 iframe 里，`referrerPolicy="no-referrer"`，静态页面先过 DOMPurify；
- 生产响应头里 `connect-src` 显式放开 `http://localhost:*` 与 `http://127.0.0.1:*`——这不是疏漏，是让"接本机模型网关"这条路成立；同时 `Permissions-Policy` 关掉摄像头、麦克风、定位。

## 4. 并发、取消与迟到响应

三个模型并行，就有三种竞态：先回来的、被取消的、以及**已经取消但还在路上**的。

- 每个请求带自增 id，`isCurrentModelRequest()` 同时校验 id、AbortController 引用、对话框是否还开着——迟到的响应无法覆盖新一轮结果；
- 取消不是 `abort()` 一句话：各 SDK 抛的错长得不一样（`AbortError`、`APIUserAbortError`、code 20、`ECONNABORTED`），`isAbortError` 顺着 `cause` 链逐层认，避免把"用户主动取消"渲染成红色失败；
- 并发上限 3（可在 1–6 之间调），超出的排队；停止会中止所有未完成请求并把结果标记为已取消。

## 5. 产物两态：静态页与真工程

模型返回的是一份约定 schema 的 JSON 项目，规范化后分两种形态渲染：

- **静态页面**：清洗后的 HTML 进空 sandbox iframe，宿主 CSP 再兜一层；
- **交互工程**：整套 Vite 项目交给浏览器里的 WebContainer 安装依赖并跑起来。第二个工程复用同一个实例——WebContainer 启动一次代价不小，来回切结果不该重装一遍依赖。

这条路的硬前提是跨源隔离：`vercel.json` 给所有响应配了 `Cross-Origin-Opener-Policy: same-origin` 与 `Cross-Origin-Embedder-Policy: credentialless`，缺一个 `SharedArrayBuffer` 就没了。

## 6. 历史与导出

最近 20 次运行留在本地：32 个模型、提示词 4000 字符、序列化后 64 KB 三条上限都写死在 `project/history.ts` 里——历史是"能恢复输入"的便利，不是第二个数据库。静态产物导出 ZIP，解压双击即可打开；工程产物导出完整源码，`.env` 与密钥不进包。

## 7. 测试与发布

- Vitest 92 条：地址白名单、schema 校验、历史裁剪、导出、以及那份 310 家目录的完整性（每条 URL 合法、三家原生协议地址正确、反查支持大小写与尾斜杠）；
- Playwright 9 条核心流程，provider 请求用 `page.route` 全量拦截——CI 里没有任何真实密钥，也不验证真实 CORS；
- `main` 每次 push 自动生产部署，其他分支与 PR 出预览环境。
