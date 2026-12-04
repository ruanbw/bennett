<script setup lang="ts">
// 提示条（vue-sonner）全站没有调用点，已移除；需要时再按需装回。
</script>

<template>
  <NuxtLoadingIndicator color="var(--brand)" :height="2" />
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>
</template>
