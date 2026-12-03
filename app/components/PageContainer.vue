<script setup lang="ts">
/**
 * 页面容器：全站一个版心（--container-page 77.5rem = 1240px），
 * 所有页面从这里取宽度与内边距。
 */
</script>

<template>
  <div class="mx-auto w-full max-w-[var(--container-page)] px-5 sm:px-10">
    <slot />
  </div>
</template>
