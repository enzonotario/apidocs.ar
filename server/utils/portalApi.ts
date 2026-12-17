import type { SiteConfig } from '~~/shared/types/site'
import { isExternalSite, siteCatalogLinks } from '~~/shared/sites/links'
import { sites } from '~~/shared/sites/registry'
import { getSiteSpec } from './spec'

const HTTP_METHODS = new Set(['get', 'post', 'put', 'patch', 'delete', 'head', 'options'])

export interface ApiErrorBody {
  error: {
    code: string
    status: number
    message: string
    hint: string
    links: Record<string, string>
  }
}

export function buildJsonError(
  code: string,
  status: number,
  message: string,
  hint: string,
  links: Record<string, string> = {
    api: '/api/v1/sites',
    openapi: '/openapi.json',
    llms: '/llms.txt',
  },
): ApiErrorBody {
  return {
    error: {
      code,
      status,
      message,
      hint,
      links,
    },
  }
}

export interface SiteOperationSummary {
  operationId: string | null
  method: string
  path: string
  summary: string
  tags: string[]
  url: string
  markdownUrl: string | null
}

function extractOperations(spec: Record<string, any>, baseUrl: string, mode: SiteConfig['mode']): SiteOperationSummary[] {
  const ops: SiteOperationSummary[] = []
  const paths = spec.paths ?? {}

  for (const [path, pathItem] of Object.entries(paths)) {
    if (!pathItem || typeof pathItem !== 'object') continue
    for (const [method, op] of Object.entries(pathItem as Record<string, any>)) {
      if (!HTTP_METHODS.has(method.toLowerCase()) || !op || typeof op !== 'object') continue
      const operationId = typeof op.operationId === 'string' ? op.operationId : null
      const encodedId = operationId ? encodeURIComponent(operationId) : null
      ops.push({
        operationId,
        method: method.toUpperCase(),
        path,
        summary: op.summary || operationId || `${method.toUpperCase()} ${path}`,
        tags: Array.isArray(op.tags) ? op.tags : [],
        url: mode === 'multi-page' && encodedId ? `${baseUrl}/operations/${encodedId}` : `${baseUrl}/`,
        markdownUrl: mode === 'multi-page' && encodedId ? `${baseUrl}/operations/${encodedId}.md` : `${baseUrl}/index.md`,
      })
    }
  }

  return ops
}

export async function buildPortalSitesPayload(rootDomain: string) {
  const portalUrl = `https://${rootDomain}`

  const items = await Promise.all(
    sites.map(async (site) => {
      const links = siteCatalogLinks(site, rootDomain)
      const operationsCount = isExternalSite(site)
        ? 0
        : extractOperations(await getSiteSpec(site), links.url, site.mode).length

      return {
        id: site.subdomain,
        name: site.name,
        description: site.description,
        subdomain: site.subdomain,
        tags: site.tags,
        ...(links.external ? { external: true } : {}),
        url: links.url,
        apiDetailUrl: `${portalUrl}/api/v1/sites/${site.subdomain}`,
        openapiUrl: links.openapiUrl,
        llmsUrl: links.llmsUrl,
        llmsFullUrl: links.llmsFullUrl,
        ...(links.markdownIndexUrl ? { markdownIndexUrl: links.markdownIndexUrl } : {}),
        operationsCount,
      }
    }),
  )

  return {
    version: '1.0.0',
    service: 'apidocs.ar',
    baseUrl: portalUrl,
    total: items.length,
    sites: items,
  }
}

