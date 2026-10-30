<script setup lang="ts">
definePageMeta({
  title: 'pages.title.projects',
})

useSeoMeta({
  title: '项目 | Bennett',
  description: 'Bennett 的开源项目列表，汇总基于 Vue/Nuxt 的实战项目、前端工程化工具与 NPM 包，展示 SSR、性能优化与开发者体验方面的实践成果。',
  ogType: 'website',
  ogTitle: '项目 | Bennett',
  ogDescription: 'Bennett 的开源项目列表，汇总基于 Vue/Nuxt 的实战项目、前端工程化工具与 NPM 包，展示 SSR、性能优化与开发者体验方面的实践成果。',
  twitterTitle: '项目 | Bennett',
  twitterDescription: '项目 | Bennett',
})

useHead({
  link: [
    { rel: 'canonical', href: 'https://bennett-website.vercel.app/projects' },
  ],
})

const { data: projects } = await useAsyncData('projects-list', () =>
  queryCollection('projects').select('title', 'description', 'url', 'cover', 'tags', 'path', 'date').order('date', 'DESC').all())

type ProjectItem = NonNullable<typeof projects.value>[number]

/** 第一个项目做「开篇」：图文分栏，其余进网格 */
const featured = computed<ProjectItem | undefined>(() => projects.value?.[0])
const rest = computed<ProjectItem[]>(() => projects.value?.slice(1) ?? [])
/** 网格里单数收尾时，最后一个横跨两栏，避免右半边留空 */
const wideIndex = computed(() => (rest.value.length % 2 === 1 ? rest.value.length - 1 : -1))

/** 标题统一是「名字 — 一句说明」，开篇拆成两行 */
const featuredName = computed(() => (featured.value?.title ?? '').split(' — ')[0])
const featuredSubtitle = computed(() => (featured.value?.title ?? '').split(' — ').slice(1).join(' — '))

const span = computed(() => {
  const dates = (projects.value ?? []).map(p => new Date(p.date as string | Date).getUTCFullYear()).filter(y => Number.isFinite(y))
  if (!dates.length)
    return ''
  const min = Math.min(...dates)
  const max = Math.max(...dates)
  return min === max ? String(max) : `${min} — ${max}`
})
</script>

<template>
  <PageContainer>
    <header class="pt-14 sm:pt-22">
      <h1 class="font-display text-display text-balance">
        作品
      </h1>
      <div class="mt-7 grid gap-10 lg:grid-cols-12 lg:items-end lg:gap-16">
        <p class="max-w-[50ch] text-body text-muted-foreground lg:col-span-8">
          {{ $t('pages.projects.subtitle') }}
        </p>
        <dl class="grid gap-5 border-t border-border pt-5 lg:col-span-4 lg:content-end lg:justify-items-end lg:border-t-0 lg:pt-0 lg:text-right">
          <div>
            <dt class="text-label uppercase text-muted-foreground">
              项目数
            </dt>
            <dd class="mt-1 text-[0.9375rem] tabular-nums">
              {{ projects?.length || 0 }}
            </dd>
          </div>
          <div v-if="span">
            <dt class="text-label uppercase text-muted-foreground">
              时间跨度
            </dt>
            <dd class="mt-1 text-[0.9375rem] tabular-nums">
              {{ span }}
            </dd>
          </div>
        </dl>
      </div>
    </header>

    <p v-if="!projects?.length" class="py-16 text-small text-muted-foreground">
      {{ $t('pages.projects.empty') }}
    </p>

    <template v-else>
      <!-- 开篇：一个项目用图文分栏，和下面的网格不同构 -->
      <section v-if="featured" class="pt-12 pb-12 sm:pt-14">
        <div class="grid gap-7 lg:grid-cols-12 lg:items-end lg:gap-12">
          <NuxtLink
            :to="featured.path"
            class="group block focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-background focus-visible:outline-none lg:col-span-7"
          >
            <div class="aspect-[16/9] overflow-hidden bg-muted">
              <NuxtImg
                :src="featured.cover"
                :alt="featured.title"
                width="1400"
                height="788"
                sizes="100vw lg:58vw"
                quality="80"
                format="webp"
                loading="eager"
                fetchpriority="high"
                decoding="async"
                class="h-full w-full object-cover object-top transition-transform duration-500 ease-out group-hover:scale-[1.02] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
              />
            </div>
          </NuxtLink>

          <div class="grid content-end gap-4 lg:col-span-5">
            <h2 class="font-display text-title">
              <NuxtLink :to="featured.path" class="transition-colors hover:text-brand">
                {{ featuredName }}
              </NuxtLink>
            </h2>
            <p v-if="featuredSubtitle" class="-mt-1 text-small text-muted-foreground">
              {{ featuredSubtitle }}
            </p>
            <p class="text-small text-muted-foreground">
              {{ featured.description }}
            </p>
            <p v-if="featured.tags?.length" class="text-label uppercase text-faint">
              {{ featured.tags.slice(0, 4).join(' / ') }}
            </p>
            <NuxtLink
              :to="featured.path"
              class="group mt-1 inline-flex items-center gap-1.5 text-small font-medium text-foreground"
            >
              <span class="border-b border-rule-strong pb-0.5 transition-colors group-hover:border-foreground">看项目的边界设计</span>
              <Icon
                name="carbon:arrow-right"
                class="size-4 transition-transform duration-300 ease-editorial group-hover:translate-x-1"
                aria-hidden="true"
              />
            </NuxtLink>
          </div>
        </div>
      </section>

      <section class="pb-16 sm:pb-20">
        <div class="grid gap-x-8 gap-y-12 sm:grid-cols-2">
          <ProjectEntry
            v-for="(project, i) in rest"
            :key="project.path"
            :project="project"
            :wide="i === wideIndex"
          />
        </div>
      </section>
    </template>
  </PageContainer>
</template>
