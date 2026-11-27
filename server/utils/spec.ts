import type { SiteConfig } from '~~/shared/types/site'

const specCache = new Map<string, Record<string, any>>()

export async function getSiteSpec(site: SiteConfig): Promise<Record<string, any>> {
  if (!import.meta.dev) {
    const cached = specCache.get(site.subdomain)
    if (cached) {
      return cached
    }
  }

  const storage = useStorage('assets:server')
  const raw = await storage.getItem<Record<string, any> | string>(`specs:${site.specFile}`)

  if (!raw) {
    throw createError({
      statusCode: 500,
      statusMessage: `OpenAPI spec not found for ${site.subdomain}`,
    })
  }

  const parsed = typeof raw === 'string' ? JSON.parse(raw) : raw
  if (!import.meta.dev) {
    specCache.set(site.subdomain, parsed)
  }
  return parsed
}
