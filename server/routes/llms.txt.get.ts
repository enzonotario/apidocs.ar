import { siteCatalogLinks } from '~~/shared/sites/links'
import { sites } from '~~/shared/sites/registry'
import { getSiteSpec } from '../utils/spec'

export default defineEventHandler(async (event) => {
  const tenant = event.context.tenant
  const { public: { rootDomain } } = useRuntimeConfig(event)

  setResponseHeader(event, 'Content-Type', 'text/plain; charset=utf-8')
  setResponseHeader(event, 'Cache-Control', 'public, max-age=300, s-maxage=3600')

  if (!tenant || tenant.kind === 'portal') {
    const portalUrl = `https://${rootDomain}`
    const lines = [
      '# apidocs.ar',
      '',
      '> Documentaciones de APIs públicas de Argentina a partir de especificaciones OpenAPI.',
      '',
      '## Public API',
      '',
      `- [Catalog of all documented APIs (JSON)](${portalUrl}/api/v1/sites): \`GET /api/v1/sites\``,
      `- [API detail and operations (JSON)](${portalUrl}/api/v1/sites/data912): \`GET /api/v1/sites/{subdomain}\``,
      `- [Service health check (JSON)](${portalUrl}/api/v1/health): \`GET /api/v1/health\``,
      `- [Portal OpenAPI 3.1 Specification](${portalUrl}/openapi.json): \`GET /openapi.json\``,
      '- [Source repository on GitHub](https://github.com/enzonotario/apidocs.ar)',
      '',
      '## APIs disponibles',
      '',
      ...sites.map((s) => {
        const links = siteCatalogLinks(s, rootDomain)
        if (links.external) {
          return `- [${s.name}](${links.url}): ${s.description} (documentación externa · [llms.txt](${links.llmsUrl}) · [OpenAPI](${links.openapiUrl}))`
        }
        return `- [${s.name}](${links.llmsUrl}): ${s.description} ([llms-full.txt](${links.llmsFullUrl}) · [OpenAPI](${links.openapiUrl}))`
      }),
      '',
    ]
    return lines.join('\n')
  }

  const { site } = tenant
  const spec = await getSiteSpec(site)
  const baseUrl = `https://${site.subdomain}.${rootDomain}`

  const lines = [
    `# ${site.name}`,
    '',
    `> ${spec.info?.description || site.description}`,
    '',
    `- OpenAPI JSON: ${baseUrl}/openapi.json`,
    '',
    '## Endpoints',
    '',
  ]

  const paths = spec.paths ?? {}
  for (const [path, methods] of Object.entries(paths)) {
    for (const [method, op] of Object.entries(methods as Record<string, any>)) {
      if (method.startsWith('x-') || !op || typeof op !== 'object') {
        continue
      }
      const upper = method.toUpperCase()
      const title = op.summary || op.operationId || path
      const opUrl = site.mode === 'multi-page' && op.operationId
        ? `${baseUrl}/operations/${encodeURIComponent(op.operationId)}`
        : `${baseUrl}/`
      lines.push(`- \`${upper} ${path}\` — [${title}](${opUrl})`)
    }
  }

  return `${lines.join('\n')}\n`
})
