<script setup lang="ts">
import type { SiteConfig } from '~~/shared/types/site'

const props = defineProps<{
  site: SiteConfig
  spec: Record<string, any>
}>()

const { surround } = useDocsNavigation(
  () => props.site,
  () => props.spec,
)

const prev = computed(() => surround.value[0])
const next = computed(() => surround.value[1])
const hasSurround = computed(() => Boolean(prev.value || next.value))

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
</script>

<template>
  <nav
    v-if="hasSurround"
    aria-label="Navegación entre páginas"
    class="vp-raw mt-12 border-t border-default pt-8"
  >
    <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-6">
      <ULink
        v-if="prev"
        :to="prev.to"
        raw
        class="group block rounded-lg border border-default px-5 py-4 transition-colors hover:bg-elevated/50 focus-visible:outline-primary"
      >
        <div class="mb-2.5 flex items-center gap-2">
          <span class="inline-flex items-center rounded-full bg-elevated p-1.5 ring ring-accented transition group-hover:bg-primary/10 group-hover:ring-primary/50">
            <UIcon
              name="i-lucide-arrow-left"
              class="size-4 shrink-0 text-highlighted transition-[color,translate] group-hover:-translate-x-0.5 group-hover:text-primary"
            />
          </span>
          <span class="text-xs font-medium text-muted">Anterior</span>
        </div>

        <p class="flex items-center gap-2 truncate text-[15px] font-medium text-highlighted">
          <UBadge
            v-if="prev.method"
            :color="methodColor(prev.method)"
            variant="subtle"
            size="xs"
            class="shrink-0 font-mono"
          >
            {{ prev.method }}
          </UBadge>
          <span class="truncate">{{ prev.title }}</span>
        </p>

        <p class="mt-0.5 truncate text-sm text-muted">
          {{ prev.description }}
        </p>
      </ULink>
      <span v-else class="hidden sm:block" aria-hidden="true" />

      <ULink
        v-if="next"
        :to="next.to"
        raw
        class="group block rounded-lg border border-default px-5 py-4 text-right transition-colors hover:bg-elevated/50 focus-visible:outline-primary"
      >
        <div class="mb-2.5 flex items-center justify-end gap-2">
          <span class="text-xs font-medium text-muted">Siguiente</span>
          <span class="inline-flex items-center rounded-full bg-elevated p-1.5 ring ring-accented transition group-hover:bg-primary/10 group-hover:ring-primary/50">
            <UIcon
              name="i-lucide-arrow-right"
              class="size-4 shrink-0 text-highlighted transition-[color,translate] group-hover:translate-x-0.5 group-hover:text-primary"
            />
          </span>
        </div>

        <p class="flex items-center justify-end gap-2 truncate text-[15px] font-medium text-highlighted">
          <UBadge
            v-if="next.method"
            :color="methodColor(next.method)"
            variant="subtle"
            size="xs"
            class="shrink-0 font-mono"
          >
            {{ next.method }}
          </UBadge>
          <span class="truncate">{{ next.title }}</span>
        </p>

        <p class="mt-0.5 truncate text-sm text-muted">
          {{ next.description }}
        </p>
      </ULink>
      <span v-else class="hidden sm:block" aria-hidden="true" />
    </div>
  </nav>
</template>
