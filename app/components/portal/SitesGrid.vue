<script setup lang="ts">
import type { SiteConfig } from '~~/shared/types/site'
import { sites } from '~~/shared/sites/registry'

const { getSiteEntryHref } = useTenant()
const searchOpen = useState('global-search-open', () => false)

const sections = computed(() => {
  const grouped: Record<string, SiteConfig[]> = {}

  for (const site of sites) {
    for (const tag of site.tags) {
      if (!grouped[tag]) {
        grouped[tag] = []
      }
      grouped[tag].push(site)
    }
  }

  return Object.entries(grouped).map(([tag, items]) => ({
    tag,
    sites: items,
  }))
})
</script>

<template>
  <div class="space-y-12 py-8">
    <div class="space-y-3 text-center">
      <h1 class="text-4xl font-bold tracking-tight md:text-5xl lg:text-6xl">
        apidocs.ar
      </h1>
      <p class="text-lg text-[var(--vp-c-text-2,#67676c)] sm:text-xl">
        Documentaciones de APIs públicas
      </p>
      <div class="pt-3 flex justify-center">
        <UButton
          color="neutral"
          variant="outline"
          size="lg"
          icon="i-lucide-search"
          class="w-full max-w-md justify-between"
          @click="searchOpen = true"
        >
          <span class="truncate font-normal text-muted">Buscar APIs, endpoints, paths...</span>
          <span class="hidden sm:inline-flex items-center gap-0.5">
            <UKbd size="sm" value="meta" />
            <UKbd size="sm" value="K" />
          </span>
        </UButton>
      </div>
    </div>

    <section
      v-for="section in sections"
      :key="section.tag"
      class="space-y-4"
    >
      <h2 class="text-center text-2xl font-semibold">
        {{ section.tag }}
      </h2>

      <div class="apidocs-sites-grid">
        <a
          v-for="site in section.sites"
          :key="site.subdomain"
          :href="getSiteEntryHref(site)"
          :target="site.mode === 'external' ? '_blank' : undefined"
          :rel="site.mode === 'external' ? 'noopener noreferrer' : undefined"
          :aria-label="site.mode === 'external' ? `Documentación externa de ${site.name}` : `Ver documentación de ${site.name}`"
          class="flex no-underline"
        >
          <div class="flex-1 space-y-3 rounded-lg border border-[var(--vp-c-divider,#e2e2e3)] bg-[var(--vp-c-bg-soft,#f6f6f7)]/40 p-5 text-center transition-colors hover:border-[var(--vp-c-brand-1,#3451b2)]">
            <h3 class="text-lg font-semibold text-[var(--vp-c-brand-1,#3451b2)]">
              {{ site.name }}
            </h3>
            <p class="text-sm text-[var(--vp-c-text-2,#67676c)]">
              {{ site.description }}
            </p>
            <p
              v-if="site.mode === 'external'"
              class="text-xs font-medium text-[var(--vp-c-brand-1,#3451b2)]"
            >
              Documentación externa ↗
            </p>
          </div>
        </a>
      </div>
    </section>
  </div>
</template>
