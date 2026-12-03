<script setup lang="ts">
/**
 * 作品条目：规格表里的一行。
 * 编号 / 名称 + 一句说明 / 技术栈 / 年份 / 箭头；悬停整行反色。
 * 无卡片、无封面缩略图——封面留给分区里的 FIG 大图。
 */
export interface ProjectEntryData {
  path: string
  title: string
  description: string
  cover?: string
  tags?: string[]
  date?: string | Date
}

const props = defineProps<{
  project: ProjectEntryData
  /** 从 1 开始的行号，显示为 01 / 02 */
  index?: number
}>()

/**
 * 内容里的标题统一是「名字 — 一句说明」。名字走标题字号，
 * 说明退成一行小字，避免行式索引里出现一堵长标题。
 */
const split = computed(() => {
  const [name, ...rest] = props.project.title.split(' — ')
  return { name, subtitle: rest.join(' — ') }
})

const subline = computed(() => split.value.subtitle || props.project.description)

const year = computed(() => {
  if (!props.project.date)
    return '—'
  const d = new Date(props.project.date)
  return Number.isNaN(d.getTime()) ? '—' : String(d.getUTCFullYear())
})

const tags = computed(() => (props.project.tags ?? []).slice(0, 3).join(' / '))
</script>

<template>
  <NuxtLink
    :to="project.path"
    class="group grid grid-cols-[26px_minmax(0,1fr)_16px] items-baseline gap-x-4 gap-y-1 border-b border-border py-5 transition-colors duration-150 hover:bg-foreground hover:text-background sm:grid-cols-[40px_minmax(0,1fr)_230px_60px_16px] sm:items-center sm:gap-x-6"
  >
    <span
      v-if="index"
      class="font-mono text-[10px] tracking-[0.06em] text-faint transition-colors group-hover:text-background/60"
      aria-hidden="true"
    >{{ String(index).padStart(2, '0') }}</span>
    <span v-else aria-hidden="true" />

    <span class="min-w-0">
      <span class="block text-[21px] leading-[1.15] font-medium tracking-[-0.025em] sm:text-[24px]">
        {{ split.name }}
      </span>
      <span class="mt-1 block truncate text-small text-muted-foreground transition-colors group-hover:text-background/70">
        {{ subline }}
      </span>
    </span>

    <span class="hidden text-right font-mono text-[10px] leading-relaxed tracking-[0.06em] text-faint uppercase transition-colors group-hover:text-background/60 sm:block">
      {{ tags }}
    </span>

    <span class="hidden text-right font-mono text-[10px] text-muted-foreground tabular-nums transition-colors group-hover:text-background/70 sm:block">
      {{ year }}
    </span>

    <Icon
      name="carbon:arrow-up-right"
      class="size-4 justify-self-end text-muted-foreground transition-colors group-hover:text-background"
      aria-hidden="true"
    />
  </NuxtLink>
</template>
