import { sites } from '~~/shared/sites/registry'
import { getSiteSpec } from '../utils/spec'

export default defineEventHandler(async (event) => {
  const tenant = event.context.tenant
  const { public: { rootDomain } } = useRuntimeConfig(event)

  setResponseHeader(event, 'Content-Type', 'text/plain; charset=utf-8')
  setResponseHeader(event, 'Cache-Control', 'public, max-age=300, s-maxage=3600')

  if (!tenant || tenant.kind === 'portal') {
    const lines = [
      '# apidocs.ar',
      '',
      '> Documentaciones de APIs públicas de Argentina a partir de especificaciones OpenAPI.',
      '',
      '## APIs disponibles',
      '',
      ...sites.map(s => `- [${s.name}](https://${s.subdomain}.${rootDomain}/llms.txt): ${s.description} ([llms-full.txt](https://${s.subdomain}.${rootDomain}/llms-full.txt) · [OpenAPI](https://${s.subdomain}.${rootDomain}/openapi.json))`),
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
