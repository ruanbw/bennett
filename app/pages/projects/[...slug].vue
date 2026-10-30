<script setup lang="ts">
import { formatDate } from '~/lib/utils'

definePageMeta({
  title: 'pages.title.projects',
})

const route = useRoute()
const { t } = useI18n()
const contentPath = route.path

const { data: doc } = await useAsyncData(`project${contentPath}`, () => queryCollection('projects').path(contentPath).first())

if (!doc.value) {
  throw createError({
    statusCode: 404,
    statusMessage: t('pages.projects.notFound'),
  })
}

const SITE_URL = 'https://bennett-website.vercel.app'
// canonical 必须是本站绝对地址；doc.url 是站外演示地址，仅保留为页面“访问项目”外链
const canonicalUrl = `${SITE_URL}${route.path}`
const coverImage = doc.value.cover.startsWith('http') ? doc.value.cover : `${SITE_URL}${doc.value.cover}`
const publishedTime = doc.value.date ? new Date(doc.value.date).toISOString() : undefined

// 相关项目：同集合按时间倒序取 3 个（排除当前）
const { data: relatedProjects } = await useAsyncData(`project-related${contentPath}`, () =>
  queryCollection('projects').select('title', 'description', 'path', 'date').order('date', 'DESC').all())
const related = computed(() => (relatedProjects.value ?? []).filter(p => p.path !== contentPath).slice(0, 3))

const tocLinks = computed(() => doc.value?.body?.toc?.links ?? [])

const year = computed(() => (doc.value?.date ? new Date(doc.value.date as string | Date).getUTCFullYear() : ''))

useSeoMeta({
  title: doc.value.title,
  description: doc.value.description,
  ogType: 'website',
  ogTitle: doc.value.title,
  ogDescription: doc.value.description,
  ogImage: coverImage,
  ogUrl: canonicalUrl,
  author: 'Bennett',
  twitterCard: 'summary_large_image',
  twitterTitle: doc.value.title,
  twitterDescription: doc.value.description,
  twitterImage: coverImage,
})

