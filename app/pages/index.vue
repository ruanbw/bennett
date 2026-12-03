<script setup lang="ts">
definePageMeta({
  title: 'pages.title.top',
})

useSeoMeta({
  title: 'Bennett - 前端工程化、Vue/Nuxt 实战与开源',
  description: 'Bennett 的个人网站，专注前端工程化与 Vue/Nuxt 实战，分享 SSR 服务端渲染、性能优化与开发者体验心得，记录开源项目与 NPM 工具库的实践经验。',
  ogType: 'website',
  ogTitle: 'Bennett - 前端工程化、Vue/Nuxt 实战与开源',
  ogDescription: 'Bennett 的个人网站，专注前端工程化与 Vue/Nuxt 实战，分享 SSR 服务端渲染、性能优化与开发者体验心得，记录开源项目与 NPM 工具库的实践经验。',
  twitterTitle: 'Bennett - 前端工程化、Vue/Nuxt 实战与开源',
  twitterDescription: 'Bennett 的个人网站，专注前端工程化与 Vue/Nuxt 实战，分享 SSR 服务端渲染、性能优化与开发者体验心得，记录开源项目与 NPM 工具库的实践经验。',
})

useHead({
  link: [
    { rel: 'canonical', href: 'https://bennett-website.vercel.app/' },
  ],
  script: [
    {
      type: 'application/ld+json',
      innerHTML: JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'WebSite',
        'name': 'Bennett',
        'url': 'https://bennett-website.vercel.app/',
      }),
    },
    {
      type: 'application/ld+json',
      innerHTML: JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'Person',
        'name': 'Bennett',
        'url': 'https://bennett-website.vercel.app/',
        'jobTitle': '前端工程师',
        'sameAs': [
          'https://github.com/ruanbw',
          'https://www.npmjs.com/~ruanbw',
        ],
      }),
    },
  ],
})

/* ---------- 数据 ---------- */

// 01 作品：最近 3 个实战项目，与 /projects 同源
const { data: projects } = await useAsyncData('home-projects', () =>
  queryCollection('projects')
    .select('title', 'description', 'cover', 'tags', 'path', 'date')
    .order('date', 'DESC')
    .limit(3)
    .all())

// 02 写作：最近 3 篇文章
const { data: recentPosts } = await useAsyncData('home-recent-posts', () =>
  queryCollection('blog').select('title', 'path', 'date', 'description').order('date', 'DESC').limit(3).all())

// 首屏右侧的规格数字：用路径计数，避免为了数字把正文一起取回来
const { data: allProjectPaths } = await useAsyncData('home-project-count', () =>
  queryCollection('projects').select('path').all())
const { data: allPostPaths } = await useAsyncData('home-post-count', () =>
  queryCollection('blog').select('path').all())

const projectTotal = computed(() => allProjectPaths.value?.length ?? 0)
const postTotal = computed(() => allPostPaths.value?.length ?? 0)

interface GithubProfilePayload {
  login: string
  name: string | null
  bio: string | null
  avatarUrl: string
  profileUrl: string
  location: string | null
  publicRepos: number
  followers: number
  topLanguages: { name: string, percent: number }[]
}

interface GithubStarsPayload {
  totalStars: number
  totalRepos: number
  updatedAt: string
}

interface NpmStatsPayload {
  maintainer: string
  updatedAt: string
  totals: { packageCount: number, lastWeek: number, lastMonth: number, total: number }
}

// 03 开源：三个接口均走客户端懒加载，不阻塞 SSR 首字节与 hydration
const GITHUB = 'ruanbw'
const profileOpts = { server: false, lazy: true } as const

const { data: ghProfile } = await useFetch<GithubProfilePayload>(
  () => `/api/github/${GITHUB}`,
  { ...profileOpts, key: 'home-github-profile' },
)

const { data: ghStars, refresh: refreshStars } = await useFetch<GithubStarsPayload>(
  () => `/api/github/${GITHUB}/stars`,
  { ...profileOpts, key: 'home-github-stars' },
)

const { data: npmStats, refresh: refreshNpm } = await useFetch<NpmStatsPayload>(
  () => '/api/npm/stats',
  { ...profileOpts, key: 'home-npm-stats' },
)

