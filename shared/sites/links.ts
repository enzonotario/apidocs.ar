import type { SiteConfig } from '../types/site'

export function isExternalSite(site: SiteConfig): site is Extract<SiteConfig, { mode: 'external' }> {
  return site.mode === 'external'
}

export interface SiteCatalogLinks {
  external: boolean
  url: string
  openapiUrl: string
  llmsUrl: string
  llmsFullUrl: string
  markdownIndexUrl: string | null
}

export function siteCatalogLinks(site: SiteConfig, rootDomain: string): SiteCatalogLinks {
  if (isExternalSite(site)) {
    const origin = site.externalUrl.replace(/\/$/, '')
    return {
      external: true,
      url: `${origin}/`,
      openapiUrl: `${origin}/openapi.json`,
      llmsUrl: `${origin}/llms.txt`,
      // The official docs publish one Markdown export, not a separate llms-full.txt.
      llmsFullUrl: `${origin}/llms.txt`,
      markdownIndexUrl: null,
    }
  }

  const origin = `https://${site.subdomain}.${rootDomain}`
  return {
    external: false,
    url: origin,
    openapiUrl: `${origin}/openapi.json`,
    llmsUrl: `${origin}/llms.txt`,
    llmsFullUrl: `${origin}/llms-full.txt`,
    markdownIndexUrl: `${origin}/index.md`,
  }
}

/**
 * Destination for any request to an external site's subdomain.
 * HTML and unknown paths go to the docs home. Machine files that exist
 * on the official host keep their equivalent URL.
 * Keep in sync with the nginx maps in docker/nginx.conf.
 */
export function externalRedirectTarget(site: Extract<SiteConfig, { mode: 'external' }>, pathname: string): string {
  const origin = site.externalUrl.replace(/\/$/, '')
  const path = (pathname.split('?')[0] || '/').replace(/\/+$/, '') || '/'

  if (path === '/openapi.json') {
    return `${origin}/openapi.json`
  }
  if (path === '/llms.txt' || path === '/llms-full.txt' || path === '/index.md') {
    return `${origin}/llms.txt`
  }
  return `${origin}/`
}
