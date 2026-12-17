import type { SiteConfig, TenantContext } from '~~/shared/types/site'

export function useTenant() {
  const tenant = useState<TenantContext>('tenant', () => ({ kind: 'portal' }))
  const config = useRuntimeConfig()
  const route = useRoute()

  const isPortal = computed(() => tenant.value.kind === 'portal')
  const isDocs = computed(() => tenant.value.kind === 'docs')
  const currentSite = computed<SiteConfig | null>(() =>
    tenant.value.kind === 'docs' ? tenant.value.site : null,
  )

  function getSiteEntryHref(site: SiteConfig): string {
    if (site.mode === 'external') {
      return site.externalUrl
    }
    return getSiteHref(site.subdomain)
  }

  function getSiteHref(subdomain: string): string {
    const querySite = route.query.__site
    if (typeof querySite === 'string' && config.public.allowQueryOverride) {
      return `/?__site=${encodeURIComponent(subdomain)}`
    }
    if (import.meta.client) {
      const { hostname, port, protocol } = window.location
      const portSuffix = port ? `:${port}` : ''
      if (hostname === 'localhost' || hostname.endsWith('.localhost')) {
        return `${protocol}//${subdomain}.localhost${portSuffix}`
      }
      if (hostname === 'lvh.me' || hostname.endsWith('.lvh.me')) {
        return `${protocol}//${subdomain}.lvh.me${portSuffix}`
      }
      if (hostname === 'staging.apidocs.ar' || hostname.endsWith('.staging.apidocs.ar')) {
        return `${protocol}//${subdomain}.staging.apidocs.ar${portSuffix}`
      }
    }
    return `https://${subdomain}.${config.public.rootDomain}`
  }

  function getPortalHref(): string {
    const querySite = route.query.__site
    if (typeof querySite === 'string' && config.public.allowQueryOverride) {
      return '/?__site=portal'
    }
    if (import.meta.client) {
      const { hostname, port, protocol } = window.location
      const portSuffix = port ? `:${port}` : ''
      if (hostname === 'localhost' || hostname.endsWith('.localhost')) {
        return `${protocol}//localhost${portSuffix}`
      }
      if (hostname === 'lvh.me' || hostname.endsWith('.lvh.me')) {
        return `${protocol}//lvh.me${portSuffix}`
      }
      if (hostname === 'staging.apidocs.ar' || hostname.endsWith('.staging.apidocs.ar')) {
        return `${protocol}//staging.apidocs.ar${portSuffix}`
      }
    }
    return `https://${config.public.rootDomain}`
  }

  return {
    tenant,
    isPortal,
    isDocs,
    currentSite,
    getSiteHref,
    getSiteEntryHref,
    getPortalHref,
  }
}
