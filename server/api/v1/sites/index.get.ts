import { buildPortalSitesPayload } from '../../../utils/portalApi'

export default defineEventHandler(async (event) => {
  const { public: { rootDomain } } = useRuntimeConfig(event)

  setResponseHeader(event, 'Content-Type', 'application/json; charset=utf-8')
  setResponseHeader(event, 'Cache-Control', 'public, max-age=300, s-maxage=3600')
  setResponseHeader(event, 'Access-Control-Allow-Origin', '*')

  return await buildPortalSitesPayload(rootDomain)
})
