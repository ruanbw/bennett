<script setup lang="ts">
import { MoonStar, Sun } from '@lucide/vue'

const dark = isDark
const isMounted = ref(false)

onMounted(() => {
  isMounted.value = true
})
</script>

<template>
  <button
    type="button"
    class="grid size-7 shrink-0 place-items-center border border-border text-muted-foreground transition-colors hover:border-foreground hover:bg-foreground hover:text-background"
    :aria-label="isMounted ? (dark ? '切换到浅色模式' : '切换到深色模式') : '切换主题'"
    @click="toggleDark($event)"
  >
    <!-- 图标显示的是「点了会变成什么」：浅色显示月亮，深色显示太阳 -->
    <Sun v-if="isMounted && dark" class="size-[13px]" />
    <MoonStar v-else class="size-[13px]" />
  </button>
</template>
