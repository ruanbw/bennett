<script lang="ts" setup>
import Footer from './_components/Footer.vue'
import Header from './_components/Header.vue'

// SEO head generation based on nuxt-i18n.
// https://i18n.nuxtjs.org/docs/guide/seo
const route = useRoute()
const { t } = useI18n()
const head = useLocaleHead()
const title = computed(() => {
  const key = route.meta.title
  if (typeof key === 'string' && key.length > 0)
    return t(key)
  return t('layouts.title')
})

// useLocaleHead 的 link/meta 是联合类型（canonical 没有 hreflang、alternate 没有 key），
// 模板里逐项读会报 TS2339；这里统一收敛成渲染需要的形状。
interface HeadLink {
  id?: string
  key?: string
  rel: string
  href: string
  hreflang?: string
}

interface HeadMeta {
  id?: string
  key?: string
  property?: string
  content: string | number
}

const localeLinks = computed(() => (head.value.link ?? []) as HeadLink[])
const localeMetas = computed(() => (head.value.meta ?? []) as HeadMeta[])
</script>

<template>
  <Html :lang="head.htmlAttrs.lang" :dir="head.htmlAttrs.dir">
    <Head>
      <Title>{{ title }}</Title>
      <template v-for="link in localeLinks" :key="link.id ?? link.key">
        <Link
          :id="link.id ?? link.key"
          :rel="link.rel"
          :href="link.href"
          :hreflang="link.hreflang"
        />
      </template>
      <template v-for="meta in localeMetas" :key="meta.id ?? meta.key">
        <Meta
          :id="meta.id ?? meta.key"
          :property="meta.property"
          :content="String(meta.content)"
        />
      </template>
    </Head>
    <Body>
      <div class="flex min-h-screen flex-col bg-background">
        <!-- 键盘用户第一个 Tab 即可跳过页眉与导航。
             始终 absolute：不参与流式布局，展开时不会把页面推下去 -->
        <a
          href="#main-content"
          class="absolute top-0 left-4 z-50 -translate-y-full border border-border bg-background px-4 py-2 font-mono text-[10px] tracking-[0.08em] text-foreground uppercase transition-transform focus:translate-y-3 motion-reduce:transition-none"
        >跳到正文</a>

        <!-- 印刷裁切标记：把视口当成一张规格纸。纯装饰，不参与点击 -->
        <div class="pointer-events-none fixed inset-3 z-50 hidden xl:block" aria-hidden="true">
          <span class="absolute top-0 left-0 size-3 border-t border-l border-foreground/40" />
          <span class="absolute top-0 right-0 size-3 border-t border-r border-foreground/40" />
          <span class="absolute bottom-0 left-0 size-3 border-b border-l border-foreground/40" />
          <span class="absolute right-0 bottom-0 size-3 border-r border-b border-foreground/40" />
        </div>

        <Header />
        <main id="main-content" tabindex="-1" class="flex-1 focus:outline-none">
          <NuxtPage />
        </main>
        <Footer />
      </div>
    </Body>
  </Html>
</template>
