<script setup lang="ts">
const { currentSite } = useTenant()
const { data: spec } = await useSiteSpec()
const route = useRoute()
const config = useRuntimeConfig()

if (!currentSite.value || currentSite.value.mode !== 'multi-page') {
  throw createError({ statusCode: 404, statusMessage: 'Operation page not found' })
}

const operationId = computed(() => String(route.params.operationId || ''))

const operationMeta = computed(() => {
  const paths = spec.value?.paths ?? {}
  for (const [path, methods] of Object.entries(paths)) {
    for (const [method, op] of Object.entries(methods as Record<string, any>)) {
      if (op && typeof op === 'object' && op.operationId === operationId.value) {
        return {
          path,
          method: method.toUpperCase(),
          summary: op.summary || op.operationId,
          description: op.description || currentSite.value?.description,
        }
      }
    }
  }
  return null
})

useSeoMeta({
  title: () => {
    const opTitle = operationMeta.value?.summary || operationId.value
    return `${opTitle} — ${currentSite.value?.name || 'apidocs.ar'}`
  },
  description: () => operationMeta.value?.description || currentSite.value?.description || '',
  ogTitle: () => `${operationMeta.value?.summary || operationId.value} — ${currentSite.value?.name || 'apidocs.ar'}`,
  ogDescription: () => operationMeta.value?.description || currentSite.value?.description || '',
})

useHead({
  link: [
    {
      rel: 'canonical',
      href: () => `https://${currentSite.value!.subdomain}.${config.public.rootDomain}/operations/${encodeURIComponent(operationId.value)}`,
    },
  ],
})
</script>

<template>
  <div v-if="spec">
    <OAOperation
      :key="operationId"
      :spec="spec"
      :operation-id="operationId"
    />
  </div>
</template>
