<script setup lang="ts">
import { getOperationPlayground } from '~/sites/extensions'

const props = defineProps<{
  subdomain: string
  operationId: string
}>()

const entry = computed(() => getOperationPlayground(props.subdomain, props.operationId))
</script>

<template>
  <div v-if="entry" class="vp-raw apidocs-example-root">
    <ClientOnly>
      <Suspense>
        <component
          :is="entry.component"
          :operation-id="operationId"
          v-bind="entry.props"
        />
        <template #fallback>
          <ExamplesExampleLoading label="Cargando playground..." />
        </template>
      </Suspense>
      <template #fallback>
        <ExamplesExampleLoading label="Cargando playground..." />
      </template>
    </ClientOnly>
  </div>
</template>
