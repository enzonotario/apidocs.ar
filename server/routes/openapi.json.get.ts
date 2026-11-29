import { buildPortalOpenApiSpec } from '../utils/portalApi'
import { getSiteSpec } from '../utils/spec'

export default defineEventHandler(async (event) => {
  const tenant = event.context.tenant
  const { public: { rootDomain } } = useRuntimeConfig(event)

  setResponseHeader(event, 'Content-Type', 'application/json; charset=utf-8')
  setResponseHeader(event, 'Cache-Control', 'public, max-age=300, s-maxage=3600')
  setResponseHeader(event, 'Access-Control-Allow-Origin', '*')

  if (!tenant || tenant.kind !== 'docs') {
    return buildPortalOpenApiSpec(rootDomain)
  }

  return await getSiteSpec(tenant.site)
})
