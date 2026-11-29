export default defineEventHandler((event) => {
  const tenant = event.context.tenant
  const { public: { rootDomain } } = useRuntimeConfig(event)

  const host = tenant?.kind === 'docs'
    ? `${tenant.site.subdomain}.${rootDomain}`
    : rootDomain

  setResponseHeader(event, 'Content-Type', 'text/plain; charset=utf-8')
  setResponseHeader(event, 'Cache-Control', 'public, max-age=3600')

  return [
    'User-agent: *',
    'Allow: /',
    '',
    `Sitemap: https://${host}/sitemap.xml`,
    '',
  ].join('\n')
})
