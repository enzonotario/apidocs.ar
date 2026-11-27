<script setup lang="ts">
const { isPortal, currentSite } = useTenant()
const { data: spec } = await useSiteSpec()
const config = useRuntimeConfig()

useSeoMeta({
  title: () => (currentSite.value ? `${currentSite.value.name} | apidocs.ar` : 'apidocs.ar — Documentaciones de APIs públicas'),
  description: () => currentSite.value?.description || 'Documentaciones de APIs públicas de Argentina a partir de especificaciones OpenAPI.',
  ogTitle: () => (currentSite.value ? `${currentSite.value.name} | apidocs.ar` : 'apidocs.ar'),
  ogDescription: () => currentSite.value?.description || 'Documentaciones de APIs públicas',
  twitterTitle: () => (currentSite.value ? `${currentSite.value.name} | apidocs.ar` : 'apidocs.ar'),
  twitterDescription: () => currentSite.value?.description || 'Documentaciones de APIs públicas',
})

useHead({
  link: [
    {
      rel: 'canonical',
      href: () => (currentSite.value
        ? `https://${currentSite.value.subdomain}.${config.public.rootDomain}/`
        : `https://${config.public.rootDomain}/`),
    },
  ],
})
</script>

<template>
  <!-- Portal principal (apidocs.ar) -->
  <div v-if="isPortal" class="space-y-12">
    <PortalSitesGrid />

    <section class="mx-auto max-w-3xl border-t border-[var(--vp-c-divider,#e2e2e3)] pt-10">
      <h2 class="text-2xl font-semibold">
        Proponer nuevas APIs
      </h2>
      <p class="mt-2 text-sm text-[var(--vp-c-text-2,#67676c)]">
        Si querés proponer nuevas APIs para ser documentadas, dejá un comentario indicando el nombre, descripción breve y URL del OpenAPI o documentación oficial.
      </p>
      <ClientOnly>
        <PortalUtterancesComments />
      </ClientOnly>
    </section>
  </div>

  <!-- Docs de un subdominio -->
  <div v-else-if="currentSite && spec">
    <OASpec
      v-if="currentSite.mode === 'single-page'"
      :spec="spec"
      :group-by-tags="currentSite.oaspec?.groupByTags ?? true"
    >
      <template #footer="footer">
        <ExamplesSiteOperationExamples
          v-if="footer?.operationId"
          :subdomain="currentSite.subdomain"
          :operation-id="footer.operationId"
        />
      </template>
    </OASpec>
    <OAIntroduction
      v-else
      :spec="spec"
    />
  </div>
</template>
