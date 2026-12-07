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

/** 列表页只要名字、一句话与元数据，不取封面正文 */
const { data: projects } = await useAsyncData('projects-list', () =>
  queryCollection('projects')
    .select('title', 'description', 'tags', 'path', 'date')
    .order('date', 'DESC')
    .all())

type ProjectItem = NonNullable<typeof projects.value>[number]

/** 标题统一是「名字 — 一句定位」，拆成两行：名字走标题字号，定位退成小字 */
function splitTitle(title: string) {
  const [name, ...rest] = title.split(' — ')
  return { name, subtitle: rest.join(' — ') }
}

function yearOf(item: ProjectItem) {
  if (!item.date)
    return '—'
  const d = new Date(item.date as string | Date)
  return Number.isNaN(d.getTime()) ? '—' : String(d.getUTCFullYear())
}

const span = computed(() => {
  const years = (projects.value ?? [])
    .map(p => new Date(p.date as string | Date).getUTCFullYear())
    .filter(y => Number.isFinite(y))
  if (!years.length)
    return ''
  const min = Math.min(...years)
  const max = Math.max(...years)
  return min === max ? String(max) : `${min}—${max}`
})
</script>

<template>
  <PageContainer>
    <!-- 头部压成一行：标题 + 可核对的计数，剩下的高度全留给索引 -->
    <header class="border-b border-foreground pt-8 pb-5 sm:pt-10">
      <div class="flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
        <div>
          <p class="font-mono text-[10px] tracking-[0.12em] text-faint uppercase">
            01 — Index
          </p>
          <h1 class="mt-2 text-[clamp(2rem,4.5vw,3.25rem)] leading-[1.02] font-medium tracking-[-0.045em]">
            作品
          </h1>
          <p class="mt-3 max-w-[48ch] text-small leading-relaxed text-muted-foreground">
            {{ $t('pages.projects.subtitle') }}
          </p>
        </div>

        <dl class="flex items-baseline gap-7 pb-1">
          <div class="flex items-baseline gap-2.5">
            <dt class="font-mono text-[10px] tracking-[0.1em] text-faint uppercase">
              Count
            </dt>
            <dd class="text-[20px] leading-none font-medium tracking-[-0.03em] tabular-nums">
              {{ String(projects?.length ?? 0).padStart(2, '0') }}
            </dd>
          </div>
          <div v-if="span" class="flex items-baseline gap-2.5">
            <dt class="font-mono text-[10px] tracking-[0.1em] text-faint uppercase">
              Span
            </dt>
            <dd class="font-mono text-[11px] tracking-[0.06em] tabular-nums">
              {{ span }}
            </dd>
          </div>
        </dl>
      </div>
    </header>

    <p v-if="!projects?.length" class="py-16 text-small text-muted-foreground">
      {{ $t('pages.projects.empty') }}
    </p>

    <!-- 双栏规格索引：一屏看完项目总数与每个项目的一句话介绍 -->
    <ul v-else class="grid border-b border-foreground lg:grid-cols-2">
      <li
        v-for="(project, i) in projects"
        :key="project.path"
        class="group h-full border-b border-border transition-colors duration-150 last:border-b-0 hover:bg-foreground hover:text-background lg:odd:border-r"
      >
        <NuxtLink
          :to="project.path"
          class="grid h-full grid-cols-[22px_minmax(0,1fr)] items-start gap-x-3 gap-y-1.5 py-4 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset focus-visible:outline-none lg:odd:pr-9 lg:even:pl-9"
        >
          <span
            class="font-mono text-[10px] leading-[1.9] tracking-[0.06em] text-faint tabular-nums transition-colors group-hover:text-background/60"
            aria-hidden="true"
          >{{ String(i + 1).padStart(2, '0') }}</span>

          <span class="flex min-w-0 items-start gap-3">
            <span class="min-w-0 flex-1">
              <span class="block text-[19px] leading-[1.2] font-medium tracking-[-0.025em]">
                {{ splitTitle(project.title).name }}
              </span>
              <span
                v-if="splitTitle(project.title).subtitle"
                class="mt-1 block truncate text-[12px] leading-snug text-muted-foreground transition-colors group-hover:text-background/70"
              >
                {{ splitTitle(project.title).subtitle }}
              </span>
            </span>
            <Icon
              name="carbon:arrow-up-right"
              class="mt-1 size-3.5 shrink-0 text-faint transition-all duration-150 group-hover:text-background motion-safe:group-hover:-translate-y-0.5 motion-safe:group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </span>

          <p class="col-start-2 line-clamp-2 text-[13px] leading-[1.5] text-muted-foreground transition-colors group-hover:text-background/75">
            {{ project.description }}
          </p>

          <span class="col-start-2 flex items-baseline justify-between gap-4 pt-0.5">
            <span class="truncate font-mono text-[9px] tracking-[0.08em] text-faint uppercase transition-colors group-hover:text-background/60">
              {{ (project.tags ?? []).slice(0, 3).join(' / ') }}
            </span>
            <span class="shrink-0 font-mono text-[10px] tabular-nums text-muted-foreground transition-colors group-hover:text-background/70">
              {{ yearOf(project) }}
            </span>
          </span>
        </NuxtLink>
      </li>
    </ul>
  </PageContainer>
</template>
