import type { TenantContext } from '~~/shared/types/site'
import { externalRedirectTarget, isExternalSite } from '~~/shared/sites/links'
import { sitesBySubdomain } from '~~/shared/sites/registry'

declare module 'h3' {
  interface H3EventContext {
    tenant?: TenantContext
  }
}

export default defineEventHandler((event) => {
  // Let internal Nuxt error/asset routes pass through
  if (event.path.startsWith('/__nuxt') || event.path.startsWith('/_nuxt/')) {
    return
  }

  const config = useRuntimeConfig(event)
  const rootDomain = String(config.public.rootDomain || 'apidocs.ar').toLowerCase()
  const allowQueryOverride = Boolean(config.public.allowQueryOverride)
  const trustProxyHost = Boolean(config.trustProxyHost)

  setResponseHeader(event, 'Vary', 'Accept, Host')

  if (allowQueryOverride) {
    const querySite = getQuery(event).__site
    if (typeof querySite === 'string' && querySite.length > 0) {
      if (querySite === 'portal') {
        event.context.tenant = { kind: 'portal' }
        return
      }
      const site = sitesBySubdomain.get(querySite)
      if (!site) {
        throw createError({ statusCode: 404, statusMessage: `Unknown site: ${querySite}` })
      }
      if (isExternalSite(site)) {
        return sendRedirect(event, externalRedirectTarget(site, getRequestURL(event).pathname), 301)
      }
      event.context.tenant = { kind: 'docs', site }
      return
    }
  }

  const rawHost = getRequestHost(event, { xForwardedHost: trustProxyHost })
  const host = rawHost.split(':')[0].toLowerCase()

  const stagingDomain = `staging.${rootDomain}`

  if (
    host === rootDomain
    || host === `www.${rootDomain}`
    || host === stagingDomain
    || host === `www.${stagingDomain}`
    || host === 'localhost'
    || host === 'lvh.me'
    || host === '127.0.0.1'
  ) {
    event.context.tenant = { kind: 'portal' }
    return
  }

  const suffix = host.endsWith('.localhost')
    ? '.localhost'
    : host.endsWith('.lvh.me')
      ? '.lvh.me'
      : host.endsWith(`.${stagingDomain}`)
        ? `.${stagingDomain}`
        : host.endsWith(`.${rootDomain}`)
          ? `.${rootDomain}`
          : null

  if (!suffix) {
    throw createError({ statusCode: 404, statusMessage: `Unknown host: ${host}` })
  }

  const subdomain = host.slice(0, -suffix.length)
  const site = sitesBySubdomain.get(subdomain)

  if (!site) {
    throw createError({ statusCode: 404, statusMessage: `Unknown API subdomain: ${subdomain}` })
  }

  if (isExternalSite(site)) {
    return sendRedirect(event, externalRedirectTarget(site, getRequestURL(event).pathname), 301)
  }

  event.context.tenant = { kind: 'docs', site }
})
