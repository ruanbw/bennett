<script setup lang="ts">
/**
 * 分区标题：11px 大写分区名 + 右侧可选操作 + 一条细线。
 * 不编号——位置和字号已经说明顺序，01 / 02 / 03 只是装饰。
 */
defineProps<{
  /** 分区名，大写显示 */
  title: string
  /** 标题的 aria-label，不传则用 title */
  label?: string
  /** 落到 h2 上的 id，供外层 section 的 aria-labelledby 引用 */
  id?: string
}>()
</script>

<template>
  <div class="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-3 border-b border-border pb-4">
    <h2
      :id="id"
      class="text-label font-medium uppercase text-foreground"
      :aria-label="label"
    >
      {{ title }}
    </h2>
    <slot />
  </div>
</template>
