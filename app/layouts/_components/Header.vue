<script setup lang="ts">
/**
 * 页眉：一条 54px 的规格线。
 * 左侧品牌（色块 + 字标 + 期号），中间导航，右侧状态、主题与语言。
 * 导航用文字，不用图标；吸顶但不做毛玻璃，保持纸面的平。
 */
const { t } = useI18n()
const route = useRoute()

/** 当前页标记：精确命中为 page，子页（如文章详情）为 true，其余不渲染 */
function ariaCurrent(href: string) {
  if (route.path === href)
    return 'page'
  if (route.path.startsWith(`${href}/`))
    return true
  return undefined
}

const navs = computed(() => [
  { name: t('nav.projects'), href: '/projects' },
  { name: t('nav.blogs'), href: '/blogs' },
])
</script>

<template>
  <header class="sticky top-0 z-40 border-b border-border bg-background">
    <PageContainer class="flex h-[54px] items-center justify-between gap-5">
      <NuxtLink to="/" class="flex shrink-0 items-baseline gap-2.5" :aria-label="t('nav.home')" :aria-current="ariaCurrent('/')">
        <span class="size-[9px] shrink-0 translate-y-[-1px] bg-brand-bright" aria-hidden="true" />
        <span class="text-[14px] leading-none font-semibold tracking-[0.01em]">Bennett</span>
        <span class="hidden font-mono text-[9px] tracking-[0.12em] text-faint uppercase sm:inline">Portfolio / 2026</span>
      </NuxtLink>

      <nav class="flex items-center gap-0.5 sm:gap-1" :aria-label="t('nav.main')">
        <NuxtLink
          v-for="nav in navs"
          :key="nav.href"
          :to="nav.href"
          class="relative px-2 py-1.5 font-mono text-[10px] tracking-[0.08em] text-muted-foreground transition-colors hover:text-foreground sm:px-2.5"
          active-class="text-foreground after:absolute after:inset-x-2 after:-bottom-[16px] after:h-[2px] after:bg-brand sm:after:inset-x-2.5"
          :aria-current="ariaCurrent(nav.href)"
        >
          {{ nav.name }}
        </NuxtLink>
        <a
          href="https://github.com/ruanbw"
          target="_blank"
          rel="noopener noreferrer"
          class="hidden px-2.5 py-1.5 font-mono text-[10px] tracking-[0.08em] text-muted-foreground transition-colors hover:text-foreground sm:inline-flex"
        >GitHub</a>
      </nav>

      <div class="flex shrink-0 items-center gap-3">
        <span class="hidden items-center gap-1.5 font-mono text-[9px] tracking-[0.08em] text-muted-foreground uppercase lg:flex">
          <span class="size-1.5 rounded-full bg-brand-bright" aria-hidden="true" />
          {{ t('footer.location') }} · UTC+8
        </span>
        <span class="hidden h-4 w-px bg-border lg:block" aria-hidden="true" />
        <ThemeToggle />
        <LanguageSwitcher />
      </div>
    </PageContainer>
  </header>
</template>
