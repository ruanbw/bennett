import type { NuxtApp } from '#app'

import { defineNuxtPlugin } from '#app'

import { registerLoadingDirective } from '~/components/rs-loading/directive'

/**
 * 注册 vue 全局指令
 *
 * 显式从 #app 引入 defineNuxtPlugin 并标注参数类型：
 * 走自动导入时，`export default defineNuxtPlugin(...)` 的返回类型会指向自身，
 * vue-tsc 报 TS7022（'default' implicitly has type 'any'）。
 */
export default defineNuxtPlugin((app: NuxtApp) => {
  registerLoadingDirective(app.vueApp)
})