export async function buildPortalSiteDetailPayload(site: SiteConfig, rootDomain: string) {
  const links = siteCatalogLinks(site, rootDomain)

  if (isExternalSite(site)) {
    return {
      id: site.subdomain,
      name: site.name,
      description: site.description,
      subdomain: site.subdomain,
      tags: site.tags,
      external: true,
      url: links.url,
      openapiUrl: links.openapiUrl,
      llmsUrl: links.llmsUrl,
      llmsFullUrl: links.llmsFullUrl,
      operationsCount: 0,
      specInfo: {
        title: site.name,
        version: null,
        description: site.description,
      },
      servers: [{ url: links.url, description: 'Documentación oficial' }],
      operations: [],
    }
  }

  const spec = await getSiteSpec(site)
  const siteUrl = links.url
  const operations = extractOperations(spec, siteUrl, site.mode)

  return {
    id: site.subdomain,
    name: site.name,
    description: site.description,
    subdomain: site.subdomain,
    tags: site.tags,
    url: siteUrl,
    openapiUrl: `${siteUrl}/openapi.json`,
    llmsUrl: `${siteUrl}/llms.txt`,
    llmsFullUrl: `${siteUrl}/llms-full.txt`,
    markdownIndexUrl: `${siteUrl}/index.md`,
    specInfo: {
      title: spec.info?.title ?? site.name,
      version: spec.info?.version ?? null,
      description: spec.info?.description ?? site.description,
    },
    servers: Array.isArray(spec.servers) ? spec.servers : [],
    operationsCount: operations.length,
    operations,
  }
}

