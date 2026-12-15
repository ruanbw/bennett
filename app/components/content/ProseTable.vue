<script setup lang="ts">
/**
 * 正文表格覆写（Nuxt Content 按 prose-table 映射到本组件）。
 * 宽表格在窄屏横向滚动：滚动职责放在 wrapper 上（tabindex=0 的 region），
 * 键盘用户也能把表格滚进去；table 本身恢复语义显示，不再用 display:block
 * 把它从无障碍树里抹掉（主样式的旧规则随之删除）。
 */
</script>

<template>
  <div class="prose-table" tabindex="0" role="region" aria-label="数据表格，可横向滚动">
    <table><slot /></table>
  </div>
</template>
