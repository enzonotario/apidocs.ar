<script setup>
import { ref } from 'vue'

const lat = ref(-32.8551545)
const lon = ref(-60.697636)
const ubicacion = ref(null)
const loading = ref(false)
const error = ref(null)

async function fetchUbicacion() {
  loading.value = true
  error.value = null
  try {
    const url = `https://apis.datos.gob.ar/georef/api/ubicacion?lat=${lat.value}&lon=${lon.value}&aplanar=true&campos=completo&formato=json`
    const response = await fetch(url)
    if (!response.ok) throw new Error(`HTTP ${response.status}`)
    const data = await response.json()
    ubicacion.value = data.ubicacion
  }
  catch (err) {
    error.value = err.message
  }
  finally {
    loading.value = false
  }
}

fetchUbicacion()
</script>

<template>
  <div class="space-y-4">
    <ExamplesExampleToolbar :sticky="false">
      <div class="grid grid-cols-1 gap-3 sm:grid-cols-3 sm:items-end">
        <UFormField label="Latitud">
          <UInput v-model.number="lat" type="number" step="0.000001" class="w-full" />
        </UFormField>
        <UFormField label="Longitud">
          <UInput v-model.number="lon" type="number" step="0.000001" class="w-full" />
        </UFormField>
        <UButton label="Buscar" icon="i-lucide-map-pin" :loading="loading" block @click="fetchUbicacion" />
      </div>
    </ExamplesExampleToolbar>

    <ExamplesExampleLoading v-if="loading" />
    <ExamplesExampleError v-else-if="error" :message="error" @retry="fetchUbicacion" />

    <ExamplesExampleKeyValueCard
      v-else-if="ubicacion"
      title="Ubicación georreferenciada"
      :items="[
        { label: 'Provincia', value: ubicacion.provincia_nombre, badge: true },
        { label: 'Provincia ID', value: ubicacion.provincia_id, mono: true },
        { label: 'Provincia Fuente', value: ubicacion.provincia_fuente },
        { label: 'Departamento', value: ubicacion.departamento_nombre },
        { label: 'Departamento ID', value: ubicacion.departamento_id, mono: true },
        { label: 'Departamento Fuente', value: ubicacion.departamento_fuente },
        { label: 'Municipio', value: ubicacion.municipio_nombre },
        { label: 'Municipio ID', value: ubicacion.municipio_id, mono: true },
        { label: 'Municipio Fuente', value: ubicacion.municipio_fuente },
        { label: 'Latitud', value: ubicacion.lat, mono: true },
        { label: 'Longitud', value: ubicacion.lon, mono: true },
      ]"
    />
    <ExamplesExampleEmpty v-else message="No hay datos para la ubicación actual." />
  </div>
</template>
