<script setup lang="ts">
import type { CommandPaletteGroup, CommandPaletteItem } from '@nuxt/ui'
import type { SearchIndexOperation, SearchIndexPayload } from '~~/server/routes/search-index.json.get'

interface SearchCommandItem extends CommandPaletteItem {
  method?: string
  keywords?: string
}

const { currentSite, isPortal, getSiteHref, getPortalHref } = useTenant()
const route = useRoute()

const open = useState('global-search-open', () => false)
const searchTerm = ref('')
const loading = ref(false)
const indexData = ref<SearchIndexPayload | null>(null)
const loadError = ref<string | null>(null)

async function ensureIndexLoaded() {
  if (indexData.value || loading.value) return
  loading.value = true
  loadError.value = null
  try {
    indexData.value = await $fetch<SearchIndexPayload>('/search-index.json')
  }
  catch (e: any) {
    loadError.value = e?.message || 'No se pudo cargar el índice de búsqueda'
  }
  finally {
    loading.value = false
  }
}

watch(open, (isOpen) => {
  if (isOpen) {
    ensureIndexLoaded()
  }
  else {
    searchTerm.value = ''
  }
})

function onKeydown(e: KeyboardEvent) {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault()
    open.value = !open.value
    return
  }
  if (e.key === '/' && !open.value) {
    const tag = (e.target as HTMLElement | null)?.tagName?.toLowerCase()
    const isEditable = tag === 'input' || tag === 'textarea' || tag === 'select' || (e.target as HTMLElement | null)?.isContentEditable
    if (!isEditable) {
      e.preventDefault()
      open.value = true
    }
  }
}

onMounted(() => {
  window.addEventListener('keydown', onKeydown)
})

onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKeydown)
})

function methodColor(method?: string) {
  switch (method) {
    case 'GET': return 'success' as const
    case 'POST': return 'info' as const
    case 'PUT':
    case 'PATCH': return 'warning' as const
    case 'DELETE': return 'error' as const
    default: return 'neutral' as const
  }
}

function goToSite(subdomain: string, path = '/') {
  open.value = false
  const querySite = route.query.__site

  if (currentSite.value?.subdomain === subdomain) {
    if (typeof querySite === 'string') {
      navigateTo({ path, query: { __site: querySite } })
    }
    else {
      navigateTo(path)
    }
    return
  }

  if (typeof querySite === 'string') {
    navigateTo({ path, query: { __site: subdomain } })
    return
  }

  const base = getSiteHref(subdomain).replace(/\/$/, '')
  window.location.href = `${base}${path === '/' ? '' : path}`
}

function goToExternal(url: string) {
  open.value = false
  window.location.assign(url)
}

function goToPortal(path = '/') {
  open.value = false
  if (isPortal.value) {
    navigateTo(path)
    return
  }
  const base = getPortalHref().replace(/\/$/, '')
  window.location.href = `${base}${path === '/' ? '' : path}`
}

function toOperationItem(op: SearchIndexOperation, includeSiteInSuffix: boolean): SearchCommandItem {
  const opPath = `/operations/${encodeURIComponent(op.operationId)}`
  return {
    id: `${op.subdomain}:${op.operationId}`,
    label: op.summary,
    suffix: includeSiteInSuffix ? `${op.siteName} · ${op.path}` : op.path,
    method: op.method,
    slot: 'endpoint' as const,
    keywords: `${op.method} ${op.path} ${op.siteName} ${op.subdomain} ${op.tags.join(' ')}`,
    onSelect: () => goToSite(op.subdomain, opPath),
  }
}

