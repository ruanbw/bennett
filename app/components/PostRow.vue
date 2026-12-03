<script setup lang="ts">
/**
 * 文章条目：日期 / 标题 / 一句说明 / 箭头。
 * 首页用完整日期，按年分组的列表页只留月日。
 */
import { formatDate } from '~/lib/utils'

export interface PostEntryData {
  path: string
  title: string
  description?: string
  date?: string | Date
}

const props = withDefaults(defineProps<{
  post: PostEntryData
  /** full: 2026.04.21；month-day: 04.21 */
  dateFormat?: 'full' | 'month-day'
}>(), {
  dateFormat: 'full',
})

function monthDay(v: string | Date | undefined) {
  if (!v)
    return ''
  const d = new Date(v)
  if (Number.isNaN(d.getTime()))
    return ''
  return `${String(d.getUTCMonth() + 1).padStart(2, '0')}.${String(d.getUTCDate()).padStart(2, '0')}`
}

const dateText = computed(() => props.dateFormat === 'month-day' ? monthDay(props.post.date) : formatDate(props.post.date))
const dateTime = computed(() => {
  if (!props.post.date)
    return undefined
  const d = new Date(props.post.date)
  return Number.isNaN(d.getTime()) ? undefined : d.toISOString()
})
</script>

<template>
  <NuxtLink
    :to="post.path"
    class="group grid grid-cols-[minmax(0,1fr)_16px] items-baseline gap-x-5 gap-y-1 border-b border-border py-5 transition-colors duration-150 hover:bg-muted/70 sm:grid-cols-[104px_minmax(0,1fr)_16px] sm:gap-x-6"
  >
    <time
      v-if="dateText"
      :datetime="dateTime"
      class="col-span-2 font-mono text-[10px] tracking-[0.06em] text-faint tabular-nums sm:col-span-1 sm:row-start-1"
    >
      {{ dateText }}
    </time>

    <span class="col-start-1 row-start-2 min-w-0 sm:col-start-2 sm:row-start-1">
      <span class="block text-[17px] leading-snug tracking-[-0.01em] transition-colors group-hover:text-brand">
        {{ post.title }}
      </span>
      <span v-if="post.description" class="mt-1 block max-w-[64ch] text-small text-muted-foreground">
        {{ post.description }}
      </span>
    </span>

    <Icon
      name="carbon:arrow-right"
      class="col-start-2 row-start-2 size-4 justify-self-end text-faint transition-colors group-hover:text-foreground sm:col-start-3 sm:row-start-1"
      aria-hidden="true"
    />
  </NuxtLink>
</template>