const refreshing = ref(false)
async function refreshAll() {
  refreshing.value = true
  try {
    await Promise.all([refreshStars(), refreshNpm()])
  }
  finally {
    refreshing.value = false
  }
}

/* ---------- 展示辅助 ---------- */

function fmtInt(n: number) {
  return new Intl.NumberFormat(undefined).format(n)
}

function fmtCompact(n: number) {
  return new Intl.NumberFormat(undefined, {
    notation: n >= 10000 ? 'compact' : 'standard',
    maximumFractionDigits: 1,
  }).format(n)
}

const topLanguages = computed(() => (ghProfile.value?.topLanguages ?? []).slice(0, 3).map(l => l.name).join(' · '))

const statsUpdated = computed(() => {
  const raw = npmStats.value?.updatedAt || ghStars.value?.updatedAt
  if (!raw)
    return ''
  try {
    return new Date(raw).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
  }
  catch { return '' }
})

/** 两张大图：取第 1、3 个项目的封面，和上面的行式索引不重复展示标题 */
const figures = computed(() => {
  const list = projects.value ?? []
  return [list[0], list[2]]
    .filter(Boolean)
    .map((project) => {
      const p = project!
      const name = p.title.split(' — ')[0]
      const year = p.date ? new Date(p.date).getUTCFullYear() : ''
      return { src: p.cover, name, year: Number.isNaN(year) ? '' : year, path: p.path }
    })
})
</script>

