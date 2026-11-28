<script setup lang="ts">
import { getOperationExample } from '~/sites/extensions'

const props = defineProps<{
  subdomain: string
  operationId: string
}>()

const entry = computed(() => getOperationExample(props.subdomain, props.operationId))
</script>

<template>
  <section
    v-if="entry"
    class="vp-raw apidocs-example-root mt-8 border-t border-[var(--vp-c-divider,#e2e2e3)] pt-6"
  >
    <h2 class="mb-4 text-xl font-semibold tracking-tight text-[var(--vp-c-text-1,#3c3c43)]">
      Ejemplos de uso
    </h2>

    <ClientOnly>
      <Suspense>
        <component
          :is="entry.component"
          :operation-id="operationId"
          v-bind="entry.props"
        />
        <template #fallback>
          <ExamplesExampleLoading />
        </template>
      </Suspense>

      <template #fallback>
        <ExamplesExampleLoading />
      </template>
    </ClientOnly>
  </section>
</template>
