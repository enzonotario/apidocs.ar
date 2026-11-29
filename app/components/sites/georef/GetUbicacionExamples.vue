<script setup lang="ts">
import type { GeorefMapMarker } from './GeorefMap.vue'

const PRESETS = [
  { label: 'Obelisco (CABA)', lat: -34.60372, lon: -58.38159 },
  { label: 'Monumento a la Bandera (Rosario)', lat: -32.94771, lon: -60.63047 },
  { label: 'Purmamarca (Jujuy)', lat: -23.74667, lon: -65.49889 },
  { label: 'Andalgalá (Catamarca)', lat: -27.2741, lon: -66.7529 },
  { label: 'Bariloche (Río Negro)', lat: -41.13347, lon: -71.31028 },
  { label: 'Ushuaia (Tierra del Fuego)', lat: -54.80191, lon: -68.303 },
]

const lat = ref(-34.60372)
const lon = ref(-58.38159)
const ubicacion = ref<Record<string, any> | null>(null)
const loading = ref(false)
const error = ref<string | null>(null)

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
  catch (err: any) {
    error.value = err.message
  }
  finally {
    loading.value = false
  }
}

function selectPreset(preset: { lat: number, lon: number }) {
  lat.value = preset.lat
  lon.value = preset.lon
  fetchUbicacion()
}

function onMapClick(coords: { lat: number, lon: number }) {
  lat.value = coords.lat
  lon.value = coords.lon
  fetchUbicacion()
}

const markers = computed<GeorefMapMarker[]>(() => {
  if (!Number.isFinite(lat.value) || !Number.isFinite(lon.value)) return []
  const u = ubicacion.value
  return [{
    lat: lat.value,
    lon: lon.value,
    title: u?.municipio_nombre || u?.departamento_nombre || u?.provincia_nombre || 'Punto seleccionado',
    badge: u?.provincia_nombre ? `${u.provincia_nombre} (ID ${u.provincia_id})` : undefined,
    subtitle: u?.departamento_nombre ? `Depto / Comuna: ${u.departamento_nombre}` : undefined,
    color: '#dc2626',
  }]
})

onMounted(fetchUbicacion)
</script>

<template>
  <div class="space-y-4">
    <ExamplesExampleToolbar :sticky="false">
      <div class="space-y-3">
        <div class="flex flex-wrap items-center gap-1.5">
          <span class="text-xs font-medium text-muted">Ejemplos reales:</span>
          <UButton
            v-for="preset in PRESETS"
            :key="preset.label"
            size="xs"
            color="neutral"
            variant="subtle"
            @click="selectPreset(preset)"
          >
            {{ preset.label }}
          </UButton>
        </div>

        <div class="grid grid-cols-1 gap-3 sm:grid-cols-3 sm:items-end">
          <UFormField label="Latitud">
            <UInput v-model.number="lat" type="number" step="0.00001" class="w-full" />
          </UFormField>
          <UFormField label="Longitud">
            <UInput v-model.number="lon" type="number" step="0.00001" class="w-full" />
          </UFormField>
          <UButton label="Georreferenciar" icon="i-lucide-map-pin" :loading="loading" block @click="fetchUbicacion" />
        </div>
      </div>
    </ExamplesExampleToolbar>

    <SitesGeorefGeorefMap
      :markers="markers"
      interactive-click
      caption="Georreferenciación inversa — hacé clic en cualquier punto de Argentina"
      height="360px"
      @map-click="onMapClick"
    />

    <ExamplesExampleLoading v-if="loading" />
    <ExamplesExampleError v-else-if="error" :message="error" @retry="fetchUbicacion" />

    <ExamplesExampleKeyValueCard
      v-else-if="ubicacion"
      title="Ubicación georreferenciada"
      :items="[
        { label: 'Provincia', value: ubicacion.provincia_nombre || '—', badge: true },
        { label: 'Provincia ID', value: ubicacion.provincia_id || '—', mono: true },
        { label: 'Departamento / Comuna', value: ubicacion.departamento_nombre || '—' },
        { label: 'Departamento ID', value: ubicacion.departamento_id || '—', mono: true },
        { label: 'Municipio', value: ubicacion.municipio_nombre || '—' },
        { label: 'Municipio ID', value: ubicacion.municipio_id || '—', mono: true },
        { label: 'Latitud', value: ubicacion.lat, mono: true },
        { label: 'Longitud', value: ubicacion.lon, mono: true },
      ]"
    />
    <ExamplesExampleEmpty v-else message="No hay datos para la ubicación actual." />
  </div>
</template>
