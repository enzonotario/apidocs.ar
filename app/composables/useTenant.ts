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

  function getSiteHref(subdomain: string): string {
    const querySite = route.query.__site
    if (typeof querySite === 'string' && config.public.allowQueryOverride) {
      return `/?__site=${encodeURIComponent(subdomain)}`
    }
    if (import.meta.client && window.location.hostname.endsWith('localhost')) {
      const port = window.location.port ? `:${window.location.port}` : ''
      return `${window.location.protocol}//${subdomain}.localhost${port}`
    }
    return `https://${subdomain}.${config.public.rootDomain}`
  }

  function getPortalHref(): string {
    const querySite = route.query.__site
    if (typeof querySite === 'string' && config.public.allowQueryOverride) {
      return '/?__site=portal'
    }
    if (import.meta.client && window.location.hostname.endsWith('localhost')) {
      const port = window.location.port ? `:${window.location.port}` : ''
      return `${window.location.protocol}//localhost${port}`
    }
    return `https://${config.public.rootDomain}`
  }

  return {
    tenant,
    isPortal,
    isDocs,
    currentSite,
    getSiteHref,
    getPortalHref,
  }
}
