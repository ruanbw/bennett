<script setup lang="ts">
/** 目录项：与 @nuxt/content 生成的 toc 结构一致（这里自己声明，避免依赖未直接安装的类型包） */
interface TocLink {
  id: string
  text: string
  depth?: number
  children?: TocLink[]
}

/**
 * 文章目录：桌面端作为右侧 sticky 栏，移动端折叠为顶部的 <details>。
 * 视觉：等宽小标签 + 左侧 1px 细线（当前项换成信号橙）。
 */
const props = defineProps<{
  links: TocLink[]
}>()

/** 滚到标题上方多少 px 算「已读」，与吸顶 header 的高度相关 */
const SCROLL_OFFSET = 88

const activeId = ref('')

/** 展平成 [link, depth] 便于线性渲染与查找，忽略更深的三级以下标题 */
const flat = computed(() => {
  const out: { link: TocLink, depth: number }[] = []
  const walk = (links: TocLink[], depth: number) => {
    for (const link of links) {
      if (depth > 3)
        continue
      out.push({ link, depth })
      if (link.children?.length)
        walk(link.children, depth + 1)
    }
  }
  walk(props.links, 2)
  return out
})

function syncActive() {
  let current = ''
  for (const { link } of flat.value) {
    const el = document.getElementById(link.id)
    if (!el)
      continue
    if (el.getBoundingClientRect().top - SCROLL_OFFSET <= 0)
      current = link.id
    else
      break
  }
  // 滚到底部时强制高亮最后一项，否则末尾短章节永远无法点亮
  if (window.innerHeight + window.scrollY >= document.body.scrollHeight - 4)
    current = flat.value.at(-1)?.link.id ?? current
  activeId.value = current || flat.value[0]?.link.id || ''
}

let ticking = false
function onScroll() {
  if (ticking)
    return
  ticking = true
  requestAnimationFrame(() => {
    ticking = false
    syncActive()
  })
}

/**
 * 只在宽屏挂监听：移动端目录在折叠的 <details> 里，看不到高亮，
 * 挂上去只会让每帧滚动多做 N 次 getBoundingClientRect。
 */
let mql: MediaQueryList | null = null

function connect() {
  syncActive()
  window.addEventListener('scroll', onScroll, { passive: true })
  window.addEventListener('resize', onScroll, { passive: true })
}

function disconnect() {
  window.removeEventListener('scroll', onScroll)
  window.removeEventListener('resize', onScroll)
}

function onViewportChange(e: MediaQueryListEvent) {
  if (e.matches)
    connect()
  else
    disconnect()
}

onMounted(() => {
  mql = window.matchMedia('(min-width: 64rem)')
  mql.addEventListener('change', onViewportChange)
  if (mql.matches)
    connect()
})

onBeforeUnmount(() => {
  mql?.removeEventListener('change', onViewportChange)
  disconnect()
})
</script>

<template>
  <nav v-if="flat.length" aria-label="目录">
    <p class="border-b border-border pb-3 font-mono text-[10px] tracking-[0.14em] text-muted-foreground uppercase">
      目录
    </p>
    <ul class="mt-3">
      <li v-for="{ link, depth } in flat" :key="link.id">
        <a
          :href="`#${link.id}`"
          class="-ml-px block border-l py-1.5 leading-snug transition-colors"
          :class="[
            depth > 2 ? 'pl-5 text-caption' : 'pl-3 text-small',
            activeId === link.id
              ? 'border-brand text-foreground'
              : 'border-transparent text-muted-foreground hover:text-foreground',
          ]"
          :aria-current="activeId === link.id ? 'location' : undefined"
          @click="activeId = link.id"
        >
          {{ link.text }}
        </a>
      </li>
    </ul>
  </nav>
</template>
