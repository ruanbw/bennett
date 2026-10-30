<script setup lang="ts">
/**
 * 作品条目：直角封面 + 展示体标题 + 两行说明 + 大写标签，无卡片、无阴影。
 * 首页、作品列表共用；wide 用于单数收尾时横跨两栏。
 */
export interface ProjectEntryData {
  path: string
  title: string
  description: string
  cover: string
  tags?: string[]
}

const props = defineProps<{
  project: ProjectEntryData
  /** 横跨整行的通栏版本（21:9） */
  wide?: boolean
}>()

/**
 * 内容里的标题统一是「名字 — 一句说明」。名字用展示体，说明退成小字，
 * 免得三列网格里出现一堵长标题的墙。
 */
const split = computed(() => {
  const [name, ...rest] = props.project.title.split(' — ')
  return { name, subtitle: rest.join(' — ') }
})
</script>

<template>
  <NuxtLink
    :to="project.path"
    class="group block focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-background focus-visible:outline-none"
    :class="wide && 'sm:col-span-2'"
  >
    <div
      class="overflow-hidden bg-muted"
      :class="wide ? 'aspect-[21/9]' : 'aspect-[4/3]'"
    >
      <NuxtImg
        :src="project.cover"
        :alt="project.title"
        width="1200"
        height="900"
        sizes="100vw sm:50vw lg:33vw"
        quality="80"
        format="webp"
        loading="lazy"
        decoding="async"
        class="h-full w-full object-cover object-top transition-transform duration-500 ease-out group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
      />
    </div>

    <div class="mt-4 flex items-baseline justify-between gap-4">
      <h3 class="font-display text-heading leading-snug">
        {{ split.name }}
      </h3>
      <Icon
        name="carbon:arrow-up-right"
        class="size-4 shrink-0 text-muted-foreground transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-foreground"
        aria-hidden="true"
      />
    </div>

    <p v-if="split.subtitle" class="mt-1 truncate text-small text-muted-foreground">
      {{ split.subtitle }}
    </p>

    <p class="mt-2 line-clamp-2 text-small text-muted-foreground">
      {{ project.description }}
    </p>

    <p
      v-if="project.tags?.length"
      class="mt-3 truncate text-label uppercase text-faint"
    >
      {{ project.tags.slice(0, 3).join(' / ') }}
    </p>
  </NuxtLink>
</template>
