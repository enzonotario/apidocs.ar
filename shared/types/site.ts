export type SiteMode = 'single-page' | 'multi-page' | 'external'

export type SidebarStrategy = 'default' | 'georef'

interface SiteConfigBase {
  subdomain: string
  name: string
  description: string
  tags: string[]
  oaspec?: {
    groupByTags?: boolean
  }
  sidebar?: SidebarStrategy
}

export interface HostedSiteConfig extends SiteConfigBase {
  mode: 'single-page' | 'multi-page'
  specFile: string
}

export interface ExternalSiteConfig extends SiteConfigBase {
  mode: 'external'
  externalUrl: string
}

export type SiteConfig = HostedSiteConfig | ExternalSiteConfig

export type TenantContext
  = | { kind: 'portal' }
    | { kind: 'docs', site: SiteConfig }
