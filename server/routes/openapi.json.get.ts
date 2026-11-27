import { getSiteSpec } from '../utils/spec'

export default defineEventHandler(async (event) => {
  const tenant = event.context.tenant

  if (!tenant || tenant.kind !== 'docs') {
    throw createError({ statusCode: 404, statusMessage: 'OpenAPI spec not available on portal' })
  }

  setResponseHeader(event, 'Content-Type', 'application/json; charset=utf-8')
  setResponseHeader(event, 'Cache-Control', 'public, max-age=300, s-maxage=3600')
  return await getSiteSpec(tenant.site)
})
