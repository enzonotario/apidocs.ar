<script setup lang="ts">
import { useOpenapi } from 'v-openapi'

defineProps<{
  operationId: string
}>()

const openapi = useOpenapi()

const op = openapi.getOperation('dump_catalogo')
const catalogs: string[] = op?.parameters?.find((p: any) => p.name === 'catalog_id')?.schema?.enum ?? []
const filenames: string[] = op?.parameters?.find((p: any) => p.name === 'filename')?.schema?.enum ?? []

const selectedCatalog = ref(catalogs[0] ?? '')
const selectedFilename = ref(filenames[0] ?? '')
const downloadUrl = computed(() => `https://apis.datos.gob.ar/series/api/dump/${selectedCatalog.value}/${selectedFilename.value}`)

function downloadFile() {
  if (!selectedCatalog.value || !selectedFilename.value) return
  window.open(downloadUrl.value, '_blank')
}
</script>

<template>
  <UCard variant="subtle">
    <div class="flex flex-col gap-4">
      <UFormField label="Catálogo">
        <USelect
          v-model="selectedCatalog"
          :items="catalogs"
          class="w-full"
        />
      </UFormField>

      <UFormField label="Archivo">
        <USelect
          v-model="selectedFilename"
          :items="filenames"
          class="w-full"
        />
      </UFormField>

      <div v-if="selectedCatalog && selectedFilename" class="rounded-md border border-default bg-default/50 p-3 text-xs">
        <span class="font-semibold">URL:</span>
        <code class="ml-1 select-all break-all">{{ downloadUrl }}</code>
      </div>

      <UButton
        label="Descargar"
        icon="i-lucide-download"
        block
        @click="downloadFile"
      />
    </div>
  </UCard>
</template>
