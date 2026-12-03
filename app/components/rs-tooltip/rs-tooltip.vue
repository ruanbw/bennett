<script setup lang="ts">
import type { TooltipContentProps } from 'reka-ui'
import type { StyleValue } from 'vue'
import type { ClassType } from '~/types/class'

// 直接从各 SFC 引入，不经 ../ui/tooltip 的 .ts 桶文件：
// .ts 里 `import ... from './X.vue'` 会让编辑器里的纯 tsc 报 TS2307（它不认 .vue）。
import Tooltip from '../ui/tooltip/Tooltip.vue'
import TooltipContent from '../ui/tooltip/TooltipContent.vue'
import TooltipProvider from '../ui/tooltip/TooltipProvider.vue'
import TooltipTrigger from '../ui/tooltip/TooltipTrigger.vue'

interface Props {
  contentClass?: ClassType
  contentStyle?: StyleValue
  delayDuration?: number
  side?: TooltipContentProps['side']
}

withDefaults(defineProps<Props>(), {
  delayDuration: 0,
  side: 'right',
})
</script>

<template>
  <TooltipProvider :delay-duration="delayDuration">
    <Tooltip>
      <TooltipTrigger as-child tabindex="-1">
        <slot name="trigger" />
      </TooltipTrigger>
      <TooltipContent
        :class="contentClass"
        :side="side"
        :style="contentStyle"
        class="side-content rounded-md bg-accent text-popover-foreground"
      >
        <slot />
      </TooltipContent>
    </Tooltip>
  </TooltipProvider>
</template>
