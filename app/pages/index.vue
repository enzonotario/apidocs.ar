<script setup lang="ts">
const { isPortal, currentSite } = useTenant()
const { data: spec } = await useSiteSpec()
const config = useRuntimeConfig()

useSeoMeta({
  title: () => (currentSite.value ? `${currentSite.value.name} API Docs | apidocs.ar` : 'apidocs.ar — API Docs de APIs públicas de Argentina'),
  description: () => currentSite.value?.description || 'Documentaciones de APIs públicas de Argentina a partir de especificaciones OpenAPI, con REST API y soporte para agentes.',
  ogTitle: () => (currentSite.value ? `${currentSite.value.name} API Docs | apidocs.ar` : 'apidocs.ar — API Docs de APIs públicas de Argentina'),
  ogDescription: () => currentSite.value?.description || 'Documentaciones de APIs públicas de Argentina',
  twitterTitle: () => (currentSite.value ? `${currentSite.value.name} API Docs | apidocs.ar` : 'apidocs.ar — API Docs de APIs públicas de Argentina'),
  twitterDescription: () => currentSite.value?.description || 'Documentaciones de APIs públicas de Argentina',
})

useHead({
  link: [
    {
      rel: 'canonical',
      href: () => (currentSite.value
        ? `https://${currentSite.value.subdomain}.${config.public.rootDomain}/`
        : `https://${config.public.rootDomain}/`),
    },
    {
      rel: 'alternate',
      type: 'text/markdown',
      title: 'LLMs Index',
      href: '/llms.txt',
    },
    {
      rel: 'describedby',
      type: 'application/openapi+json',
      title: 'OpenAPI Specification',
      href: '/openapi.json',
    },
  ],
  script: [
    {
      type: 'application/ld+json',
      innerHTML: () => JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'WebSite',
        'name': currentSite.value ? `${currentSite.value.name} — apidocs.ar` : 'apidocs.ar',
        'url': currentSite.value
          ? `https://${currentSite.value.subdomain}.${config.public.rootDomain}/`
          : `https://${config.public.rootDomain}/`,
        'description': currentSite.value?.description || 'Documentaciones de APIs públicas de Argentina a partir de especificaciones OpenAPI.',
        'sameAs': ['https://github.com/enzonotario/apidocs.ar'],
      }),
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
