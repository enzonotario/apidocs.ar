<script setup lang="ts">
import type { SiteConfig } from '~~/shared/types/site'
import { sites } from '~~/shared/sites/registry'

const { isPortal, getSiteEntryHref } = useTenant()

if (!isPortal.value) {
  throw createError({ statusCode: 404, statusMessage: 'Page not found' })
}

const grouped = computed(() => {
  const acc: Record<string, SiteConfig[]> = {}
  for (const site of sites) {
    for (const tag of site.tags) {
      acc[tag] ??= []
      acc[tag].push(site)
    }
  }
  return Object.entries(acc)
})

useSeoMeta({
  title: 'Lista de APIs | apidocs.ar',
  description: 'Listado completo de documentaciones de APIs públicas disponibles en apidocs.ar.',
})
</script>

<template>
  <div class="mx-auto max-w-3xl space-y-8">
    <div class="space-y-2">
      <h1 class="text-3xl font-bold tracking-tight">
        apidocs.ar
      </h1>
      <p class="text-[var(--vp-c-text-2,#67676c)]">
        Lista de documentaciones de APIs públicas.
      </p>
    </div>

    <section v-for="[tag, items] in grouped" :key="tag" class="space-y-2">
      <h2 class="text-xl font-semibold">
        {{ tag }}
      </h2>
      <ul class="list-disc space-y-1 pl-6">
        <li v-for="site in items" :key="site.subdomain">
          <a
            :href="getSiteEntryHref(site)"
            :target="site.mode === 'external' ? '_blank' : undefined"
            :rel="site.mode === 'external' ? 'noopener noreferrer' : undefined"
            class="text-[var(--vp-c-brand-1,#3451b2)] hover:underline"
          >
            {{ site.name }} — {{ site.description }}
          </a>
          <span v-if="site.mode === 'external'" class="text-[var(--vp-c-text-2,#67676c)]"> (documentación externa)</span>
        </li>
      </ul>
    </section>
  </div>
</template>
