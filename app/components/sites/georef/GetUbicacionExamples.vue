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

    <div v-else-if="ubicacion">
      <h3>Ubicación</h3>
      <table>
        <tbody>
          <tr><th class="text-left">Provincia</th><td>{{ ubicacion.provincia_nombre }}</td></tr>
          <tr><th class="text-left">Provincia Fuente</th><td>{{ ubicacion.provincia_fuente }}</td></tr>
          <tr><th class="text-left">Provincia ID</th><td>{{ ubicacion.provincia_id }}</td></tr>
          <tr><th class="text-left">Departamento</th><td>{{ ubicacion.departamento_nombre }}</td></tr>
          <tr><th class="text-left">Departamento Fuente</th><td>{{ ubicacion.departamento_fuente }}</td></tr>
          <tr><th class="text-left">Departamento ID</th><td>{{ ubicacion.departamento_id }}</td></tr>
          <tr><th class="text-left">Municipio</th><td>{{ ubicacion.municipio_nombre }}</td></tr>
          <tr><th class="text-left">Municipio Fuente</th><td>{{ ubicacion.municipio_fuente }}</td></tr>
          <tr><th class="text-left">Municipio ID</th><td>{{ ubicacion.municipio_id }}</td></tr>
          <tr><th class="text-left">Lat</th><td>{{ ubicacion.lat }}</td></tr>
          <tr><th class="text-left">Lon</th><td>{{ ubicacion.lon }}</td></tr>
        </tbody>
      </table>
    </div>
    <ExamplesExampleEmpty v-else message="No hay datos para la ubicación actual." />
  </div>
</template>
