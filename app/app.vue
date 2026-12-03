<script setup lang="ts">
import { Toaster } from '@/components/ui/sonner'
import 'vue-sonner/style.css'
</script>

<template>
  <NuxtLoadingIndicator color="var(--brand)" :height="2" />
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>
  <Toaster
    position="top-center"
    :theme="isDark ? 'dark' : 'light'"
    :toast-options="{ duration: 3000 }"
  />
</template>

<style scoped></style>