<template>
  <PageContainer>
    <!-- ══ 首屏：规格表头 ══ -->
    <section class="grid grid-cols-6 gap-x-6 gap-y-10 border-b border-foreground pt-12 pb-12 sm:pt-16 lg:grid-cols-12">
      <div class="col-span-6 flex flex-wrap gap-x-10 gap-y-5 lg:col-span-2 lg:flex-col lg:justify-between lg:gap-10">
        <div class="flex flex-wrap gap-x-10 gap-y-5 lg:block">
          <div>
            <p class="font-mono text-[10px] tracking-[0.1em] text-faint uppercase">
              Role
            </p>
            <p class="mt-1.5 text-[13px] leading-snug font-medium">
              前端工程师<br>
              <span class="text-muted-foreground">Frontend Engineer</span>
            </p>
          </div>
          <div class="lg:mt-6">
            <p class="font-mono text-[10px] tracking-[0.1em] text-faint uppercase">
              Base
            </p>
            <p class="mt-1.5 text-[13px] font-medium">
              中国 · 远程
            </p>
          </div>
          <div class="lg:mt-6">
            <p class="font-mono text-[10px] tracking-[0.1em] text-faint uppercase">
              Stack
            </p>
            <p class="mt-1.5 text-[13px] leading-snug font-medium">
              TypeScript / Vue / Nuxt<br>
              <span class="text-muted-foreground">{{ topLanguages || 'SSR · Performance' }}</span>
            </p>
          </div>
        </div>
        <p class="hidden font-mono text-[9px] leading-[1.8] tracking-[0.08em] text-faint uppercase lg:block">
          China / Remote<br>UTC+8
        </p>
      </div>

      <div class="col-span-6 lg:col-span-7">
        <p class="mb-6 flex items-center gap-2.5 font-mono text-[10px] tracking-[0.12em] text-muted-foreground uppercase">
          <span class="h-0.5 w-5 bg-brand-bright" aria-hidden="true" />
          01 — Profile
        </p>
        <h1 class="text-display">
          造好用的产品，<br>写<span
            class="underline decoration-brand-bright whitespace-nowrap"
            style="text-decoration-thickness: 0.06em; text-underline-offset: 0.12em;"
          >清楚</span>的博客。
        </h1>
        <p class="mt-7 max-w-[46ch] text-body leading-relaxed text-muted-foreground">
          前端工程化、Vue / Nuxt SSR 与性能优化。做过视频点播平台、Telegram Bot 工具链和 AI 对话平台，也把踩过的坑写成了文章。
        </p>
        <div class="mt-8 flex flex-wrap gap-3">
          <NuxtLink
            to="/projects"
            class="inline-flex items-center gap-2 bg-foreground px-4 py-2.5 font-mono text-[10px] tracking-[0.08em] text-background uppercase transition-colors hover:bg-brand hover:text-background"
          >
            查看作品 <span aria-hidden="true">→</span>
          </NuxtLink>
          <NuxtLink
            to="/blogs"
            class="inline-flex items-center gap-2 border border-foreground px-4 py-2.5 font-mono text-[10px] tracking-[0.08em] text-foreground uppercase transition-colors hover:bg-foreground hover:text-background"
          >
            写点东西
          </NuxtLink>
        </div>
      </div>

      <aside class="col-span-6 lg:col-span-3 lg:self-end">
        <dl class="border-t border-foreground">
          <div class="grid grid-cols-[88px_minmax(0,1fr)] gap-3 border-b border-border py-2.5">
            <dt class="font-mono text-[10px] tracking-[0.1em] text-faint uppercase">
              Projects
            </dt>
            <dd class="text-[13px] font-medium tabular-nums">
              {{ String(projectTotal).padStart(2, '0') }} shipped
            </dd>
          </div>
          <div class="grid grid-cols-[88px_minmax(0,1fr)] gap-3 border-b border-border py-2.5">
            <dt class="font-mono text-[10px] tracking-[0.1em] text-faint uppercase">
              Essays
            </dt>
            <dd class="text-[13px] font-medium tabular-nums">
              {{ String(postTotal).padStart(2, '0') }} published
            </dd>
          </div>
          <div class="grid grid-cols-[88px_minmax(0,1fr)] gap-3 border-b border-border py-2.5">
            <dt class="font-mono text-[10px] tracking-[0.1em] text-faint uppercase">
              Packages
            </dt>
            <dd class="text-[13px] font-medium tabular-nums">
              {{ npmStats ? `${npmStats.totals.packageCount} on npm` : '—' }}
            </dd>
          </div>
          <div class="grid grid-cols-[88px_minmax(0,1fr)] gap-3 border-b border-border py-2.5">
            <dt class="font-mono text-[10px] tracking-[0.1em] text-faint uppercase">
              Updated
            </dt>
            <dd class="text-[13px] font-medium tabular-nums">
              {{ statsUpdated || '—' }}
            </dd>
          </div>
        </dl>
      </aside>
    </section>

    <!-- ══ 01 作品 ══ -->
    <section aria-labelledby="section-work" class="pt-12 pb-14">
      <SectionHeading id="section-work" index="02" title="精选作品" en="Selected Work">
        <NuxtLink
          to="/projects"
          class="font-mono text-[10px] tracking-[0.08em] text-muted-foreground uppercase transition-colors hover:text-foreground"
        >
          全部作品 →
        </NuxtLink>
      </SectionHeading>

      <ul v-if="projects?.length" class="mt-0">
        <li v-for="(project, i) in projects" :key="project.path">
          <ProjectEntry :project="project" :index="i + 1" />
        </li>
      </ul>
      <p v-else class="pt-8 text-small text-muted-foreground">
        暂无项目。
      </p>

      <div v-if="figures.length" class="mt-8 grid gap-6 sm:grid-cols-2">
        <figure v-for="(fig, i) in figures" :key="fig.path">
          <NuxtLink :to="fig.path" class="group block border border-border bg-muted">
            <div class="aspect-[16/9] overflow-hidden">
              <NuxtImg
                :src="fig.src"
                :alt="`${fig.name} 界面`"
                width="1200"
                height="675"
                sizes="100vw sm:50vw"
                quality="80"
                format="webp"
                loading="lazy"
                decoding="async"
                class="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.02] motion-reduce:transition-none"
              />
            </div>
          </NuxtLink>
          <figcaption class="mt-2 flex justify-between gap-4 border-t border-border pt-2 font-mono text-[9px] tracking-[0.09em] text-faint uppercase">
            <span>Fig. {{ String(i + 1).padStart(2, '0') }} — {{ fig.name }}</span>
            <span class="hidden sm:inline">Product UI · {{ fig.year }}</span>
          </figcaption>
        </figure>
      </div>
    </section>

    <!-- ══ 02 写作 ══ -->
    <section aria-labelledby="section-writing" class="border-t border-foreground pt-12 pb-14">
      <SectionHeading id="section-writing" index="03" title="写作" en="Essays">
        <NuxtLink
          to="/blogs"
          class="font-mono text-[10px] tracking-[0.08em] text-muted-foreground uppercase transition-colors hover:text-foreground"
        >
          全部文章 →
        </NuxtLink>
      </SectionHeading>

      <div v-if="recentPosts?.length" class="mt-0">
        <PostRow v-for="post in recentPosts" :key="post.path" :post="post" />
      </div>
      <p v-else class="pt-8 text-small text-muted-foreground">
        暂无文章。
      </p>
    </section>

    <!-- ══ 03 开源 ══ -->
    <section aria-labelledby="section-oss" class="border-t border-foreground pt-12 pb-14">
      <SectionHeading id="section-oss" index="04" title="开源" en="Open Source">
        <a
          href="https://github.com/ruanbw"
          target="_blank"
          rel="noopener noreferrer"
          class="font-mono text-[10px] tracking-[0.08em] text-muted-foreground uppercase transition-colors hover:text-foreground"
        >GitHub ↗</a>
      </SectionHeading>

      <div class="mt-0 grid grid-cols-2 gap-px border border-border bg-border sm:grid-cols-4">
        <div class="bg-background p-5">
          <p class="font-mono text-[10px] tracking-[0.1em] text-faint uppercase">
            GitHub Stars
          </p>
          <p class="mt-2 text-stat tabular-nums">
            {{ ghStars ? fmtInt(ghStars.totalStars) : '—' }}
          </p>
          <p class="mt-2 font-mono text-[9px] tracking-[0.06em] text-faint uppercase">
            {{ ghProfile ? `across ${ghProfile.publicRepos} repos` : 'public only' }}
          </p>
        </div>
        <div class="bg-background p-5">
          <p class="font-mono text-[10px] tracking-[0.1em] text-faint uppercase">
            NPM Downloads
          </p>
          <p class="mt-2 text-stat tabular-nums">
            {{ npmStats ? fmtCompact(npmStats.totals.total) : '—' }}
          </p>
          <p class="mt-2 font-mono text-[9px] tracking-[0.06em] text-faint uppercase">
            last 30 days
          </p>
        </div>
        <div class="bg-background p-5">
          <p class="font-mono text-[10px] tracking-[0.1em] text-faint uppercase">
            Packages
          </p>
          <p class="mt-2 text-stat tabular-nums">
            {{ npmStats ? fmtInt(npmStats.totals.packageCount) : '—' }}
          </p>
          <p class="mt-2 font-mono text-[9px] tracking-[0.06em] text-faint uppercase">
            published
          </p>
        </div>
        <div class="bg-background p-5">
          <p class="font-mono text-[10px] tracking-[0.1em] text-faint uppercase">
            Repositories
          </p>
          <p class="mt-2 text-stat tabular-nums">
            {{ ghProfile ? fmtInt(ghProfile.publicRepos) : '—' }}
          </p>
          <p class="mt-2 font-mono text-[9px] tracking-[0.06em] text-faint uppercase">
            forks excluded
          </p>
        </div>
      </div>

      <div class="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-3">
        <p class="font-mono text-[9px] tracking-[0.07em] text-faint uppercase">
          仅统计公开仓库，fork 不计入<span v-if="statsUpdated"> · 数据缓存每小时更新</span>
        </p>
        <button
          type="button"
          class="group inline-flex items-center gap-1.5 font-mono text-[9px] tracking-[0.07em] text-muted-foreground uppercase transition-colors hover:text-foreground"
          @click="refreshAll"
        >
          <Icon
            name="carbon:renew"
            class="size-3"
            :class="refreshing ? 'motion-safe:animate-spin' : 'group-hover:rotate-180 motion-reduce:group-hover:rotate-0'"
            aria-hidden="true"
          />
          {{ refreshing ? '更新中' : '刷新数据' }}
        </button>
      </div>
    </section>
  </PageContainer>
</template>
