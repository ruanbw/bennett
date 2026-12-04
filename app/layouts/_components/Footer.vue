<script setup lang="ts">
import { nextTick, onMounted, watch } from 'vue'

const route = useRoute()
const { t } = useI18n()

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
  if (typeof window.requestIdleCallback === 'function')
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
  <footer class="mt-16 border-t border-border pt-10 pb-6">
    <PageContainer>
      <!-- 版权页：一句定位、字体与构建信息、版权 -->
      <div class="grid gap-8 pb-5 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_auto]">
        <p class="max-w-[34ch] text-small leading-relaxed text-muted-foreground">
          {{ t('footer.tagline1') }}<br>{{ t('footer.tagline2') }}
        </p>
        <p class="font-mono text-[9px] leading-[1.9] tracking-[0.1em] text-faint uppercase">
          Type: Inter Tight / IBM Plex Mono<br>Built with Nuxt 4 · 2026.12
        </p>
        <p class="font-mono text-[9px] leading-[1.9] tracking-[0.1em] text-faint uppercase sm:text-right">
          © 2026 Bennett<br>{{ t('footer.rights') }}
        </p>
      </div>

      <!-- 报头：横向撑满并裁掉下缘，全站只出现一次 -->
      <div class="h-[clamp(54px,11.4vw,160px)] overflow-hidden" aria-hidden="true">
        <p class="text-masthead tracking-[-0.07em] whitespace-nowrap">
          BENNET<span class="text-brand-bright">T</span>
        </p>
      </div>

      <div class="mt-3 flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-t border-foreground pt-3">
        <div class="flex flex-wrap items-center gap-x-5 gap-y-2 font-mono text-[9px] tracking-[0.09em] text-muted-foreground uppercase">
          <span class="flex items-center gap-1.5">
            <span class="size-1 bg-brand-bright" aria-hidden="true" />
            {{ t('footer.location') }}
          </span>
          <span>UTC+8</span>
          <span class="hidden sm:inline">{{ t('footer.endOfSheet') }}</span>
        </div>
        <div class="flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-[9px] tracking-[0.06em] text-faint">
          <ClientOnly>
            <span id="busuanzi_container_site_pv" class="flex items-center gap-1" style="display: none;">
              PV
              <span id="busuanzi_value_site_pv" class="tabular-nums text-muted-foreground">--</span>
            </span>
            <span id="busuanzi_container_site_uv" class="flex items-center gap-1" style="display: none;">
              UV
              <span id="busuanzi_value_site_uv" class="tabular-nums text-muted-foreground">--</span>
            </span>
          </ClientOnly>
          <span>2026</span>
        </div>
      </div>
    </PageContainer>
  </footer>
</template>
