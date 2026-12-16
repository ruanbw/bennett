<script setup lang="ts">
import { formatDate } from '~/lib/utils'

definePageMeta({
  title: 'pages.title.blog',
})

const { t } = useI18n()
const siteUrl = useSiteUrl()
const canonicalUrl = `${siteUrl}/blogs`

useSeoMeta({
  title: () => t('seo.blogs.title'),
  description: () => t('seo.blogs.description'),
  ogType: 'website',
  ogTitle: () => t('seo.blogs.title'),
  ogDescription: () => t('seo.blogs.description'),
  ogUrl: canonicalUrl,
  twitterTitle: () => t('seo.blogs.title'),
  twitterDescription: () => t('seo.blogs.description'),
})

useHead({
  link: [
    { rel: 'canonical', href: canonicalUrl },
  ],
})

const { data: posts } = await useAsyncData('blog-list', () => queryCollection('blog').select('title', 'path', 'date', 'description').order('date', 'DESC').all())

type BlogListItem = NonNullable<typeof posts.value>[number]

const postsByYear = computed(() => {
  const list = posts.value ?? []
  const map = new Map<number, BlogListItem[]>()
  for (const post of list) {
    const date = new Date(post.date as string | Date)
    // 分组用 UTC 年，避免时区把跨年文章分到不同年份
    const y = date.getUTCFullYear()
    const arr = map.get(y)
    if (arr)
      arr.push(post)
    else
      map.set(y, [post])
  }
  return [
    ...map.entries(),
  ].sort((a, b) => b[0] - a[0])
})

const latest = computed(() => {
  const first = posts.value?.[0]
  return first
    ? formatDate(first.date as string | Date)
    : ''
})
</script>

<template>
  <PageContainer>
    <header class="grid grid-cols-6 gap-x-6 gap-y-10 border-b border-foreground pt-12 pb-12 sm:pt-16 lg:grid-cols-12">
      <div class="col-span-6 flex flex-wrap gap-x-10 gap-y-5 lg:col-span-2 lg:flex-col lg:justify-between lg:gap-10">
        <div>
          <p class="font-mono text-[10px] tracking-[0.1em] text-faint uppercase">
            Writing
          </p>
          <p class="mt-1.5 text-[13px] font-medium tabular-nums">
            {{ String(posts?.length ?? 0).padStart(2, '0') }} essays
          </p>
          <p v-if="latest" class="mt-1 font-mono text-[9px] tracking-[0.08em] text-faint">
            Last {{ latest }}
          </p>
        </div>
        <p class="hidden font-mono text-[9px] leading-[1.8] tracking-[0.08em] text-faint uppercase lg:block">
          Engineering notes<br>SSR / Performance
        </p>
      </div>

      <div class="col-span-6 lg:col-span-8">
        <p class="mb-6 flex items-center gap-2.5 font-mono text-[10px] tracking-[0.12em] text-muted-foreground uppercase">
          <span class="h-0.5 w-5 bg-brand-bright" aria-hidden="true" />
          01 — Writing
        </p>
        <h1 class="text-display text-balance">
          写作
        </h1>
        <p class="mt-7 max-w-[50ch] text-body leading-relaxed text-muted-foreground">
          前端工程化、Vue/Nuxt SSR、性能优化与开发者体验的实践记录。尽量写清结论怎么来的，而不只是结论。
        </p>
      </div>

      <div class="col-span-6 lg:col-span-2 lg:self-end">
        <dl class="border-t border-foreground">
          <div class="grid grid-cols-[64px_1fr] gap-3 border-b border-border py-2.5">
            <dt class="font-mono text-[10px] tracking-[0.1em] text-faint uppercase">
              Count
            </dt>
            <dd class="text-[13px] font-medium tabular-nums">
              {{ posts?.length ?? 0 }}
            </dd>
          </div>
          <div v-if="latest" class="grid grid-cols-[64px_1fr] gap-3 border-b border-border py-2.5">
            <dt class="font-mono text-[10px] tracking-[0.1em] text-faint uppercase">
              Latest
            </dt>
            <dd class="text-[13px] font-medium tabular-nums">
              {{ latest }}
            </dd>
          </div>
        </dl>
      </div>
    </header>

    <p v-if="!posts?.length" class="py-16 text-small text-muted-foreground">
      {{ $t('pages.blog.empty') }}
    </p>

    <template v-else>
      <section
        v-for="([year, items], i) in postsByYear"
        :key="year"
        class="pt-12 pb-14"
      >
        <SectionHeading
          :index="String(i + 2).padStart(2, '0')"
          :title="String(year)"
          :label="`${year} 年`"
          :en="`${items.length} posts`"
        />

        <div class="mt-0">
          <PostRow
            v-for="post in items"
            :key="post.path"
            :post="post"
            date-format="month-day"
          />
        </div>
      </section>
    </template>
  </PageContainer>
</template>
