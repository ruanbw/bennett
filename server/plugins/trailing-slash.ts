/**
 * 在静态资源处理之前统一尾部斜杠：
 * 预渲染页面（/projects/、/blogs/）会被 public-assets 中间件直接命中，server middleware 拦不到；
 * 这里挂到 Nitro 的 request 钩子上，对除根路径外的尾斜杠 URL 做 301（保留查询参数）。
 */
export default defineNitroPlugin((nitroApp) => {
  nitroApp.hooks.hook('request', (event) => {
    const url = getRequestURL(event)
    if (url.pathname.length > 1 && url.pathname.endsWith('/')) {
      const path = url.pathname.replace(/\/+$/, '') || '/'
      return sendRedirect(event, `${path}${url.search}`, 301)
    }
  })
})
