import { sites } from '~~/shared/sites/registry'
import { getSiteSpec } from '../utils/spec'

function escapeXml(value: string) {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')
}

export default defineEventHandler(async (event) => {
  const tenant = event.context.tenant
  const { public: { rootDomain } } = useRuntimeConfig(event)

  setResponseHeader(event, 'Content-Type', 'application/xml; charset=utf-8')
  setResponseHeader(event, 'Cache-Control', 'public, max-age=3600')

  const urls: string[] = []

  if (!tenant || tenant.kind === 'portal') {
    const base = `https://${rootDomain}`
    urls.push(
      `${base}/`,
      `${base}/lista`,
      `${base}/proponer-api`,
      `${base}/openapi.json`,
      `${base}/llms.txt`,
      ...sites.map(s => `https://${s.subdomain}.${rootDomain}/`),
    )
  }
  else {
    const { site } = tenant
    const base = `https://${site.subdomain}.${rootDomain}`
    urls.push(`${base}/`, `${base}/openapi.json`, `${base}/llms.txt`, `${base}/llms-full.txt`)

    if (site.mode === 'multi-page') {
      const spec = await getSiteSpec(site)
      const paths = spec.paths ?? {}
      for (const methods of Object.values(paths)) {
        if (!methods || typeof methods !== 'object') continue
        for (const [method, op] of Object.entries(methods as Record<string, any>)) {
          if (method.startsWith('x-') || !op || typeof op !== 'object' || !op.operationId) continue
          urls.push(`${base}/operations/${encodeURIComponent(op.operationId)}`)
        }
      }
    }
  }

  const body = urls
    .map(loc => `  <url><loc>${escapeXml(loc)}</loc></url>`)
    .join('\n')

  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</urlset>\n`
})
