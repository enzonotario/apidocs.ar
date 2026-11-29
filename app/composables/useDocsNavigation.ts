import type { SidebarItem } from 'v-openapi'
import type { SiteConfig } from '~~/shared/types/site'
import { createOpenApiSpec, useSidebar } from 'v-openapi'

export interface DocsNavPage {
  path: string
  to: string | { path: string, query: Record<string, string> }
  title: string
  description: string
  method?: string
}

function extractSidebarMeta(rawText?: string): { title: string, method?: string } {
  if (!rawText) return { title: '' }
  const methodMatch = rawText.match(/OAMethodBadge[^>]*>\s*([A-Z]+)\s*</i)
    ?? rawText.match(/>\s*(GET|POST|PUT|PATCH|DELETE|HEAD|OPTIONS)\s*</i)
  const method = methodMatch?.[1]?.toUpperCase()
  const withoutMethod = method
    ? rawText.replace(/<span[^>]*OAMethodBadge[^>]*>[\s\S]*?<\/span>/i, '')
    : rawText
  const plain = withoutMethod
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
  return {
    title: plain || rawText.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim(),
    method,
  }
}

export function buildSidebarGroups(site: SiteConfig, spec: Record<string, any>): SidebarItem[] {
  const sidebar = useSidebar({
    spec: spec as any,
    linkPrefix: '/operations/',
  })

  if (site.sidebar === 'georef') {
    const openapi = createOpenApiSpec({ spec: spec as any })
    const tags = openapi.getOperationsTags() ?? []

    const regularGroups = tags
      .filter(tag => !tag.startsWith('Búsquedas masivas / '))
      .map(tag => ({
        ...sidebar.generateSidebarGroup({ tag }),
        text: tag,
      }))

    const bulkGroups = tags
      .filter(tag => tag.startsWith('Búsquedas masivas / '))
      .map(tag => ({
        ...sidebar.generateSidebarGroup({ tag }),
        text: tag.substring(tag.indexOf('/') + 1).trim(),
      }))

    const result: SidebarItem[] = [...regularGroups]
    if (bulkGroups.length > 0) {
      result.push({
        text: 'Búsquedas masivas',
        collapsed: true,
        items: bulkGroups,
      })
    }
    return result
  }

  return sidebar.generateSidebarGroups()
}

export function useDocsNavigation(
  site: MaybeRefOrGetter<SiteConfig | null | undefined>,
  spec: MaybeRefOrGetter<Record<string, any> | null | undefined>,
) {
  const route = useRoute()

  const groups = computed<SidebarItem[]>(() => {
    const s = toValue(site)
    const sp = toValue(spec)
    if (!s || !sp) return []
    return buildSidebarGroups(s, sp)
  })

  function buildLink(path: string) {
    const querySite = route.query.__site
    if (typeof querySite === 'string') {
      return { path, query: { __site: querySite } }
    }
    return path
  }

  const flatPages = computed<DocsNavPage[]>(() => {
    const s = toValue(site)
    const pages: DocsNavPage[] = [
      {
        path: '/',
        to: buildLink('/'),
        title: 'Introducción',
        description: s?.name || 'Inicio de la documentación',
      },
    ]

    function collect(items: SidebarItem[], groupLabel: string) {
      for (const item of items) {
        if (item.items && item.items.length > 0) {
          const nextLabel = item.text ? `${groupLabel ? `${groupLabel} · ` : ''}${item.text}` : groupLabel
          collect(item.items, nextLabel)
        }
        else if (item.link) {
          const { title, method } = extractSidebarMeta(item.text)
          pages.push({
            path: item.link,
            to: buildLink(item.link),
            title: title || item.link,
            description: groupLabel || 'Operación',
            method,
          })
        }
      }
    }

    for (const group of groups.value) {
      collect(group.items ?? [], group.text ?? '')
    }

    return pages
  })

  const surround = computed<[DocsNavPage | undefined, DocsNavPage | undefined]>(() => {
    const list = flatPages.value
    const currentPath = decodeURIComponent(route.path)
    const idx = list.findIndex(p => p.path === route.path || decodeURIComponent(p.path) === currentPath)
    if (idx === -1) return [undefined, undefined]
    return [
      idx > 0 ? list[idx - 1] : undefined,
      idx < list.length - 1 ? list[idx + 1] : undefined,
    ]
  })

  return {
    groups,
    flatPages,
    surround,
    buildLink,
  }
}
