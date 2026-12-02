---
title: Vista — 360° 全景漫游内容工作台
description: 一张等距柱状全景图进来，一条可拖动的漫游链接出去。Supabase Auth + Storage 签名直传（单张 ≤100 MB、单项目 ≤50 场景、每批 ≤8）、客户端按长边 4096 重编码 WebP、three.js 手写全景查看器（拖动 / 双指缩放 / 自动环视 / 全屏）、幂等分享令牌与中英双语路由。
url: https://vr-preview.vercel.app/
cover: /projects/images/vr-preview-cover.webp
images:
  - /projects/images/vr-preview-1.webp
  - /projects/images/vr-preview-2.webp
  - /projects/images/vr-preview-3.webp
  - /projects/images/vr-preview-4.webp
tags:
  - Nuxt 4
  - Vue 3
  - TypeScript
  - Supabase
  - three.js
  - Photo Sphere Viewer
  - Uppy
  - @nuxtjs/i18n
  - Zod
  - Vercel
date: 2026-11-27
---

Vista 是一个全景（360°）内容工作台：摄影师或空间运营方把等距柱状全景图拖进浏览器，得到一条能在手机上直接拖动的漫游链接。前端是 Nuxt 4 + Vue 3 + TypeScript，认证、数据库与对象存储都交给 Supabase，部署在 Vercel；没有自建媒体服务器，也没有服务端中转上传流量。

难点不在展示，而在**上传链路的每一环都可能让用户白等**：手机拍的 8K 全景动辄 10–20 MB，直传慢、观看端还要整张下行；HDR 素材浏览器根本画不出来；批量拖 20 张时中间失败一张，前面已传的不能白传。

## 1. 上传：先瘦身，再直传

上传分三步，顺序不能换：

```text
选择/拖入（Uppy，≤8 个/批，≤100 MB/张）
   │
   ▼
① 客户端预处理（app/utils/panorama.ts）
   ├── 只读前 256 KB 解析图片头拿尺寸，不整张解码
   ├── 超长边 4096 或体积 >3 MB → createImageBitmap(resize) 降采样 + 转 WebP
   └── 任一步失败返回 null，保留原文件——优化不能成为上传失败的原因
   │
   ▼
② 换签名上传 URL（POST /api/projects/:id/upload-url）
   ├── Zod 校验入参，校验 project 归属当前用户
   ├── 路径 user_id/project_id/uuid.ext，用 isValidAssetPath 二次校验
   └── createSignedUploadUrl —— 拿到 token 后浏览器直传 Storage
   │
   ▼
③ 直传 Supabase Storage（XHR Upload，不经服务端中转）
   └── 落库前服务端读 magic bytes 判 JPEG/PNG/WebP，不信 Content-Type
```

降采样的收益是可量的：同画面 WebP 比 JPEG 小 50–70%，4096 长边对 360° 观看是清晰度与体积的平衡点。解码时直接给 `createImageBitmap` 传 `resizeWidth/resizeHeight`，避免先把整张 8K 图解码进内存再缩。

HDR（Radiance `.hdr`）是例外：它是浮点动态范围数据，`<img>` / `createImageBitmap` 解不了，所以**跳过预处理原样直传**，交给查看器用 three 自己解析。

## 2. 查看器：手写 three 的球面投影

`PanoViewer.vue` 不依赖任何全景库，直接用 three.js 把纹理贴到一个内翻球面上，自己处理交互：

- **拖动环视**：pointer 事件累计位移映射成经纬偏移，带惯性；鼠标与触摸同一套路径。
- **缩放**：视野角（fov）在限定区间内收放，双指距离变化换算成 fov，滚轮同理。
- **自动环视**：空闲时缓慢自转，任何交互立即让位，恢复动画用缓动而不是硬切。
- **降级**：WebGL 起不来时不显示黑屏，直接给可读提示，让用户去开硬件加速。

另外维护了一版 `PanoViewerPsv.vue`（Photo Sphere Viewer 5.15.1），props / 插槽 / class 钩子与手写版一致，用 `/dev-psv` 页做左右对照，这个对照页**不在用户路径上**。

## 3. 读取：签名 URL 缓存

Storage 是私有的，观看端拿到的每个素材地址都是服务端现签的临时 URL。如果每次列表请求都重签，单个项目 50 个场景就是 50 次签名调用——所以服务端加了一层进程内缓存（`signed-url-cache.ts`），按 `path → { signedUrl, expiresAt }` 存，24 小时 TTL 到期前直接复用，缩略图地址从同一份签名 URL 派生，不额外签一次。

## 4. 分享：幂等令牌

分享不是「开关表」，而是项目行上的 `share_token`：`randomBytes(16).toString('base64url')`。

开启走的是带条件的 update：`.eq('user_id', …).is('share_token', null)`。并发点两次只有一条能写成，没更新到行就回查现有 token 返回——**重复点击不会换新 token，已发出去的链接不会失效**。`/share/[token]` 只读：切场景、拖动、全屏都在，编辑相关入口一律不渲染。

## 5. 双语与工程约束

- `@nuxtjs/i18n` 走 `prefix_except_default`：中文在根路径，英文在 `/en`，语言状态由 cookie 记住。
- 服务端错误也是双语的：handler 里 `useTranslation(event)` 取 `server.*` 键，返回错误码而不是拼好的中文句子。
- 校验集中在 `shared/`：`vr.ts`（大小、批量、路径、扩展名）、`image-size.ts`（magic bytes + 尺寸解析）、`panorama.ts`（纯函数，客户端与服务端共用）。为不把 Zod 打进客户端包，schema 单独放 `shared/schemas.ts`，只在服务端 import。
- 上传与分享的所有写操作都在服务端二次校验归属（`.eq('user_id', user.id)`），不依赖前端传的 project id。
