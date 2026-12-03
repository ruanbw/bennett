/**
 * 路由切换时的滚动复位时机。
 *
 * Nuxt 会等 `page:finish` 之后才让 vue-router 执行 scrollBehavior，
 * 而 View Transitions 的新快照在此之前就拍好了：于是过渡全程展示的是
 * 「新页面停在顶部」的快照，等快照撤掉，实时页面才一下子跳到顶部——
 * 这一下就是切换时看得见的抖动。
 *
 * 这里的做法是：在新快照拍摄前（`page:view-transition:start`，
 * 此时旧快照已定格、实时 DOM 仍被旧快照盖住）先把滚动归零，
 * 跳变就完全藏在淡入淡出下面。前进/后退保留 vue-router 的位置还原，
 * 所以监听 popstate 跳过这种情况。
 */
export default defineNuxtPlugin((nuxtApp) => {
  if (!import.meta.client)
    return

  let popped = false
  window.addEventListener('popstate', () => {
    popped = true
    window.setTimeout(() => {
      popped = false
    }, 800)
  })

  nuxtApp.hook('page:view-transition:start', () => {
    if (popped || window.scrollY === 0)
      return
    window.scrollTo({ top: 0, behavior: 'instant' })
  })
})
