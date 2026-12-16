<script setup lang="ts">
import { formatDate } from '~/lib/utils'

definePageMeta({
  title: 'pages.title.blog',
})

const route = useRoute()
const { t } = useI18n()
const contentPath = route.path.replace(/\/+$/, '') || '/'

const { data: doc } = await useAsyncData(`blog${contentPath}`, () => queryCollection('blog').path(contentPath).first())

if (!doc.value) {
  throw createError({
    statusCode: 404,
    statusMessage: t('pages.blog.notFound'),
  })
}

const SITE_URL = useSiteUrl()
const canonicalUrl = `${SITE_URL}${contentPath === '/'
  ? '/'
  : contentPath}`
// blog 集合目前无封面字段：有则用绝对地址，否则回退站内默认分享图。
// 原来回退到 avatar.jpg——一张 460×460 头像被塞进 1.91:1 的分享卡，会被平台裁成一条。
const docCover = (doc.value as { cover?: unknown }).cover
const ogImage = typeof docCover === 'string' && docCover.length > 0
  ? (docCover.startsWith('http')
      ? docCover
      : `${SITE_URL}${docCover}`)
  : `${SITE_URL}/og-image.png`
const publishedTime = doc.value.date
  ? new Date(doc.value.date).toISOString()
  : undefined

// 相关阅读：同集合按时间倒序取 3 篇（排除当前）
const { data: relatedPosts } = await useAsyncData(`blog-related${contentPath}`, () =>
  queryCollection('blog').select('title', 'path', 'date', 'description').order('date', 'DESC').all())
const related = computed(() => (relatedPosts.value ?? []).filter(p => p.path !== contentPath).slice(0, 3))

// 右侧目录：由 MDC 解析正文时生成的标题树，无需自己遍历 AST
const tocLinks = computed(() => doc.value?.body?.toc?.links ?? [])

const tags = computed(() => (doc.value as { tags?: string[] }).tags ?? [])

useSeoMeta({
  title: doc.value.title,
  description: doc.value.description,
  ogType: 'article',
  ogTitle: doc.value.title,
  ogDescription: doc.value.description,
  ogImage,
  ogUrl: canonicalUrl,
  articlePublishedTime: publishedTime,
  author: 'Bennett',
  twitterCard: 'summary_large_image',
  twitterTitle: doc.value.title,
  twitterDescription: doc.value.description,
  twitterImage: ogImage,
})

useHead({
  // 标题只由 useSeoMeta 提供，统一走全局 titleTemplate '%s · Bennett'，避免双后缀
  link: [
    { rel: 'canonical', href: canonicalUrl },
  ],
  script: [
    {
      type: 'application/ld+json',
      innerHTML: JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'BlogPosting',
        '@id': `${canonicalUrl}#article`,
        'headline': doc.value.title,
        'description': doc.value.description,
        'image': ogImage,
        'datePublished': publishedTime,
        'author': { '@type': 'Person', 'name': 'Bennett', 'url': `${SITE_URL}/` },
        'publisher': { '@type': 'Person', 'name': 'Bennett', 'url': `${SITE_URL}/` },
        'url': canonicalUrl,
        'mainEntityOfPage': { '@type': 'WebPage', '@id': canonicalUrl },
        'inLanguage': 'zh-CN',
      }),
    },
    {
      type: 'application/ld+json',
      innerHTML: JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        'itemListElement': [
          {
            '@type': 'ListItem',
            'position': 1,
            'name': '首页',
            'item': `${SITE_URL}/`,
          },
          {
            '@type': 'ListItem',
            'position': 2,
            'name': '博客',
            'item': `${SITE_URL}/blogs`,
          },
          {
            '@type': 'ListItem',
            'position': 3,
            'name': doc.value.title,
            'item': canonicalUrl,
          },
        ],
      }),
    },
  ],
})
</script>

