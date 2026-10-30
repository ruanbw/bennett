<script setup lang="ts">
import { formatDate } from '~/lib/utils'

definePageMeta({
  title: 'pages.title.blog',
})

useSeoMeta({
  title: '博客 | Bennett',
  description: 'Bennett 的博客列表，分享前端工程化、Vue/Nuxt 实战、SSR 与性能优化心得，记录开源项目与开发体验的思考。',
  ogType: 'website',
  ogTitle: '博客 | Bennett',
  ogDescription: 'Bennett 的博客列表，分享前端工程化、Vue/Nuxt 实战、SSR 与性能优化心得，记录开源项目与开发体验的思考。',
  twitterTitle: '博客 | Bennett',
  twitterDescription: '博客 | Bennett',
})

useHead({
  link: [
    { rel: 'canonical', href: 'https://bennett-website.vercel.app/blogs' },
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
  return [...map.entries()].sort((a, b) => b[0] - a[0])
})

/** 年份已经在分区标题上，条目里只留月日 */
function monthDay(v: string | Date | number) {
  const d = new Date(v)
  if (Number.isNaN(d.getTime()))
    return ''
  return `${String(d.getUTCMonth() + 1).padStart(2, '0')}.${String(d.getUTCDate()).padStart(2, '0')}`
}

const latest = computed(() => {
  const first = posts.value?.[0]
  return first ? formatDate(first.date as string | Date) : ''
})
</script>

<template>
  <PageContainer>
    <header class="pt-14 sm:pt-22">
      <h1 class="font-display text-display text-balance">
        写作
      </h1>
      <div class="mt-7 grid gap-10 lg:grid-cols-12 lg:items-end lg:gap-16">
        <p class="max-w-[50ch] text-body text-muted-foreground lg:col-span-8">
          前端工程化、Vue/Nuxt SSR、性能优化与开发者体验的实践记录。尽量写清结论怎么来的，而不只是结论。
        </p>
        <dl class="grid gap-5 border-t border-border pt-5 lg:col-span-4 lg:content-end lg:justify-items-end lg:border-t-0 lg:pt-0 lg:text-right">
          <div>
            <dt class="text-label uppercase text-muted-foreground">
              篇数
            </dt>
            <dd class="mt-1 text-[0.9375rem] tabular-nums">
              {{ posts?.length || 0 }}
            </dd>
          </div>
          <div v-if="latest">
            <dt class="text-label uppercase text-muted-foreground">
              最近更新
            </dt>
            <dd class="mt-1 text-[0.9375rem] tabular-nums">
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
        class="pb-12"
        :class="i ? 'pt-4' : 'pt-12'"
      >
        <SectionHeading :title="String(year)" :label="`${year} 年`">
          <span class="text-[0.75rem] text-faint">{{ items.length }} 篇</span>
        </SectionHeading>

        <ul>
          <li
            v-for="post in items"
            :key="post.path"
            class="border-b border-border last:border-b-0"
          >
            <NuxtLink
              :to="post.path"
              class="group grid gap-1 py-6 sm:grid-cols-12 sm:items-baseline sm:gap-6 sm:py-7"
            >
              <time
                :datetime="new Date(post.date as string | Date).toISOString()"
                class="text-[0.75rem] tabular-nums text-faint sm:col-span-2"
              >
                {{ monthDay(post.date as string | Date) }}
              </time>
              <div class="sm:col-span-10">
                <h3 class="font-display text-heading leading-snug transition-colors group-hover:text-brand">
                  {{ post.title }}
                </h3>
                <p
                  v-if="post.description"
                  class="mt-1.5 max-w-[62ch] text-small text-muted-foreground"
                >
                  {{ post.description }}
                </p>
              </div>
            </NuxtLink>
          </li>
        </ul>
      </section>
    </template>
  </PageContainer>
</template>
