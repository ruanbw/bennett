<script setup lang="ts">
/**
 * 分区标题：编号 + 中文名 + 英文小注 + 右侧操作，下方一条细线。
 * 编号是版面的索引，不是装饰；英文只做注脚，字号比中文小两档。
 */
defineProps<{
  /** 分区名 */
  title: string
  /** 两位编号，如 01 */
  index?: string
  /** 英文注脚，如 Selected Work */
  en?: string
  /** 标题的 aria-label，不传则用 title */
  label?: string
  /** 落到 h2 上的 id，供外层 section 的 aria-labelledby 引用 */
  id?: string
}>()
</script>

<template>
  <div class="flex flex-wrap items-baseline gap-x-5 gap-y-2 border-b border-foreground pb-3">
    <span v-if="index" class="font-mono text-[10px] tracking-[0.08em] text-brand" aria-hidden="true">
      {{ index }}
    </span>
    <h2
      :id="id"
      class="text-[20px] leading-none font-medium tracking-[-0.02em] text-foreground"
      :aria-label="label"
    >
      {{ title }}
    </h2>
    <span v-if="en" class="font-mono text-[10px] tracking-[0.14em] text-faint uppercase">
      {{ en }}
    </span>
    <div class="ml-auto flex flex-wrap items-baseline gap-x-4 gap-y-1">
      <slot />
    </div>
  </div>
</template>
