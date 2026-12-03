<script setup lang="ts">
import { nextTick, onMounted, watch } from 'vue'

const route = useRoute()

/**
 * 访问量统计（不蒜子）不在关键路径上：
 * 页面 load 后用 requestIdleCallback 注入，既不和首屏抢主线程，
 * 也不会在慢网下拖住 LCP。脚本自己会把 display:none 的容器显示出来。
 */
let loaded = false
function loadBusuanzi() {
  if (import.meta.server || loaded)
    return
  loaded = true
  useHead({
    script: [
      {
        key: 'busuanzi',
        src: 'https://busuanzi.ibruce.info/busuanzi/2.3/busuanzi.pure.mini.js',
        async: true,
      },
    ],
  })
}

function scheduleBusuanzi() {
  if (import.meta.server)
    return
  if ('requestIdleCallback' in window)
    window.requestIdleCallback(() => loadBusuanzi(), { timeout: 3000 })
  else
    window.setTimeout(loadBusuanzi, 1200)
}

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
  if (document.readyState === 'complete')
    scheduleBusuanzi()
  else
    window.addEventListener('load', scheduleBusuanzi, { once: true })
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
      <p class="font-display text-masthead">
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

      <div class="mt-7 flex flex-wrap gap-x-4 gap-y-1 text-caption text-muted-foreground">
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
