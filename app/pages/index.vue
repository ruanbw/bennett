<script setup lang="ts">
import { formatDate } from '~/lib/utils'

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
    .select('title', 'description', 'cover', 'tags', 'path')
    .order('date', 'DESC')
    .limit(3)
    .all())

// 02 写作：最近 3 篇文章
const { data: recentPosts } = await useAsyncData('home-recent-posts', () =>
  queryCollection('blog').select('title', 'path', 'date', 'description').order('date', 'DESC').limit(3).all())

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
</script>

<template>
  <PageContainer>
    <!-- ══ 首屏：纯排版，无卡片无边框 ══ -->
    <section class="pt-14 pb-12 sm:pt-22 sm:pb-16">
      <div class="grid gap-10 lg:grid-cols-12 lg:items-end lg:gap-16">
        <div class="lg:col-span-8">
          <h1 class="rise rise-1 font-display text-display text-balance">
            造好用的产品，<br>写清楚的博客。
          </h1>
          <p class="rise rise-2 mt-7 max-w-[50ch] text-body text-muted-foreground">
            前端工程化、Vue/Nuxt SSR 与性能优化。做过视频点播平台、Telegram Bot 工具链和 AI 对话平台，也把踩过的坑写成了文章。
          </p>

          <div class="rise rise-3 mt-9 flex flex-wrap items-center gap-x-7 gap-y-3">
            <NuxtLink
              to="/projects"
              class="group inline-flex items-center gap-1.5 text-small font-medium text-foreground"
            >
              <span class="border-b border-rule-strong pb-0.5 transition-colors group-hover:border-foreground">查看作品</span>
              <Icon
                name="carbon:arrow-right"
                class="size-4 transition-transform duration-300 ease-editorial group-hover:translate-x-1"
                aria-hidden="true"
              />
            </NuxtLink>
            <NuxtLink
              to="/blogs"
              class="group inline-flex items-center gap-1.5 text-small font-medium text-foreground"
            >
              <span class="border-b border-rule-strong pb-0.5 transition-colors group-hover:border-foreground">写点东西</span>
              <Icon
                name="carbon:arrow-right"
                class="size-4 transition-transform duration-300 ease-editorial group-hover:translate-x-1"
                aria-hidden="true"
              />
            </NuxtLink>
            <a
              href="https://github.com/ruanbw"
              target="_blank"
              rel="noopener noreferrer"
              class="text-small text-muted-foreground transition-colors hover:text-foreground"
            >
              GitHub ↗
            </a>
          </div>
        </div>

        <dl class="rise rise-3 grid gap-5 border-t border-border pt-5 lg:col-span-4 lg:content-end lg:justify-items-end lg:border-t-0 lg:pt-0 lg:text-right">
          <div>
            <dt class="text-label uppercase text-muted-foreground">
              所在地
            </dt>
            <dd class="mt-1 text-[0.9375rem]">
              {{ ghProfile?.location || '中国 · 远程' }}
            </dd>
          </div>
          <div>
            <dt class="text-label uppercase text-muted-foreground">
              技术栈
            </dt>
            <dd class="mt-1 text-[0.9375rem]">
              {{ topLanguages || 'TypeScript · Vue · Nuxt' }}
            </dd>
          </div>
          <div>
            <dt class="text-label uppercase text-muted-foreground">
              也在
            </dt>
            <dd class="mt-1 flex gap-3 text-[0.9375rem] lg:justify-end">
              <a
                href="https://www.npmjs.com/~ruanbw"
                target="_blank"
                rel="noopener noreferrer"
                class="text-muted-foreground transition-colors hover:text-foreground"
              >npm</a>
              <NuxtLink to="/demos/components" class="text-muted-foreground transition-colors hover:text-foreground">
                组件演示
              </NuxtLink>
            </dd>
          </div>
        </dl>
      </div>
    </section>

    <!-- ══ 01 作品 ══ -->
    <section aria-labelledby="section-work" class="py-12 sm:py-16">
      <SectionHeading id="section-work" title="精选作品">
        <NuxtLink
          to="/projects"
          class="text-[0.75rem] text-muted-foreground transition-colors hover:text-foreground"
        >
          全部项目 →
        </NuxtLink>
      </SectionHeading>

      <div v-if="projects?.length" class="grid gap-x-8 gap-y-10 pt-10 sm:grid-cols-2 lg:grid-cols-3">
        <ProjectEntry
          v-for="project in projects"
          :key="project.path"
          :project="project"
        />
      </div>
      <p v-else class="pt-10 text-small text-muted-foreground">
        暂无项目。
      </p>
    </section>

    <!-- ══ 02 写作 ══ -->
    <section aria-labelledby="section-writing" class="py-12 sm:py-16">
      <SectionHeading id="section-writing" title="写作">
        <NuxtLink
          to="/blogs"
          class="text-[0.75rem] text-muted-foreground transition-colors hover:text-foreground"
        >
          全部文章 →
        </NuxtLink>
      </SectionHeading>

      <ul v-if="recentPosts?.length">
        <li
          v-for="post in recentPosts"
          :key="post.path"
          class="border-b border-border last:border-b-0"
        >
          <NuxtLink
            :to="post.path"
            class="group grid gap-1 py-6 sm:grid-cols-12 sm:items-baseline sm:gap-6 sm:py-7"
          >
            <time
              :datetime="new Date(post.date as any).toISOString()"
              class="text-[0.75rem] tabular-nums text-faint sm:col-span-2"
            >
              {{ formatDate(post.date as any) }}
            </time>
            <div class="sm:col-span-10">
              <h3 class="font-display text-heading leading-snug transition-colors group-hover:text-brand">
                {{ post.title }}
              </h3>
              <p v-if="post.description" class="mt-1.5 max-w-[62ch] text-small text-muted-foreground">
                {{ post.description }}
              </p>
            </div>
          </NuxtLink>
        </li>
      </ul>
      <p v-else class="pt-10 text-small text-muted-foreground">
        暂无文章。
      </p>
    </section>

    <!-- ══ 03 开源 ══ -->
    <section aria-labelledby="section-oss" class="py-12 sm:py-16">
      <SectionHeading id="section-oss" title="开源">
        <a
          href="https://github.com/ruanbw"
          target="_blank"
          rel="noopener noreferrer"
          class="text-[0.75rem] text-muted-foreground transition-colors hover:text-foreground"
        >GitHub ↗</a>
      </SectionHeading>

      <div class="flex flex-wrap items-center justify-between gap-6 pt-10">
        <div class="flex items-center gap-4">
          <NuxtImg
            v-if="ghProfile?.avatarUrl"
            :src="ghProfile.avatarUrl"
            :alt="`${ghProfile.login} 的 GitHub 头像`"
            width="46"
            height="46"
            sizes="46px"
            densities="1x 2x"
            quality="80"
            format="webp"
            loading="lazy"
            decoding="async"
            class="size-[46px] rounded-full object-cover ring-1 ring-border"
          />
          <div v-else class="size-[46px] rounded-full bg-muted" />
          <div class="min-w-0">
            <p class="font-display text-[1.25rem] leading-tight">
              {{ ghProfile?.name || 'Bennett' }}
            </p>
            <a
              :href="ghProfile?.profileUrl || 'https://github.com/ruanbw'"
              target="_blank"
              rel="noopener noreferrer"
              class="text-small text-muted-foreground transition-colors hover:text-foreground"
            >@{{ ghProfile?.login || 'ruanbw' }}</a>
          </div>
        </div>

        <dl class="ml-auto flex flex-wrap justify-end gap-x-10 gap-y-5">
          <div class="grid gap-1">
            <dt class="text-[0.75rem] text-faint">
              Stars
            </dt>
            <dd class="font-display text-[1.75rem] leading-tight tabular-nums">
              {{ ghStars ? fmtInt(ghStars.totalStars) : '—' }}
            </dd>
          </div>
          <div class="grid gap-1">
            <dt class="text-[0.75rem] text-faint">
              NPM 下载
            </dt>
            <dd class="font-display text-[1.75rem] leading-tight tabular-nums">
              {{ npmStats ? fmtCompact(npmStats.totals.total) : '—' }}
            </dd>
          </div>
          <div class="grid gap-1">
            <dt class="text-[0.75rem] text-faint">
              公开包
            </dt>
            <dd class="font-display text-[1.75rem] leading-tight tabular-nums">
              {{ npmStats ? fmtInt(npmStats.totals.packageCount) : '—' }}
            </dd>
          </div>
          <div class="grid gap-1">
            <dt class="text-[0.75rem] text-faint">
              仓库
            </dt>
            <dd class="font-display text-[1.75rem] leading-tight tabular-nums">
              {{ ghProfile ? fmtInt(ghProfile.publicRepos) : '—' }}
            </dd>
          </div>
        </dl>
      </div>

      <div class="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-border pt-4 text-[0.75rem] text-faint">
        <p>
          仅统计公开仓库，fork 不计入<span v-if="statsUpdated"> · 数据缓存每小时更新</span>
        </p>
        <button
          type="button"
          class="group inline-flex items-center gap-1.5 transition-colors hover:text-foreground"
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

<style scoped>
/* 首屏逐段淡入：只在支持动效的设备上生效 */
@keyframes rise {
  from {
    opacity: 0;
    transform: translateY(14px);
  }

  to {
    opacity: 1;
    transform: none;
  }
}

.rise {
  animation: rise var(--duration-slow) var(--ease-editorial) backwards;
}

.rise-1 { animation-delay: 40ms; }
.rise-2 { animation-delay: 120ms; }
.rise-3 { animation-delay: 200ms; }

@media (prefers-reduced-motion: reduce) {
  .rise {
    animation: none;
  }
}
</style>
