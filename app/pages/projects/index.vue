<script setup lang="ts">
definePageMeta({
  title: 'pages.title.projects',
})

const { t } = useI18n()
const siteUrl = useSiteUrl()
const canonicalUrl = `${siteUrl}/projects`

useSeoMeta({
  title: () => t('seo.projects.title'),
  description: () => t('seo.projects.description'),
  ogType: 'website',
  ogTitle: () => t('seo.projects.title'),
  ogDescription: () => t('seo.projects.description'),
  ogUrl: canonicalUrl,
  twitterTitle: () => t('seo.projects.title'),
  twitterDescription: () => t('seo.projects.description'),
})

useHead({
  link: [
    { rel: 'canonical', href: canonicalUrl },
  ],
})

/** 列表页只要名字、一句话、封面与元数据，不取正文 */
const { data: projects } = await useAsyncData('projects-list', () =>
  queryCollection('projects')
    .select('title', 'description', 'cover', 'tags', 'path', 'date')
    .order('date', 'DESC')
    .all())

type ProjectItem = NonNullable<typeof projects.value>[number]

/** 标题统一是「名字 — 一句定位」，拆成两行：名字走标题字号，定位退成小字 */
function splitTitle(title: string) {
  const [name, ...rest] = title.split(' — ')
  return {
    name,
    subtitle: rest.join(' — '),
  }
}

function yearOf(item: ProjectItem) {
  if (!item.date)
    return '—'
  const d = new Date(item.date as string | Date)
  return Number.isNaN(d.getTime())
    ? '—'
    : String(d.getUTCFullYear())
}

const span = computed(() => {
  const years = (projects.value ?? [])
    .map(p => new Date(p.date as string | Date).getUTCFullYear())
    .filter(y => Number.isFinite(y))
  if (!years.length)
    return ''
  const min = Math.min(...years)
  const max = Math.max(...years)
  return min === max
    ? String(max)
    : `${min}—${max}`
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

    <!-- 单栏行式索引：封面缩略图在前，一屏看完项目总数与每个项目的一句话介绍 -->
    <ul v-else class="border-b border-foreground">
      <li
        v-for="(project, i) in projects"
        :key="project.path"
        class="group border-b border-border transition-colors duration-150 last:border-b-0 hover:bg-foreground hover:text-background"
      >
        <NuxtLink
          :to="project.path"
          class="grid grid-cols-[20px_88px_minmax(0,1fr)_14px] items-start gap-x-3 gap-y-2 py-4 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset focus-visible:outline-none sm:grid-cols-[40px_152px_minmax(0,1fr)_56px_16px] sm:items-center sm:gap-x-6 sm:py-5 lg:grid-cols-[40px_192px_minmax(0,1fr)_56px_16px]"
        >
          <span
            class="font-mono text-[10px] leading-[1.9] tracking-[0.06em] text-faint tabular-nums transition-colors group-hover:text-background/60"
            aria-hidden="true"
          >{{ String(i + 1).padStart(2, '0') }}</span>

          <span class="block aspect-[16/9] overflow-hidden border border-border bg-muted transition-colors group-hover:border-background/30">
            <NuxtImg
              :src="project.cover"
              :alt="`${splitTitle(project.title).name} 界面`"
              width="480"
              height="270"
              sizes="88px sm:152px lg:192px"
              quality="75"
              format="webp"
              fit="cover"
              :modifiers="{ position: 'top' }"
              loading="lazy"
              decoding="async"
              class="h-full w-full object-cover object-top transition-transform duration-500 motion-safe:group-hover:scale-[1.02] motion-reduce:transition-none"
            />
          </span>

          <span class="min-w-0">
            <span class="block text-[17px] leading-[1.2] font-medium tracking-[-0.025em] sm:text-[21px]">
              {{ splitTitle(project.title).name }}
            </span>
            <span
              v-if="splitTitle(project.title).subtitle"
              class="mt-1 block truncate text-[12px] leading-snug text-muted-foreground transition-colors group-hover:text-background/70"
            >
              {{ splitTitle(project.title).subtitle }}
            </span>
            <p class="mt-1.5 line-clamp-2 max-w-[72ch] text-[13px] leading-[1.5] text-muted-foreground transition-colors group-hover:text-background/75 sm:mt-2">
              {{ project.description }}
            </p>
            <span class="mt-2 flex flex-wrap items-baseline gap-x-3 gap-y-0.5 font-mono text-[9px] tracking-[0.08em] text-faint uppercase transition-colors group-hover:text-background/60">
              <span class="truncate">{{ (project.tags ?? []).slice(0, 3).join(' / ') }}</span>
              <span class="tabular-nums sm:hidden">{{ yearOf(project) }}</span>
            </span>
          </span>

          <span class="hidden text-right font-mono text-[10px] tabular-nums text-muted-foreground transition-colors group-hover:text-background/70 sm:block">
            {{ yearOf(project) }}
          </span>

          <Icon
            name="carbon:arrow-up-right"
            class="size-3.5 justify-self-end text-faint transition-all duration-150 group-hover:text-background sm:size-4 motion-safe:group-hover:-translate-y-0.5 motion-safe:group-hover:translate-x-0.5"
            aria-hidden="true"
          />
        </NuxtLink>
      </li>
    </ul>
  </PageContainer>
</template>
