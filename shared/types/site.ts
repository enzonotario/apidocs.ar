export type SiteMode = 'single-page' | 'multi-page'

export type SidebarStrategy = 'default' | 'georef'

export interface SiteConfig {
  subdomain: string
  name: string
  description: string
  tags: string[]
  mode: SiteMode
  specFile: string
  oaspec?: {
    groupByTags?: boolean
  }
  sidebar?: SidebarStrategy
}

export type TenantContext
  = | { kind: 'portal' }
    | { kind: 'docs', site: SiteConfig }
