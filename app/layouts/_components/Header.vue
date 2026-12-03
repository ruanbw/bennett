<script setup lang="ts">
/**
 * 页眉：刊物刊头。左侧头像 + 名字 + 一句定位，右侧文字导航与主题切换。
 * 不用图标按钮承担导航——图标没有可读的名字，也撑不起「刊物」这个形态。
 */
const navs = [
  { name: '作品', href: '/projects' },
  { name: '写作', href: '/blogs' },
]
</script>

<template>
  <header class="border-b border-border">
    <PageContainer class="flex min-h-18 items-center justify-between gap-6">
      <NuxtLink to="/" class="flex shrink-0 items-center gap-3" aria-label="首页">
        <NuxtImg
          src="/avatar.jpg"
          alt="Bennett"
          width="34"
          height="34"
          sizes="34px"
          densities="1x 2x"
          quality="80"
          format="webp"
          preload
          fetchpriority="high"
          decoding="async"
          class="size-[34px] rounded-full object-cover ring-1 ring-border"
        />
        <span class="font-display text-lg leading-none">Bennett</span>
      </NuxtLink>

      <nav class="flex items-center gap-1" aria-label="主导航">
        <NuxtLink
          v-for="nav in navs"
          :key="nav.href"
          :to="nav.href"
          class="relative rounded-md px-2.5 py-1.5 text-small whitespace-nowrap text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          active-class="font-medium text-foreground after:absolute after:inset-x-2.5 after:bottom-0.5 after:h-px after:bg-brand after:content-['']"
        >
          {{ nav.name }}
        </NuxtLink>
        <a
          href="https://github.com/ruanbw"
          target="_blank"
          rel="noopener noreferrer"
          class="hidden rounded-md px-2.5 py-1.5 text-small whitespace-nowrap text-muted-foreground transition-colors hover:bg-muted hover:text-foreground sm:inline-flex"
        >GitHub</a>
        <ThemeToggle />
      </nav>
    </PageContainer>
  </header>
</template>
