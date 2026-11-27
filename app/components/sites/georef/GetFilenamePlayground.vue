<script setup lang="ts">
const filenames = [
  'provincias.csv', 'provincias.json', 'provincias.geojson', 'provincias.ndjson',
  'departamentos.csv', 'departamentos.json', 'departamentos.geojson', 'departamentos.ndjson',
  'municipios.csv', 'municipios.json', 'municipios.geojson', 'municipios.ndjson',
  'localidades.csv', 'localidades.json', 'localidades.geojson', 'localidades.ndjson',
  'localidades_censales.csv', 'localidades_censales.json', 'localidades_censales.geojson', 'localidades_censales.ndjson',
  'asentamientos.csv', 'asentamientos.json', 'asentamientos.geojson', 'asentamientos.ndjson',
  'calles.csv', 'calles.json', 'calles.geojson', 'calles.ndjson',
  'cuadras.csv', 'cuadras.json', 'cuadras.geojson', 'cuadras.ndjson',
]

const selectedFilename = ref(filenames[0])
const downloadUrl = computed(() => `https://apis.datos.gob.ar/georef/api/${selectedFilename.value}`)

function downloadFile() {
  if (!selectedFilename.value) return
  window.open(downloadUrl.value, '_blank')
}
</script>

<template>
  <UCard variant="subtle">
    <div class="flex flex-col gap-4">
      <UFormField label="Archivo">
        <USelect
          v-model="selectedFilename"
          :items="filenames"
          class="w-full"
        />
      </UFormField>

      <div class="rounded-md border border-default bg-default/50 p-3 text-xs">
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
