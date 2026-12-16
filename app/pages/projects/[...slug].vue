<script setup lang="ts">
definePageMeta({
  title: 'pages.title.projects',
})

const route = useRoute()
const { t } = useI18n()
const contentPath = route.path.replace(/\/+$/, '') || '/'

const { data: doc } = await useAsyncData(`project${contentPath}`, () => queryCollection('projects').path(contentPath).first())

if (!doc.value) {
  throw createError({
    statusCode: 404,
    statusMessage: t('pages.projects.notFound'),
  })
}

const SITE_URL = useSiteUrl()
// canonical 必须是本站绝对地址；doc.url 是站外演示地址，仅保留为页面“访问项目”外链
const canonicalUrl = `${SITE_URL}${contentPath === '/'
  ? '/'
  : contentPath}`
const coverImage = doc.value.cover.startsWith('http')
  ? doc.value.cover
  : `${SITE_URL}${doc.value.cover}`
const publishedTime = doc.value.date
  ? new Date(doc.value.date).toISOString()
  : undefined

// 相关项目：同集合按时间倒序取 3 个（排除当前）
const { data: relatedProjects } = await useAsyncData(`project-related${contentPath}`, () =>
  queryCollection('projects').select('title', 'description', 'path', 'date').order('date', 'DESC').all())
const related = computed(() => (relatedProjects.value ?? []).filter(p => p.path !== contentPath).slice(0, 3))

const tocLinks = computed(() => doc.value?.body?.toc?.links ?? [])

const year = computed(() => (doc.value?.date
  ? new Date(doc.value.date as string | Date).getUTCFullYear()
  : ''))

const titleParts = computed(() => {
  const [name, ...rest] = (doc.value?.title ?? '').split(' — ')
  return {
    name,
    subtitle: rest.join(' — '),
  }
})

