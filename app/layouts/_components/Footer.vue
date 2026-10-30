<script setup lang="ts">
import { nextTick, onMounted, watch } from 'vue'

const route = useRoute()

useHead({
  script: [
    {
      key: 'busuanzi',
      src: 'https://busuanzi.ibruce.info/busuanzi/2.3/busuanzi.pure.mini.js',
      async: true,
    },
  ],
})

function refreshBusuanzi() {
  if (import.meta.server)
    return

  const win = window as any
  if (win.bszCaller && win.bszTag) {
    win.bszCaller.fetch('//busuanzi.ibruce.info/busuanzi?jsonpCallback=BusuanziCallback', (data: any) => {
      win.bszTag.texts(data)
      win.bszTag.shows()
    })
  }
}

onMounted(() => {
  refreshBusuanzi()
})

watch(
  () => route.fullPath,
  () => {
    nextTick(() => {
      refreshBusuanzi()
    })
  },
)
</script>

<template>
  <footer class="mt-12 border-t border-border pt-14 pb-10">
    <PageContainer>
      <!-- 页脚是一次收尾，不是站点地图：名字回到整幅宽度 -->
      <p class="font-display text-[clamp(2.5rem,9vw,5rem)] leading-[0.95] tracking-[-0.03em]">
        Bennett
      </p>

      <div class="mt-10 grid gap-6 border-t border-border pt-6 sm:grid-cols-[1fr_auto] sm:items-start">
        <nav class="flex flex-wrap gap-x-5 gap-y-2 text-small" aria-label="页脚导航">
          <NuxtLink to="/projects" class="text-muted-foreground transition-colors hover:text-foreground">
            作品
          </NuxtLink>
          <NuxtLink to="/blogs" class="text-muted-foreground transition-colors hover:text-foreground">
            写作
          </NuxtLink>
          <a
            href="https://github.com/ruanbw"
            target="_blank"
            rel="noopener noreferrer"
            class="text-muted-foreground transition-colors hover:text-foreground"
          >GitHub</a>
          <a
            href="https://www.npmjs.com/~ruanbw"
            target="_blank"
            rel="noopener noreferrer"
            class="text-muted-foreground transition-colors hover:text-foreground"
          >npm</a>
          <NuxtLink to="/demos/components" class="text-muted-foreground transition-colors hover:text-foreground">
            组件演示
          </NuxtLink>
        </nav>
        <p class="max-w-[26ch] text-small text-muted-foreground">
          前端工程化、SSR 与性能优化。写代码，也写清楚为什么这么写。
        </p>
      </div>

      <div class="mt-7 flex flex-wrap gap-x-4 gap-y-1 text-[0.75rem] text-muted-foreground">
        <ClientOnly>
          <span id="busuanzi_container_site_pv" style="display: none;">
            总访问量
            <span id="busuanzi_value_site_pv" class="tabular-nums text-foreground">--</span>
            次
          </span>
          <span id="busuanzi_container_site_uv" style="display: none;">
            总访客数
            <span id="busuanzi_value_site_uv" class="tabular-nums text-foreground">--</span>
            人
          </span>
        </ClientOnly>
        <span>© 2026 Bennett</span>
      </div>
    </PageContainer>
  </footer>
</template>
