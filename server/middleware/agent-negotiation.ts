import { buildPortalIndexMarkdown } from '../utils/portalApi'

export default defineEventHandler((event) => {
  const method = event.method?.toUpperCase()
  if (method !== 'GET' && method !== 'HEAD') return

  const pathname = (event.path || '/').split('?')[0]
  if (pathname.startsWith('/_nuxt/') || pathname.startsWith('/api/')) return

  // Ensure Vary includes Accept on negotiable document routes
  appendResponseHeader(event, 'Vary', 'Accept')

  const accept = getHeader(event, 'accept') || ''
  if (!/text\/markdown/i.test(accept)) return

  const tenant = event.context.tenant
  if (pathname === '/' && (!tenant || tenant.kind === 'portal')) {
    const { public: { rootDomain } } = useRuntimeConfig(event)
    setResponseHeader(event, 'Content-Type', 'text/markdown; charset=utf-8')
    setResponseHeader(event, 'Cache-Control', 'public, max-age=300, s-maxage=3600')
    return buildPortalIndexMarkdown(rootDomain)
  }
})
