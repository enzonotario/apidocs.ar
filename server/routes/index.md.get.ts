import { buildPortalIndexMarkdown } from '../utils/portalApi'

export default defineEventHandler((event) => {
  const { public: { rootDomain } } = useRuntimeConfig(event)

  setResponseHeader(event, 'Content-Type', 'text/markdown; charset=utf-8')
  setResponseHeader(event, 'Cache-Control', 'public, max-age=300, s-maxage=3600')
  setResponseHeader(event, 'Vary', 'Accept, Host')

  return buildPortalIndexMarkdown(rootDomain)
})
