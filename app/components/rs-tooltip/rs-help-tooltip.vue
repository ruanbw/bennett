<script setup lang="ts">
import { CircleHelp } from '@lucide/vue'

import { cn } from '~/lib/utils'

import Tooltip from './rs-tooltip.vue'

defineOptions({
  inheritAttrs: false,
})

defineProps<{ triggerClass?: string }>()
</script>

<template>
  <Tooltip :delay-duration="300" side="right">
    <template #trigger>
      <slot name="trigger">
        <button
          type="button"
          aria-label="帮助"
          :class="cn('inline-flex cursor-pointer text-foreground/80 hover:text-foreground', triggerClass)"
        >
          <CircleHelp class="size-5" />
        </button>
      </slot>
    </template>
    <slot />
  </Tooltip>
</template>
