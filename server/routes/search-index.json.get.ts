import { sites } from '~~/shared/sites/registry'
import { getSiteSpec } from '../utils/spec'

const HTTP_METHODS = new Set(['get', 'post', 'put', 'patch', 'delete', 'head', 'options'])

export interface SearchIndexSite {
  subdomain: string
  name: string
  description: string
  tags: string[]
  operationsCount: number
  externalUrl: string | null
}

export interface SearchIndexOperation {
  subdomain: string
  siteName: string
  operationId: string
  method: string
  path: string
  summary: string
  tags: string[]
}

export interface SearchIndexPayload {
  sites: SearchIndexSite[]
  operations: SearchIndexOperation[]
}

export default defineEventHandler(async (event): Promise<SearchIndexPayload> => {
  setResponseHeader(event, 'Content-Type', 'application/json; charset=utf-8')
  setResponseHeader(event, 'Cache-Control', 'public, max-age=3600')
  setResponseHeader(event, 'Access-Control-Allow-Origin', '*')

  const indexedSites: SearchIndexSite[] = []
  const indexedOps: SearchIndexOperation[] = []

  for (const site of sites) {
    if (site.mode === 'external') {
      indexedSites.push({
        subdomain: site.subdomain,
        name: site.name,
        description: site.description,
        tags: site.tags,
        operationsCount: 0,
        externalUrl: site.externalUrl,
      })
      continue
    }

    const spec = await getSiteSpec(site)
    const paths = spec.paths ?? {}
    let opsCount = 0

    for (const [path, pathItem] of Object.entries(paths)) {
      if (!pathItem || typeof pathItem !== 'object') continue
      for (const [method, op] of Object.entries(pathItem as Record<string, any>)) {
        if (!HTTP_METHODS.has(method.toLowerCase()) || !op || typeof op !== 'object') continue
        const operationId = typeof op.operationId === 'string' && op.operationId.length > 0
          ? op.operationId
          : `${method.toLowerCase()}-${path.replace(/^\/+|\/+$/g, '').replace(/[{}]/g, '').replace(/[^a-zA-Z0-9_-]+/g, '-')}`

        opsCount++
        indexedOps.push({
          subdomain: site.subdomain,
          siteName: site.name,
          operationId,
          method: method.toUpperCase(),
          path,
          summary: String(op.summary || operationId || path),
          tags: Array.isArray(op.tags) ? op.tags.map(String) : [],
        })
      }
    }

    indexedSites.push({
      subdomain: site.subdomain,
      name: site.name,
      description: site.description,
      tags: site.tags,
      operationsCount: opsCount,
      externalUrl: null,
    })
  }

  return {
    sites: indexedSites,
    operations: indexedOps,
  }
})
