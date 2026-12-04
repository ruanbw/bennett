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
    { rel: 'canonical', href: `${useSiteUrl()}/projects` },
  ],
})

const { data: projects } = await useAsyncData('projects-list', () =>
  queryCollection('projects').select('title', 'description', 'url', 'cover', 'tags', 'path', 'date').order('date', 'DESC').all())

type ProjectItem = NonNullable<typeof projects.value>[number]

/** 第一个项目做「开篇」：图文分栏，其余进行式索引 */
const featured = computed<ProjectItem | undefined>(() => projects.value?.[0])
const rest = computed<ProjectItem[]>(() => projects.value?.slice(1) ?? [])

/** 标题统一是「名字 — 一句说明」，开篇拆成两行 */
const featuredName = computed(() => (featured.value?.title ?? '').split(' — ')[0])
const featuredSubtitle = computed(() => (featured.value?.title ?? '').split(' — ').slice(1).join(' — '))
const featuredYear = computed(() => {
  if (!featured.value?.date)
    return '—'
  const y = new Date(featured.value.date).getUTCFullYear()
  return Number.isNaN(y) ? '—' : String(y)
})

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
    <header class="grid grid-cols-6 gap-x-6 gap-y-10 border-b border-foreground pt-12 pb-12 sm:pt-16 lg:grid-cols-12">
      <div class="col-span-6 flex flex-wrap gap-x-10 gap-y-5 lg:col-span-2 lg:flex-col lg:justify-between lg:gap-10">
        <div>
          <p class="font-mono text-[10px] tracking-[0.1em] text-faint uppercase">
            Index
          </p>
          <p class="mt-1.5 text-[13px] font-medium tabular-nums">
            {{ String(projects?.length ?? 0).padStart(2, '0') }} projects
          </p>
          <p v-if="span" class="mt-1 font-mono text-[9px] tracking-[0.08em] text-faint">
            {{ span }}
          </p>
        </div>
        <p class="hidden font-mono text-[9px] leading-[1.8] tracking-[0.08em] text-faint uppercase lg:block">
          Selected work<br>2024 — 2026
        </p>
      </div>

      <div class="col-span-6 lg:col-span-8">
        <p class="mb-6 flex items-center gap-2.5 font-mono text-[10px] tracking-[0.12em] text-muted-foreground uppercase">
          <span class="h-0.5 w-5 bg-brand-bright" aria-hidden="true" />
          01 — Index
        </p>
        <h1 class="text-display text-balance">
          作品
        </h1>
        <p class="mt-7 max-w-[48ch] text-body leading-relaxed text-muted-foreground">
          {{ $t('pages.projects.subtitle') }} 从视频点播到 AI 对话、从 macOS 工具到全景漫游，大部分项目都从一条明确的边界开始。
        </p>
      </div>

      <div class="col-span-6 lg:col-span-2 lg:self-end">
        <dl class="border-t border-foreground">
          <div class="grid grid-cols-[64px_1fr] gap-3 border-b border-border py-2.5">
            <dt class="font-mono text-[10px] tracking-[0.1em] text-faint uppercase">
              Count
            </dt>
            <dd class="text-[13px] font-medium tabular-nums">
              {{ projects?.length ?? 0 }}
            </dd>
          </div>
          <div v-if="span" class="grid grid-cols-[64px_1fr] gap-3 border-b border-border py-2.5">
            <dt class="font-mono text-[10px] tracking-[0.1em] text-faint uppercase">
              Span
            </dt>
            <dd class="text-[13px] font-medium tabular-nums">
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
      <!-- 开篇：一个项目用图文分栏，和下面的行式索引不同构 -->
      <section v-if="featured" class="border-b border-foreground pt-12 pb-12">
        <div class="grid gap-7 lg:grid-cols-12 lg:items-end lg:gap-8">
          <NuxtLink
            :to="featured.path"
            class="group block border border-border bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-background focus-visible:outline-none lg:col-span-8"
          >
            <div class="aspect-[16/9] overflow-hidden">
              <NuxtImg
                :src="featured.cover"
                :alt="featured.title"
                width="1400"
                height="788"
                sizes="lg:58vw xl:58vw"
                densities="1x"
                quality="80"
                format="webp"
                loading="eager"
                fetchpriority="high"
                decoding="async"
                class="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.02] motion-reduce:transition-none"
              />
            </div>
          </NuxtLink>

          <div class="grid content-end gap-4 lg:col-span-4">
            <p class="flex items-center gap-2 font-mono text-[10px] tracking-[0.1em] text-faint uppercase">
              <span class="size-1.5 bg-brand-bright" aria-hidden="true" />
              Featured / {{ featuredYear }}
            </p>
            <h2 class="text-[30px] leading-[1.05] font-medium tracking-[-0.03em]">
              <NuxtLink :to="featured.path" class="transition-colors hover:text-brand">
                {{ featuredName }}
              </NuxtLink>
            </h2>
            <p v-if="featuredSubtitle" class="-mt-2 text-small text-muted-foreground">
              {{ featuredSubtitle }}
            </p>
            <p class="max-w-[42ch] text-small leading-relaxed text-muted-foreground">
              {{ featured.description }}
            </p>
            <p v-if="featured.tags?.length" class="font-mono text-[9px] tracking-[0.08em] text-faint uppercase">
              {{ featured.tags.slice(0, 4).join(' / ') }}
            </p>
            <NuxtLink
              :to="featured.path"
              class="group mt-1 inline-flex w-fit items-center gap-2 border-b border-foreground pb-1 font-mono text-[10px] tracking-[0.08em] uppercase"
            >
              看项目的边界设计
              <Icon
                name="carbon:arrow-right"
                class="size-3.5 transition-transform duration-300 group-hover:translate-x-1 motion-reduce:transition-none"
                aria-hidden="true"
              />
            </NuxtLink>
          </div>
        </div>
      </section>

      <section class="pt-12 pb-14">
        <SectionHeading index="02" title="全部作品" en="Index">
          <span class="font-mono text-[10px] tracking-[0.08em] text-faint tabular-nums">{{ projects?.length ?? 0 }} entries</span>
        </SectionHeading>

        <ul class="mt-0">
          <li v-for="(project, i) in rest" :key="project.path">
            <ProjectEntry :project="project" :index="i + 2" />
          </li>
        </ul>
      </section>
    </template>
  </PageContainer>
</template>
