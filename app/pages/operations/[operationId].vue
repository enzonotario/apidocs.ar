<script setup lang="ts">
import { getOperationCodeSample, getOperationExample, getOperationPlayground } from '~/sites/extensions'

const { currentSite } = useTenant()
const { data: spec } = await useSiteSpec()
const route = useRoute()
const config = useRuntimeConfig()

if (!currentSite.value || currentSite.value.mode !== 'multi-page') {
  throw createError({ statusCode: 404, statusMessage: 'Operation page not found' })
}

const operationId = computed(() => String(route.params.operationId || ''))
const subdomain = computed(() => currentSite.value?.subdomain ?? '')

const hasCustomPlayground = computed(() => Boolean(getOperationPlayground(subdomain.value, operationId.value)))
const hasCustomExamples = computed(() => Boolean(getOperationExample(subdomain.value, operationId.value)))
const customCodeSample = computed(() => getOperationCodeSample(subdomain.value, operationId.value))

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
    >
      <template v-if="hasCustomPlayground" #playground>
        <h2>Playground</h2>
        <ExamplesSiteOperationPlayground
          :subdomain="subdomain"
          :operation-id="operationId"
        />
      </template>

      <template v-if="customCodeSample" #code-samples>
        <h2>Ejemplos</h2>
        <pre class="rounded-md bg-[var(--vp-c-bg-soft,#f6f6f7)] p-3 text-sm overflow-x-auto"><code>{{ customCodeSample }}</code></pre>
      </template>

      <template v-if="hasCustomExamples" #footer>
        <ExamplesSiteOperationExamples
          :subdomain="subdomain"
          :operation-id="operationId"
        />
      </template>
    </OAOperation>
  </div>
</template>
