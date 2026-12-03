<script setup lang="ts">
/**
 * 语言切换：站点只有两种语言，用一枚等宽按钮直接切换，不拉开下拉面板。
 * 这样页眉在 390px 也能放下，且和右侧的主题按钮同高。
 */
const { locale, setLocale } = useI18n()
const switchLocalePath = useSwitchLocalePath()

const next = computed(() => (locale.value === 'zh' ? 'en' : 'zh'))

async function toggle() {
  await setLocale(next.value as 'zh' | 'en')
  await navigateTo(switchLocalePath(next.value))
}
</script>

<template>
  <button
    type="button"
    class="grid h-7 min-w-9 place-items-center border border-border px-1.5 font-mono text-[10px] tracking-[0.08em] text-muted-foreground uppercase transition-colors hover:border-foreground hover:bg-foreground hover:text-background"
    :aria-label="next === 'en' ? 'Switch to English' : '切换到中文'"
    @click="toggle"
  >
    {{ String(locale).toUpperCase() }}
  </button>
</template>
