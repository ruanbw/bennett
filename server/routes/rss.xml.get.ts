import { queryCollection } from '@nuxt/content/server'

function escapeXml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll('\'', '&apos;')
}

export default defineEventHandler(async (event) => {
  // 与站内 canonical / JSON-LD 同源：换域名只改 NUXT_PUBLIC_SITE_URL
  const config = useRuntimeConfig(event)
  const siteUrl = String(config.public.siteUrl).replace(/\/$/, '')
  const siteName = String(config.public.siteTitle)
  const siteDescription = String(config.public.siteDescription)

  let posts: Array<{ title: string, path: string, description?: string, date: string | Date }> = []
  try {
    posts = await queryCollection(event, 'blog')
      .select('title', 'path', 'description', 'date')
      .order('date', 'DESC')
      .all() as typeof posts
  }
  catch {
    posts = []
  }

  const items = posts.map((post) => {
    const link = `${siteUrl}${post.path}`
    const pubDate = new Date(post.date).toUTCString()
    return [
      '    <item>',
      `      <title>${escapeXml(post.title)}</title>`,
      `      <link>${escapeXml(link)}</link>`,
      `      <guid isPermaLink="true">${escapeXml(link)}</guid>`,
      post.description ? `      <description>${escapeXml(post.description)}</description>` : null,
      `      <pubDate>${escapeXml(pubDate)}</pubDate>`,
      '    </item>',
    ].filter(Boolean).join('\n')
  }).join('\n')

  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0">',
    '  <channel>',
    `    <title>${escapeXml(siteName)}</title>`,
    `    <link>${escapeXml(siteUrl)}/</link>`,
    `    <description>${escapeXml(siteDescription)}</description>`,
    '    <language>zh-CN</language>',
    items,
    '  </channel>',
    '</rss>',
    '',
  ].join('\n')

  setHeader(event, 'content-type', 'application/rss+xml; charset=utf-8')
  setHeader(event, 'cache-control', 'public, s-maxage=3600, stale-while-revalidate=600')
  return xml
})
