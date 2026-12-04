<script setup lang="ts">
import Footer from './layouts/_components/Footer.vue'
import Header from './layouts/_components/Header.vue'

const props = defineProps<{
  error?: { statusCode?: number, statusMessage?: string, message?: string }
}>()

const { t } = useI18n()
const statusCode = computed(() => props.error?.statusCode ?? 404)
const is404 = computed(() => statusCode.value === 404)

// 注意：不包 <NuxtLayout>（default 布局内部的 <Title> 会覆盖这里的标题），直接复用 Header/Footer
useSeoMeta({
  title: () => (is404.value ? t('errors.notFoundTitle') : t('errors.errorTitle')),
  description: () => (is404.value ? t('errors.notFoundDesc') : t('errors.errorDesc')),
  robots: 'noindex, follow',
})

function goHome() {
  clearError({ redirect: '/' })
}
</script>

<template>
  <!-- 用 div 而不是 section：section 会让里面的 header/footer 失去 banner/contentinfo 语义，
       404 页的页眉页脚因此被 axe 判成「内容不在 landmark 内」 -->
  <div class="relative z-0 flex min-h-screen flex-col bg-background">
    <Header />
    <main class="relative z-10 flex-1">
      <PageContainer>
        <div class="grid grid-cols-6 gap-x-6 gap-y-8 border-b border-foreground py-16 lg:grid-cols-12 lg:py-24">
          <div class="col-span-6 lg:col-span-2">
            <p class="font-mono text-[10px] tracking-[0.1em] text-faint uppercase">
              Error
            </p>
            <p class="mt-1.5 font-mono text-[11px] tabular-nums">
              {{ statusCode }}
            </p>
          </div>

          <div class="col-span-6 lg:col-span-10">
            <p class="mb-6 flex items-center gap-2.5 font-mono text-[10px] tracking-[0.12em] text-muted-foreground uppercase">
              <span class="h-0.5 w-5 bg-brand-bright" aria-hidden="true" />
              {{ is404 ? 'Not Found' : 'Unexpected' }}
            </p>
            <h1 class="text-display text-balance">
              {{ is404 ? t('errors.lostTitle') : t('errors.errorTitle') }}
            </h1>
            <p class="mt-7 max-w-[46ch] text-body leading-relaxed text-muted-foreground">
              {{ is404 ? t('errors.lostBody') : (props.error?.message || t('errors.errorBody')) }}
            </p>
            <div class="mt-8 flex flex-wrap gap-3">
              <button
                class="inline-flex items-center gap-2 bg-foreground px-4 py-2.5 font-mono text-[10px] tracking-[0.08em] text-background uppercase transition-colors hover:bg-brand hover:text-background"
                @click="goHome"
              >
                {{ t('errors.home') }} <span aria-hidden="true">→</span>
              </button>
              <NuxtLink
                to="/blogs"
                class="inline-flex items-center border border-foreground px-4 py-2.5 font-mono text-[10px] tracking-[0.08em] uppercase transition-colors hover:bg-foreground hover:text-background"
              >
                {{ t('errors.toBlogs') }}
              </NuxtLink>
              <NuxtLink
                to="/projects"
                class="inline-flex items-center border border-foreground px-4 py-2.5 font-mono text-[10px] tracking-[0.08em] uppercase transition-colors hover:bg-foreground hover:text-background"
              >
                {{ t('errors.toProjects') }}
              </NuxtLink>
            </div>
          </div>
        </div>
      </PageContainer>
    </main>
    <Footer />
  </div>
</template>
