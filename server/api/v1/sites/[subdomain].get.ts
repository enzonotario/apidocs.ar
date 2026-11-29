import { sitesBySubdomain } from '~~/shared/sites/registry'
import { buildJsonError, buildPortalSiteDetailPayload } from '../../../utils/portalApi'

export default defineEventHandler(async (event) => {
  const { public: { rootDomain } } = useRuntimeConfig(event)
  const subdomain = decodeURIComponent(getRouterParam(event, 'subdomain') ?? '')
  const site = sitesBySubdomain.get(subdomain)

  setResponseHeader(event, 'Content-Type', 'application/json; charset=utf-8')
  setResponseHeader(event, 'Access-Control-Allow-Origin', '*')

  if (!site) {
    setResponseStatus(event, 404)
    return buildJsonError(
      'SITE_NOT_FOUND',
      404,
      `API site "${subdomain}" was not found.`,
      'List all available APIs using GET /api/v1/sites or read /openapi.json.',
      {
        sites: '/api/v1/sites',
        openapi: '/openapi.json',
        llms: '/llms.txt',
      },
    )
  }

  setResponseHeader(event, 'Cache-Control', 'public, max-age=300, s-maxage=3600')
  return await buildPortalSiteDetailPayload(site, rootDomain)
})