<template>
  <PageContainer v-if="doc">
    <nav
      aria-label="面包屑"
      class="flex items-center gap-2 pt-10 font-mono text-[10px] tracking-[0.08em] text-faint uppercase sm:pt-14"
    >
      <NuxtLink to="/" class="transition-colors hover:text-foreground">
        首页
      </NuxtLink>
      <span aria-hidden="true">/</span>
      <NuxtLink to="/blogs" class="transition-colors hover:text-foreground">
        写作
      </NuxtLink>
    </nav>

    <article>
      <header class="border-b border-foreground pt-8 pb-10">
        <div class="grid grid-cols-6 gap-x-6 gap-y-8 lg:grid-cols-12">
          <div class="col-span-6 lg:col-span-2">
            <p class="font-mono text-[10px] tracking-[0.1em] text-faint uppercase">
              Published
            </p>
            <time
              v-if="doc.date"
              :datetime="new Date(doc.date as string | Date).toISOString()"
              class="mt-1.5 block font-mono text-[11px] tabular-nums"
            >
              {{ formatDate(doc.date as string | Date) }}
            </time>
            <template v-if="tags.length">
              <p class="mt-6 font-mono text-[10px] tracking-[0.1em] text-faint uppercase">
                Tags
              </p>
              <p class="mt-1.5 font-mono text-[10px] leading-relaxed tracking-[0.06em] text-muted-foreground uppercase">
                {{ tags.join(' / ') }}
              </p>
            </template>
          </div>

          <div class="col-span-6 lg:col-span-10">
            <p class="mb-6 flex items-center gap-2.5 font-mono text-[10px] tracking-[0.12em] text-muted-foreground uppercase">
              <span class="h-0.5 w-5 bg-brand-bright" aria-hidden="true" />
              02 — Essay
            </p>
            <h1 class="text-title text-balance">
              {{ doc.title }}
            </h1>
            <p v-if="doc.description" class="mt-5 max-w-[62ch] text-body leading-relaxed text-muted-foreground">
              {{ doc.description }}
            </p>
          </div>
        </div>
      </header>

      <!-- 移动端：目录折叠在正文上方（桌面端由右侧 sticky 栏承担） -->
      <details
        v-if="tocLinks.length"
        class="mt-8 border border-border p-4 lg:hidden"
      >
        <summary class="cursor-pointer font-mono text-[10px] tracking-[0.12em] text-muted-foreground uppercase">
          目录
        </summary>
        <div class="mt-3">
          <TableOfContents :links="tocLinks" />
        </div>
      </details>

      <!-- 正文 + 右侧目录 -->
      <div class="mt-10 grid gap-x-12 lg:grid-cols-12">
        <!-- min-w-0：grid 子项默认 min-width:auto，会被正文里长代码行的
             min-content 宽度撑开，导致移动端整页横向溢出 -->
        <div class="prose min-w-0 max-w-[var(--container-measure)] lg:col-span-8">
          <ContentRenderer :value="doc" />
        </div>

        <!-- 桌面端右侧 sticky 目录 -->
        <!-- 目录只是版面右栏，不是独立的 complementary landmark：用 div，避免 aside 嵌在 main 里 -->
        <div v-if="tocLinks.length" class="hidden min-w-0 lg:col-span-4 lg:block">
          <div class="sticky top-24 max-h-[calc(100dvh-7rem)] overflow-y-auto pb-8">
            <TableOfContents :links="tocLinks" />
          </div>
        </div>
      </div>
    </article>

    <section v-if="related.length" class="mt-16 border-t border-foreground pt-12 pb-14">
      <SectionHeading index="03" title="相关阅读" en="Related">
        <NuxtLink
          to="/blogs"
          class="font-mono text-[10px] tracking-[0.08em] text-muted-foreground uppercase transition-colors hover:text-foreground"
        >
          全部文章 →
        </NuxtLink>
      </SectionHeading>
      <div class="mt-0">
        <PostRow v-for="post in related" :key="post.path" :post="post" />
      </div>
    </section>
  </PageContainer>
</template>