useHead({
  // 标题只由 useSeoMeta 提供，统一走全局 titleTemplate '%s · Bennett'，避免双后缀
  link: [{ rel: 'canonical', href: canonicalUrl }],
  script: [
    {
      type: 'application/ld+json',
      innerHTML: JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'CreativeWork',
        'name': doc.value.title,
        'description': doc.value.description,
        // url 可选：未公开上架的项目（如仅内部/审核中的 App）不编造外链，直接不渲染入口
        'url': doc.value.url || undefined,
        'image': coverImage,
        'datePublished': publishedTime,
        'author': { '@type': 'Person', 'name': 'Bennett' },
      }),
    },
    {
      type: 'application/ld+json',
      innerHTML: JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        'itemListElement': [
          { '@type': 'ListItem', 'position': 1, 'name': '首页', 'item': `${SITE_URL}/` },
          { '@type': 'ListItem', 'position': 2, 'name': '项目', 'item': `${SITE_URL}/projects` },
          { '@type': 'ListItem', 'position': 3, 'name': doc.value.title, 'item': canonicalUrl },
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
      class="flex items-center gap-1.5 pt-10 text-[0.75rem] text-faint sm:pt-14"
    >
      <NuxtLink to="/" class="text-muted-foreground transition-colors hover:text-foreground">
        首页
      </NuxtLink>
      <span aria-hidden="true">/</span>
      <NuxtLink to="/projects" class="text-muted-foreground transition-colors hover:text-foreground">
        作品
      </NuxtLink>
    </nav>

    <article>
      <!-- 标题区：大字 + 一句说明 + 规格表 -->
      <header class="pt-8">
        <h1 class="font-display text-title text-balance">
          {{ doc.title }}
        </h1>
        <p v-if="doc.description" class="mt-5 max-w-[62ch] text-body text-muted-foreground">
          {{ doc.description }}
        </p>

        <dl class="mt-8 grid gap-5 border-t border-border pt-5 sm:grid-cols-2 lg:grid-cols-4">
          <div v-if="doc.tags?.length">
            <dt class="text-label uppercase text-muted-foreground">
              技术栈
            </dt>
            <dd class="mt-1 text-small">
              {{ doc.tags.join(' / ') }}
            </dd>
          </div>
          <div v-if="year">
            <dt class="text-label uppercase text-muted-foreground">
              时间
            </dt>
            <dd class="mt-1 text-small tabular-nums">
              {{ year }}
            </dd>
          </div>
          <div v-if="doc.url">
            <dt class="text-label uppercase text-muted-foreground">
              链接
            </dt>
            <dd class="mt-1 text-small">
              <a
                :href="doc.url"
                target="_blank"
                rel="noopener noreferrer"
                class="text-muted-foreground transition-colors hover:text-foreground"
              >{{ $t('pages.projects.visit') }} ↗</a>
            </dd>
          </div>
        </dl>
      </header>

      <!-- 封面：通栏、直角 -->
      <div class="mt-8 aspect-[16/9] w-full overflow-hidden bg-muted">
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
          sizes="100vw sm:100vw"
        />
      </div>

      <!-- 移动端：目录折叠在正文上方 -->
      <details
        v-if="tocLinks.length"
        class="mt-8 rounded-md border border-border p-4 lg:hidden"
      >
        <summary class="cursor-pointer text-label font-medium uppercase text-muted-foreground">
          目录
        </summary>
        <div class="mt-3">
          <TableOfContents :links="tocLinks" />
        </div>
      </details>

      <!-- 正文 + 右侧目录 -->
      <div class="mt-10 grid gap-x-16 lg:grid-cols-12">
        <div class="prose min-w-0 max-w-[var(--container-measure)] lg:col-span-8">
          <ContentRenderer :value="doc" />
        </div>
        <aside v-if="tocLinks.length" class="hidden min-w-0 lg:col-span-4 lg:block">
          <div class="sticky top-8 max-h-[calc(100vh-4rem)] overflow-y-auto pb-8">
            <TableOfContents :links="tocLinks" />
          </div>
        </aside>
      </div>

      <!-- 演示视频 -->
      <section v-if="doc.video" class="pt-14">
        <SectionHeading :title="$t('pages.projects.demoVideo')" />
        <div class="mt-8 overflow-hidden bg-muted">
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
      <section v-if="doc.images?.length" class="pt-14">
        <SectionHeading :title="$t('pages.projects.screenshots')">
          <span class="text-[0.75rem] text-faint">{{ doc.images.length }} 张</span>
        </SectionHeading>
        <div class="grid gap-6 pt-8 sm:grid-cols-2">
          <figure v-for="(img, i) in doc.images" :key="img">
            <NuxtImg
              :src="img"
              :alt="`${doc.title} 界面截图 ${i + 1}`"
              width="900"
              height="600"
              class="w-full bg-muted"
              loading="lazy"
              decoding="async"
              format="webp"
              quality="80"
              sizes="100vw sm:50vw"
            />
            <figcaption class="mt-2 text-[0.75rem] text-faint">
              {{ doc.title }} · 截图 {{ i + 1 }}
            </figcaption>
          </figure>
        </div>
      </section>
    </article>

    <section v-if="related.length" class="pt-16 pb-16">
      <SectionHeading title="相关项目">
        <NuxtLink
          to="/projects"
          class="text-[0.75rem] text-muted-foreground transition-colors hover:text-foreground"
        >
          全部项目 →
        </NuxtLink>
      </SectionHeading>
      <ul>
        <li
          v-for="project in related"
          :key="project.path"
          class="border-b border-border last:border-b-0"
        >
          <NuxtLink
            :to="project.path"
            class="group grid gap-1 py-6 sm:grid-cols-12 sm:items-baseline sm:gap-6"
          >
            <time
              :datetime="new Date(project.date as string | Date).toISOString()"
              class="text-[0.75rem] tabular-nums text-faint sm:col-span-2"
            >
              {{ formatDate(project.date as string | Date) }}
            </time>
            <div class="sm:col-span-10">
              <h3 class="font-display text-heading leading-snug transition-colors group-hover:text-brand">
                {{ project.title }}
              </h3>
              <p class="mt-1.5 max-w-[62ch] text-small text-muted-foreground">
                {{ project.description }}
              </p>
            </div>
          </NuxtLink>
        </li>
      </ul>
    </section>
  </PageContainer>
</template>
