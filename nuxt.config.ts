import process from 'node:process'
import tailwindcss from '@tailwindcss/vite'
import shikiBennettDark from './theme/shiki-bennett-dark'
import shikiBennettLight from './theme/shiki-bennett-light'

const isProd = process.env.NODE_ENV === 'production'
const isDev = !isProd

// Used by nuxt-i18n to generate correct SEO links (canonical/hreflang).
// 生产域名暂定 Vercel：https://bennett-website.vercel.app/
// 如需覆盖：NUXT_PUBLIC_SITE_URL=https://example.com pnpm build
const siteUrl = process.env.NUXT_PUBLIC_SITE_URL ?? 'https://bennett-website.vercel.app'
const siteName = 'Bennett - 前端工程化与 Nuxt 实战'
const siteDescription = 'Bennett 的个人站：关注前端工程化、Vue/Nuxt 性能优化与开发者体验，分享实战博客与开源项目。'

// 字体自托管（public/fonts + app/assets/css/fonts.css）：不再请求 fonts.googleapis.com。
// 原先的「preload + media="print" onload=换 media」在 Nuxt 里会失败——SSR 出来的 link
// 在水合后拿不到 load 事件，media 永远停在 print，@font-face 一个都不注册（实测 document.fonts.size = 0）。
// 只预加载首屏大字用到的 Inter Tight 500，其余字重由 CSS 自然发现。

// 代码块横向可滚，但没有键盘入口：给每个 <pre> 加 tabindex="0"，
// 否则 axe 报 scrollable-region-focusable（文章页一处不漏，单篇就 18 个）。
function focusablePre() {
  return (tree: any) => {
    const walk = (node: any) => {
      if (node?.type === 'element' && node.tagName === 'pre')
        node.properties = { ...node.properties, tabindex: '0' }
      node?.children?.forEach(walk)
    }
    walk(tree)
  }
}

// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devServer: {
    port: 4100, // 开发服务器端口
    host: '0.0.0.0', // 监听所有网卡，可选
  },
  content: {
    // Node 22+ 使用 node:sqlite，避免 better-sqlite3 原生编译在 pnpm 下未执行 install 脚本
    experimental: {
      sqliteConnector: 'native',
    },
    build: {
      markdown: {
        highlight: {
          // 亮/暗两套主题都是 github-light / github-dark 的副本，只改了注释色：
          // 原色 #6a737d 在纸底是 4.20:1、在暗色代码块上是 3.42:1，都不过 AA（正文 4.5:1）。
          // 副本见 theme/shiki-bennett-*.json，改色后分别是 5.57:1 / 5.35:1。
          // 直接传主题对象（不是名字）：传名字时 @nuxt/content 会去 shiki/dist/themes/ 里找同名文件。
          theme: {
            default: shikiBennettLight,
            dark: shikiBennettDark,
          } as any,
        },
        rehypePlugins: {
          'focusable-pre': { instance: focusablePre },
        },
      },
    },
  },
  modules: [
    '@nuxt/content',
    // vueuse
    '@vueuse/nuxt',
    '@nuxt/icon',
    // nuxt/image
    '@nuxt/image',
    '@nuxtjs/i18n',
    '@nuxtjs/sitemap',
    '@nuxtjs/robots',
    'shadcn-nuxt',
  ],
  i18n: {
    baseUrl: siteUrl,
    strategy: 'no_prefix',
    langDir: '../locales/',
    defaultLocale: 'zh',
    locales: [
      {
        code: 'zh',
        language: 'zh-CN',
        name: 'Chinese (简体中文)',
        file: 'zh.json',
      },
      {
        code: 'en',
        language: 'en-US',
        name: 'English',
        file: 'en.json',
      },
    ],
    detectBrowserLanguage: {
      useCookie: true,
      cookieKey: 'i18n_redirected',
      redirectOn: 'root', // 或 'no-prefix'
      fallbackLocale: 'zh',
    },
  },
  // shadcn: {
  //   /**
  //    * Prefix for all the imported component.
  //    * @default "Ui"
  //    */
  //   prefix: '',
  //   /**
  //    * Directory that the component lives in.
  //    * Will respect the Nuxt aliases.
  //    * @link https://nuxt.com/docs/api/nuxt-config#alias
  //    * @default "@/components/ui"
  //    */
  //   componentDir: '@/components/ui',
  // },
  icon: {
    serverBundle: {
      collections: ['carbon', 'mdi', 'simple-icons'],
    },
    clientBundle: {
      // 扫描源码 + 显式声明：避免 SSR 时 Icon 需走 /api/_nuxt_icon 而报 failed to load
      scan: true,
      // 只列源码里真正用到的（scan 之外再显式兜一层，避免 SSR 时走 /api/_nuxt_icon）
      icons: [
        'carbon:arrow-right',
        'carbon:arrow-up-right',
        'carbon:renew',
        'carbon:circle-dash',
      ],
    },
  },
  css: [
    // 自带 @font-face，必须排在使用字体的样式之前
    '~/assets/css/fonts.css',
    '~/assets/css/main.css',
    '~/assets/css/tailwindcss.css',
  ],
  site: {
    url: siteUrl,
    name: siteName,
    description: siteDescription,
    defaultLocale: 'zh-CN',
  },
  sitemap: {
    sources: ['/api/__sitemap__/urls'],
    // 组件 Demo 是内部页，不该被爬
    exclude: ['/demos/**'],
    defaults: {
      changefreq: 'weekly',
      priority: 0.8,
    },
  },
  robots: {
    sitemap: [`${siteUrl}/sitemap.xml`],
  },
  app: {
    head: {
      // 列表页的 title 自带「| Bennett」，详情页只给裸标题。
      // 原来固定 '%s · Bennett' 会把前者拼成「博客 | Bennett · Bennett」。
      // SAFETY: unhead 运行时接受函数式 titleTemplate（已在本仓库 SSR 验证）；
      // Nuxt 的配置类型只声明了 string，故断言，行为不变。
      titleTemplate: ((title?: string) =>
        !title || title.includes('Bennett')
          ? (title ?? '')
          : `${title} · Bennett`) as unknown as string,
      htmlAttrs: {
        lang: 'zh-CN',
      },
      meta: [
        { name: 'description', content: siteDescription },
        { name: 'keywords', content: 'Bennett,前端,Vue,Nuxt,SSR,性能优化,开源,前端工程化' },
        { name: 'robots', content: 'index, follow, max-image-preview:large' },
        { name: 'google-site-verification', content: 'SSrc72HnVvvqPFhZhQGVfaTcb4JjJey3EqyxRqplIX4' },
        // 页面支持亮/暗两套配色：原生 UI 默认跟系统走，当前实际模式由 .dark 类的 color-scheme 决定
        { name: 'color-scheme', content: 'light dark' },
        // 浏览器界面色跟鞋纸走（亮/暗分开声明，移动端地址栏不再跳白）
        { name: 'theme-color', content: '#f2f2ee', media: '(prefers-color-scheme: light)' },
        { name: 'theme-color', content: '#0c0d0b', media: '(prefers-color-scheme: dark)' },
        { name: 'author', content: 'Bennett' },
        // og
        { property: 'og:site_name', content: 'Bennett' },
        { property: 'og:title', content: siteName },
        { property: 'og:description', content: siteDescription },
        { property: 'og:image', content: `${siteUrl}/og-image.png` },
        // 尺寸/alt 显式声明：微信与部分解析器不声明就自己猜，猜错就裁图
        { property: 'og:image:type', content: 'image/png' },
        { property: 'og:image:width', content: '1200' },
        { property: 'og:image:height', content: '630' },
        { property: 'og:image:alt', content: 'Bennett — 前端工程化、Vue/Nuxt 实战与开源' },
        { property: 'og:url', content: siteUrl },
        { property: 'og:type', content: 'website' },
        { property: 'og:locale', content: 'zh_CN' },
        { property: 'og:locale:alternate', content: 'en_US' },
        // twitter（注意用 name，不是 property）
        { name: 'twitter:card', content: 'summary_large_image' },
        { name: 'twitter:title', content: siteName },
        { name: 'twitter:description', content: siteDescription },
        { name: 'twitter:image', content: `${siteUrl}/og-image.png` },
        { name: 'twitter:image:alt', content: 'Bennett — 前端工程化、Vue/Nuxt 实战与开源' },
      ],
      link: [
        { rel: 'icon', type: 'image/png', href: '/favicon.ico' },
        {
          rel: 'alternate',
          type: 'application/rss+xml',
          title: `${siteName} RSS`,
          href: `${siteUrl}/rss.xml`,
        },
        // 字体：只预加载首屏标题用的那一档，其余由 CSS 发现；同源，无需 preconnect
        {
          rel: 'preload',
          as: 'font',
          type: 'font/woff2',
          href: '/fonts/inter-tight-500-latin.woff2',
          crossorigin: 'anonymous',
        },
      ],
      script: [
        {
          key: 'theme-init',
          innerHTML: `(function(){try{var key='vueuse-color-scheme';var mode=localStorage.getItem(key);var dark=mode==='dark'||((!mode||mode==='auto')&&window.matchMedia('(prefers-color-scheme: dark)').matches);document.documentElement.classList.toggle('dark',dark)}catch(_){}})();`,
        },
      ],
    },
    pageTransition: {
      name: 'page',
      // out-in：新旧页面不同时占据文档流。同时存在时高度翻倍、滚动锚点乱跳，
      // 那正是切换时看得见的「抖」。顺序淡出淡入把滚动复位藏在 opacity 0 那一帧。
      mode: 'out-in',
    },
  },
  runtimeConfig: {
    /** 服务器端 GitHub PAT，用于提高 API 限额（可选，对应环境变量 NUXT_GITHUB_TOKEN） */
    githubToken: '',
    /** NPM 统计：维护者用户名（默认 ruanbw，对应 NUXT_NPM_MAINTAINER） */
    npmMaintainer: '',
    /** NPM 组织 scope（可选，如 bennett 对应 @bennett，对应 NUXT_NPM_ORG） */
    npmOrg: '',
    /** NPM 白名单，逗号分隔，兜底展示（对应 NUXT_NPM_PACKAGES） */
    npmPackages: '',
    public: {
      apiBase: '/api',
      // OgImage 模板（app/components/OgImage/Introduction.takumi.vue）读取的站点信息
      siteTitle: siteName,
      siteDescription,
      siteKeywords: [
        '前端',
        'Vue',
        'Nuxt',
        'SSR',
        '性能优化',
        '开源',
        '前端工程化',
      ],
      /** 站点绝对地址（去掉尾斜杠），页面 canonical / JSON-LD / RSS 统一读这里 */
      siteUrl: siteUrl.replace(/\/$/, ''),
    },
  },
  // 性能：仅开发环境开启 sourcemap，生产环境关闭以减小体积并避免源码泄露
  sourcemap: isDev,
  experimental: {
    payloadExtraction: true,
    renderJsonPayloads: true,
    inlineRouteRules: true,
    // 性能：客户端组件仅在客户端渲染时才包含其 JS（减少首屏）
    // （Nuxt 4 已移除 experimental.treeshakeClientOnly，行为由 clientFallback 接管）
    clientFallback: true,
  },
  nitro: {
    compressPublicAssets: {
      gzip: true,
      brotli: true,
    },
    minify: true,
  },
  // 性能：路由级缓存与预渲染
  routeRules: {
    '/': { prerender: true },
    '/blogs': { prerender: true },
    '/blogs/**': { prerender: true, isr: 3600 },
    '/projects': { prerender: true },
    '/projects/**': { prerender: true, isr: 3600 },
    '/api/github/**': {
      cache: { maxAge: 60 * 10, swr: true },
      headers: { 'cache-control': 'public, s-maxage=600, stale-while-revalidate=60' },
    },
    '/api/npm/**': {
      cache: { maxAge: 60 * 60, swr: true },
      headers: { 'cache-control': 'public, s-maxage=3600, stale-while-revalidate=600' },
    },
    // 本地字体文件名带字重与子集，内容变了就换名，因此可以长期不可变缓存
    '/fonts/**': {
      headers: { 'cache-control': 'public, max-age=31536000, immutable' },
    },

  },
  image: {
    domains: ['avatars.githubusercontent.com'],
    quality: 80,
    format: ['avif', 'webp', 'jpeg'],
    densities: [1, 2],
    screens: {
      xs: 320,
      sm: 640,
      md: 768,
      lg: 1024,
      xl: 1280,
      xxl: 1536,
    },
  },
  vite: {
    optimizeDeps: {
      exclude: ['@nuxt/content'],
    },
    build: {
      sourcemap: isDev,
      // 阈值放宽至 900 只为屏蔽已知懒加载大块（内容渲染相关）的告警
      chunkSizeWarningLimit: 900,
      cssCodeSplit: true,
    },
    oxc: {
      // 性能：生产环境移除 console/debugger
      ...(isProd
        ? {
            drop: ['console', 'debugger'],
          }
        : {}),
    } as any,
    // tailwindcss() 返回的插件类型在当前依赖组合下与 Vite 的类型不完全匹配（纯类型问题）。
    // 这里做类型断言以避免 TS/IDE 报错，不影响运行时行为。
    plugins: tailwindcss() as any,
  },
})