const groups = computed<CommandPaletteGroup<SearchCommandItem>[]>(() => {
  const data = indexData.value
  const result: CommandPaletteGroup<SearchCommandItem>[] = []
  const activeSubdomain = currentSite.value?.subdomain

  if (data) {
    if (activeSubdomain) {
      const currentOps = data.operations
        .filter(op => op.subdomain === activeSubdomain)
        .map(op => toOperationItem(op, false))

      if (currentOps.length > 0) {
        result.push({
          id: 'current-site-ops',
          label: `En ${currentSite.value?.name}`,
          items: currentOps,
        })
      }
    }

    result.push({
      id: 'sites',
      label: 'Documentaciones de APIs',
      items: data.sites.map(s => ({
        id: `site:${s.subdomain}`,
        label: s.name,
        suffix: s.externalUrl
          ? `${s.description} · Documentación externa`
          : `${s.description} · ${s.operationsCount} endpoints`,
        icon: s.externalUrl ? 'i-lucide-external-link' : 'i-lucide-book-open',
        keywords: `${s.subdomain} ${s.description} ${s.tags.join(' ')}`,
        onSelect: () => s.externalUrl ? goToExternal(s.externalUrl) : goToSite(s.subdomain, '/'),
      })),
    })

    const otherOps = (activeSubdomain
      ? data.operations.filter(op => op.subdomain !== activeSubdomain)
      : data.operations
    ).map(op => toOperationItem(op, true))

    result.push({
      id: 'all-ops',
      label: activeSubdomain ? 'Endpoints en otras APIs' : 'Endpoints',
      items: otherOps,
    })
  }

  result.push({
    id: 'resources',
    label: 'Recursos',
    items: [
      {
        id: 'res:portal',
        label: 'Portal apidocs.ar',
        suffix: 'Ver todas las APIs públicas de Argentina',
        icon: 'i-lucide-house',
        keywords: 'inicio home portal catalogo',
        onSelect: () => goToPortal('/'),
      },
      {
        id: 'res:llms',
        label: 'Índice para LLMs (llms.txt)',
        suffix: '/llms.txt',
        icon: 'i-lucide-bot',
        keywords: 'llm ai markdown agentes llms.txt',
        onSelect: () => {
          open.value = false
          window.open('/llms.txt', '_blank', 'noopener')
        },
      },
      {
        id: 'res:openapi',
        label: 'Especificación OpenAPI JSON',
        suffix: '/openapi.json',
        icon: 'i-lucide-file-json',
        keywords: 'openapi swagger json spec',
        onSelect: () => {
          open.value = false
          window.open('/openapi.json', '_blank', 'noopener')
        },
      },
      {
        id: 'res:proponer',
        label: 'Proponer una nueva API',
        suffix: 'apidocs.ar/proponer-api',
        icon: 'i-lucide-plus-circle',
        keywords: 'proponer sugerir contribuir nueva api',
        onSelect: () => goToPortal('/proponer-api'),
      },
    ],
  })

  return result
})
</script>

<template>
  <UButton
    color="neutral"
    variant="outline"
    size="sm"
    icon="i-lucide-search"
    aria-label="Buscar documentaciones y endpoints"
    class="gap-2"
    @click="open = true"
  >
    <span class="hidden sm:inline text-muted font-normal">Buscar...</span>
    <span class="hidden md:inline-flex items-center gap-0.5">
      <UKbd size="sm" value="meta" />
      <UKbd size="sm" value="K" />
    </span>
  </UButton>

  <UModal
    v-model:open="open"
    title="Buscar en apidocs.ar"
    description="Buscá APIs documentadas, endpoints y recursos"
    :ui="{ content: 'sm:max-w-2xl p-0 overflow-hidden' }"
  >
    <template #content>
      <UCommandPalette
        v-model:search-term="searchTerm"
        :groups="groups"
        :loading="loading"
        preserve-group-order
        placeholder="Buscar APIs, endpoints, paths (ej. dólar, provincias, /live/mep)..."
        :fuse="{
          fuseOptions: {
            keys: [
              { name: 'label', weight: 2 },
              { name: 'suffix', weight: 1 },
              { name: 'keywords', weight: 0.7 },
            ],
            threshold: 0.35,
            ignoreLocation: true,
          },
          resultLimit: 60,
        }"
        close
        class="h-[28rem]"
        @update:open="open = $event"
      >
        <template #endpoint-leading="{ item }">
          <UBadge
            v-if="item.method"
            :color="methodColor(item.method)"
            variant="subtle"
            size="xs"
            class="w-12 justify-center font-mono"
          >
            {{ item.method }}
          </UBadge>
        </template>

        <template #empty>
          <div class="py-10 text-center text-sm text-muted">
            <template v-if="loadError">
              {{ loadError }}
            </template>
            <template v-else-if="loading">
              Cargando índice de búsqueda...
            </template>
            <template v-else>
              No se encontraron resultados para "{{ searchTerm }}".
            </template>
          </div>
        </template>
      </UCommandPalette>
    </template>
  </UModal>
</template>