export function buildPortalOpenApiSpec(rootDomain: string) {
  const serverUrl = `https://${rootDomain}`

  return {
    openapi: '3.1.0',
    info: {
      title: 'apidocs.ar Public API',
      version: '1.0.0',
      description: 'Read-only REST API exposing the catalog of Argentine public APIs documented on apidocs.ar, including OpenAPI specs, LLMs.txt indexes, and endpoint metadata.',
      contact: {
        name: 'apidocs.ar',
        url: 'https://github.com/enzonotario/apidocs.ar',
      },
      license: {
        name: 'MIT',
        url: 'https://github.com/enzonotario/apidocs.ar/blob/main/LICENSE',
      },
    },
    servers: [
      {
        url: serverUrl,
        description: 'Production portal',
      },
    ],
    paths: {
      '/api/v1/health': {
        get: {
          operationId: 'getHealth',
          summary: 'Service health check',
          tags: ['System'],
          responses: {
            200: {
              description: 'Service is healthy',
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    required: ['status', 'service', 'sitesCount'],
                    properties: {
                      status: { type: 'string', example: 'ok' },
                      service: { type: 'string', example: 'apidocs.ar' },
                      sitesCount: { type: 'integer', example: sites.length },
                    },
                  },
                },
              },
            },
          },
        },
      },
      '/api/v1/sites': {
        get: {
          operationId: 'listSites',
          summary: 'List all documented public APIs',
          tags: ['Catalog'],
          responses: {
            200: {
              description: 'Catalog of documented APIs',
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    required: ['version', 'service', 'baseUrl', 'total', 'sites'],
                    properties: {
                      version: { type: 'string' },
                      service: { type: 'string' },
                      baseUrl: { type: 'string', format: 'uri' },
                      total: { type: 'integer' },
                      sites: {
                        type: 'array',
                        items: { $ref: '#/components/schemas/SiteSummary' },
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
      '/api/v1/sites/{subdomain}': {
        get: {
          operationId: 'getSite',
          summary: 'Get metadata and endpoints for a documented API',
          tags: ['Catalog'],
          parameters: [
            {
              name: 'subdomain',
              in: 'path',
              required: true,
              description: 'Subdomain identifier of the API (e.g. `data912`, `georef.argentina`).',
              schema: {
                type: 'string',
                enum: sites.map(s => s.subdomain),
              },
            },
          ],
          responses: {
            200: {
              description: 'Detailed metadata and operations list for the API',
              content: {
                'application/json': {
                  schema: { $ref: '#/components/schemas/SiteDetail' },
                },
              },
            },
            404: {
              description: 'API site not found',
              content: {
                'application/json': {
                  schema: { $ref: '#/components/schemas/ApiError' },
                },
              },
            },
          },
        },
      },
    },
    components: {
      schemas: {
        SiteSummary: {
          type: 'object',
          required: ['id', 'name', 'description', 'subdomain', 'tags', 'url', 'openapiUrl', 'llmsUrl', 'llmsFullUrl', 'operationsCount'],
          properties: {
            id: { type: 'string' },
            name: { type: 'string' },
            description: { type: 'string' },
            subdomain: { type: 'string' },
            tags: { type: 'array', items: { type: 'string' } },
            external: {
              type: 'boolean',
              description: 'When true, url, openapiUrl and llmsUrl point at documentation hosted outside apidocs.ar. The subdomain redirects there.',
            },
            url: { type: 'string', format: 'uri' },
            apiDetailUrl: { type: 'string', format: 'uri' },
            openapiUrl: { type: 'string', format: 'uri' },
            llmsUrl: { type: 'string', format: 'uri' },
            llmsFullUrl: { type: 'string', format: 'uri' },
            markdownIndexUrl: { type: 'string', format: 'uri' },
            operationsCount: { type: 'integer' },
          },
        },
        SiteDetail: {
          allOf: [
            { $ref: '#/components/schemas/SiteSummary' },
            {
              type: 'object',
              properties: {
                specInfo: {
                  type: 'object',
                  properties: {
                    title: { type: 'string' },
                    version: { type: ['string', 'null'] },
                    description: { type: 'string' },
                  },
                },
                servers: {
                  type: 'array',
                  items: { type: 'object' },
                },
                operations: {
                  type: 'array',
                  items: {
                    type: 'object',
                    properties: {
                      operationId: { type: ['string', 'null'] },
                      method: { type: 'string' },
                      path: { type: 'string' },
                      summary: { type: 'string' },
                      tags: { type: 'array', items: { type: 'string' } },
                      url: { type: 'string', format: 'uri' },
                      markdownUrl: { type: ['string', 'null'], format: 'uri' },
                    },
                  },
                },
              },
            },
          ],
        },
        ApiError: {
          type: 'object',
          required: ['error'],
          properties: {
            error: {
              type: 'object',
              required: ['code', 'status', 'message', 'hint'],
              properties: {
                code: { type: 'string', example: 'NOT_FOUND' },
                status: { type: 'integer', example: 404 },
                message: { type: 'string' },
                hint: { type: 'string' },
                links: {
                  type: 'object',
                  additionalProperties: { type: 'string' },
                },
              },
            },
          },
        },
      },
    },
  }
}

export function buildPortalIndexMarkdown(rootDomain: string): string {
  const portalUrl = `https://${rootDomain}`
  const grouped = new Map<string, SiteConfig[]>()

  for (const site of sites) {
    for (const tag of site.tags) {
      const list = grouped.get(tag) ?? []
      list.push(site)
      grouped.set(tag, list)
    }
  }

  const lines: string[] = [
    '# apidocs.ar — Documentación de APIs públicas de Argentina',
    '',
    '> Documentaciones interactivas, especificaciones OpenAPI y archivos Markdown listos para agentes de las APIs públicas de Argentina.',
    '',
    '## Recursos para desarrolladores y agentes',
    '',
    `- [Índice LLMs (llms.txt)](${portalUrl}/llms.txt)`,
    `- [Catálogo REST JSON (GET /api/v1/sites)](${portalUrl}/api/v1/sites)`,
    `- [Especificación OpenAPI del portal](${portalUrl}/openapi.json)`,
    `- [Health check (GET /api/v1/health)](${portalUrl}/api/v1/health)`,
    '- [Repositorio en GitHub](https://github.com/enzonotario/apidocs.ar)',
    '',
    '## APIs documentadas',
    '',
  ]

  for (const [tag, list] of grouped.entries()) {
    lines.push(`### ${tag}`, '')
    for (const s of list) {
      const links = siteCatalogLinks(s, rootDomain)
      if (links.external) {
        lines.push(
          `- [${s.name}](${links.url}): ${s.description} — documentación externa · [llms.txt](${links.llmsUrl}) · [OpenAPI](${links.openapiUrl}) · [JSON API](${portalUrl}/api/v1/sites/${s.subdomain})`,
        )
      }
      else {
        lines.push(
          `- [${s.name}](${links.url}): ${s.description} — [llms.txt](${links.llmsUrl}) · [llms-full.txt](${links.llmsFullUrl}) · [OpenAPI](${links.openapiUrl}) · [JSON API](${portalUrl}/api/v1/sites/${s.subdomain})`,
        )
      }
    }
    lines.push('')
  }

  return `${lines.join('\n')}`
}
