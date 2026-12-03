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
</script>

<template>
  <Html :lang="head.htmlAttrs.lang" :dir="head.htmlAttrs.dir">
    <Head>
      <Title>{{ title }}</Title>
      <template v-for="link in head.link" :key="link.id ?? link.key">
        <Link
          :id="link.id ?? link.key"
          :rel="link.rel"
          :href="link.href"
          :hreflang="link.hreflang"
        />
      </template>
      <template v-for="meta in head.meta" :key="meta.id ?? meta.key">
        <Meta
          :id="meta.id ?? meta.key"
          :property="meta.property"
          :content="meta.content"
        />
      </template>
    </Head>
    <Body>
      <div class="flex min-h-screen flex-col bg-background">
        <!-- 键盘用户第一个 Tab 即可跳过页眉与导航。
             始终 absolute：不参与流式布局，展开时不会把页面推下去 -->
        <a
          href="#main-content"
          class="absolute top-0 left-4 z-50 -translate-y-full rounded-md border border-border bg-card px-4 py-2 text-small text-foreground transition-transform focus:translate-y-3 motion-reduce:transition-none"
        >跳到正文</a>
        <Header />
        <main id="main-content" tabindex="-1" class="flex-1 focus:outline-none">
          <NuxtPage />
        </main>
        <Footer />
      </div>
    </Body>
  </Html>
</template>
