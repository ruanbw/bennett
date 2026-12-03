/**
 * 站点绝对地址（不带尾斜杠）。
 *
 * 由 nuxt.config 的 `runtimeConfig.public.siteUrl` 统一提供，来源是 `NUXT_PUBLIC_SITE_URL`
 * 或默认生产域名。canonical / JSON-LD / og:url / RSS 都必须读这一份，
 * 否则换域名时要改七处、漏一处就是指向旧站的死链。
 */
export function useSiteUrl(): string {
  return useRuntimeConfig().public.siteUrl as string
}