useSeoMeta({
  title: doc.value.title,
  description: doc.value.description,
  ogType: 'article',
  ogTitle: doc.value.title,
  ogDescription: doc.value.description,
  ogImage: coverImage,
  ogUrl: canonicalUrl,
  articlePublishedTime: publishedTime,
  author: 'Bennett',
  twitterCard: 'summary_large_image',
  twitterTitle: doc.value.title,
  twitterDescription: doc.value.description,
  twitterImage: coverImage,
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
        '@type': 'CreativeWork',
        '@id': `${canonicalUrl}#work`,
        'name': doc.value.title,
        'description': doc.value.description,
        // url 可选：未公开上架的项目（如仅内部/审核中的 App）不编造外链，直接不渲染入口
        'url': doc.value.url || canonicalUrl,
        'image': coverImage,
        'datePublished': publishedTime,
        'author': { '@type': 'Person', 'name': 'Bennett', 'url': `${SITE_URL}/` },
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
            'name': '项目',
            'item': `${SITE_URL}/projects`,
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
      <NuxtLink to="/projects" class="transition-colors hover:text-foreground">
        作品
      </NuxtLink>
    </nav>

    <article>
      <!-- 标题区：规格表 + 大字标题 -->
      <header class="border-b border-foreground pt-8 pb-10">
        <div class="grid grid-cols-6 gap-x-6 gap-y-8 lg:grid-cols-12">
          <div class="col-span-6 lg:col-span-2">
            <p class="font-mono text-[10px] tracking-[0.1em] text-faint uppercase">
              Year
            </p>
            <p class="mt-1.5 font-mono text-[11px] tabular-nums">
              {{ year || '—' }}
            </p>

            <template v-if="doc.tags?.length">
              <p class="mt-6 font-mono text-[10px] tracking-[0.1em] text-faint uppercase">
                Stack
              </p>
              <p class="mt-1.5 font-mono text-[10px] leading-relaxed tracking-[0.06em] text-muted-foreground uppercase">
                {{ doc.tags.join(' / ') }}
              </p>
            </template>

            <template v-if="doc.url">
              <p class="mt-6 font-mono text-[10px] tracking-[0.1em] text-faint uppercase">
                Link
              </p>
              <a
                :href="doc.url"
                target="_blank"
                rel="noopener noreferrer"
                class="mt-1.5 inline-flex items-center gap-1 border-b border-foreground pb-0.5 font-mono text-[10px] tracking-[0.06em] text-muted-foreground uppercase transition-colors hover:text-foreground"
              >{{ $t('pages.projects.visit') }} ↗</a>
            </template>
          </div>

          <div class="col-span-6 lg:col-span-10">
            <p class="mb-6 flex items-center gap-2.5 font-mono text-[10px] tracking-[0.12em] text-muted-foreground uppercase">
              <span class="h-0.5 w-5 bg-brand-bright" aria-hidden="true" />
              02 — Case Study
            </p>
            <h1 class="text-title text-balance">
              {{ titleParts.name }}
            </h1>
            <p v-if="titleParts.subtitle" class="mt-3 text-[20px] leading-snug tracking-[-0.02em] text-muted-foreground">
              {{ titleParts.subtitle }}
            </p>
            <p v-if="doc.description" class="mt-5 max-w-[62ch] text-body leading-relaxed text-muted-foreground">
              {{ doc.description }}
            </p>
          </div>
        </div>
      </header>

      <!-- 封面：通栏、直角，图注走等宽 -->
      <figure class="mt-10">
        <div class="aspect-[16/9] w-full overflow-hidden border border-border bg-muted">
          <NuxtImg
            :src="doc.cover"
            :alt="doc.title"
            width="1600"
            height="900"
            class="h-full w-full object-cover object-top"
            loading="eager"
            fetchpriority="high"
            decoding="async"
            format="webp"
            quality="80"
            sizes="sm:100vw xl:100vw"
            densities="1x"
          />
        </div>
        <figcaption class="mt-2 flex justify-between gap-4 border-t border-border pt-2 font-mono text-[9px] tracking-[0.09em] text-faint uppercase">
          <span>Fig. 01 — {{ titleParts.name }}</span>
          <span v-if="year">{{ year }}</span>
        </figcaption>
      </figure>

      <!-- 移动端：目录折叠在正文上方 -->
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
        <div class="prose min-w-0 max-w-[var(--container-measure)] lg:col-span-8">
          <ContentRenderer :value="doc" />
        </div>
        <!-- 目录只是版面右栏，不是独立的 complementary landmark：用 div，避免 aside 嵌在 main 里 -->
        <div v-if="tocLinks.length" class="hidden min-w-0 lg:col-span-4 lg:block">
          <div class="sticky top-24 max-h-[calc(100dvh-7rem)] overflow-y-auto pb-8">
            <TableOfContents :links="tocLinks" />
          </div>
        </div>
      </div>

      <!-- 演示视频 -->
      <section v-if="doc.video" class="mt-16 border-t border-foreground pt-12">
        <SectionHeading index="03" title="$t('pages.projects.demoVideo')" en="Demo" />
        <div class="mt-6 overflow-hidden border border-border bg-muted">
          <video
            :src="doc.video"
            class="block aspect-video w-full"
            controls
            playsinline
            preload="none"
            :poster="doc.cover"
          />
        </div>
      </section>

      <!-- 界面截图 -->
      <section v-if="doc.images?.length" class="mt-16 border-t border-foreground pt-12">
        <SectionHeading index="04" :title="$t('pages.projects.screenshots')" en="Screenshots">
          <span class="font-mono text-[10px] tracking-[0.08em] text-faint tabular-nums">{{ doc.images.length }} 张</span>
        </SectionHeading>
        <div class="mt-6 grid gap-6 sm:grid-cols-2">
          <figure v-for="(img, i) in doc.images" :key="img">
            <div class="border border-border bg-muted">
              <NuxtImg
                :src="img"
                :alt="`${doc.title} 界面截图 ${i + 1}`"
                width="900"
                height="600"
                class="block w-full"
                loading="lazy"
                decoding="async"
                format="webp"
                quality="80"
                sizes="sm:50vw xl:50vw"
              />
            </div>
            <figcaption class="mt-2 border-t border-border pt-2 font-mono text-[9px] tracking-[0.09em] text-faint uppercase">
              Fig. {{ String(i + 2).padStart(2, '0') }} — {{ titleParts.name }} · 截图 {{ i + 1 }}
            </figcaption>
          </figure>
        </div>
      </section>
    </article>

    <section v-if="related.length" class="mt-16 border-t border-foreground pt-12 pb-14">
      <SectionHeading index="05" title="相关项目" en="Related">
        <NuxtLink
          to="/projects"
          class="font-mono text-[10px] tracking-[0.08em] text-muted-foreground uppercase transition-colors hover:text-foreground"
        >
          全部项目 →
        </NuxtLink>
      </SectionHeading>
      <ul class="mt-0">
        <li v-for="(project, i) in related" :key="project.path">
          <ProjectEntry :project="project" :index="i + 1" />
        </li>
      </ul>
    </section>
  </PageContainer>
</template>
