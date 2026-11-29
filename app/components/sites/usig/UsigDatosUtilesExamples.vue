<script setup lang="ts">
import type { GeorefMapMarker } from '../georef/GeorefMap.vue'

const PRESETS = [
  { label: 'Obelisco (San Nicolás)', lat: -34.60372, lon: -58.38159 },
  { label: 'Plaza Serrano (Palermo)', lat: -34.58891, lon: -58.43054 },
  { label: 'Caminito (La Boca)', lat: -34.63936, lon: -58.36275 },
  { label: 'Parque Centenario (Caballito)', lat: -34.60646, lon: -58.43573 },
  { label: 'Estadio Monumental (Belgrano)', lat: -34.54531, lon: -58.44977 },
]

const lat = ref(PRESETS[0].lat)
const lon = ref(PRESETS[0].lon)
const datos = ref<Record<string, any> | null>(null)
const loading = ref(false)
const error = ref<string | null>(null)

async function fetchDatosUtiles() {
  loading.value = true
  error.value = null
  try {
    const res = await fetch(`https://datosabiertos-usig-apis.buenosaires.gob.ar/datos_utiles/?x=${lon.value}&y=${lat.value}`)
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    datos.value = await res.json()
  }
  catch (e: any) {
    error.value = e?.message || 'Error al consultar Datos Útiles USIG'
    datos.value = null
  }
  finally {
    loading.value = false
  }
}

function selectPreset(p: { lat: number, lon: number }) {
  lat.value = p.lat
  lon.value = p.lon
  fetchDatosUtiles()
}

function onMapClick(coords: { lat: number, lon: number }) {
  lat.value = coords.lat
  lon.value = coords.lon
  fetchDatosUtiles()
}

const markers = computed<GeorefMapMarker[]>(() => [{
  lat: lat.value,
  lon: lon.value,
  title: datos.value?.barrio || 'Punto en CABA',
  badge: datos.value?.comuna || undefined,
  subtitle: datos.value?.area_hospitalaria || undefined,
  color: '#dc2626',
}])

onMounted(fetchDatosUtiles)
</script>

<template>
  <div class="space-y-4">
    <ExamplesExampleToolbar :sticky="false">
      <div class="space-y-3">
        <div class="flex flex-wrap items-center gap-1.5">
          <span class="text-xs font-medium text-muted">Lugares en CABA:</span>
          <UButton
            v-for="p in PRESETS"
            :key="p.label"
            size="xs"
            color="neutral"
            variant="subtle"
            @click="selectPreset(p)"
          >
            {{ p.label }}
          </UButton>
        </div>

        <div class="grid grid-cols-1 gap-3 sm:grid-cols-3 sm:items-end">
          <UFormField label="Latitud (y)">
            <UInput v-model.number="lat" type="number" step="0.00001" class="w-full" />
          </UFormField>
          <UFormField label="Longitud (x)">
            <UInput v-model.number="lon" type="number" step="0.00001" class="w-full" />
          </UFormField>
          <UButton label="Consultar punto" icon="i-lucide-map-pin" :loading="loading" block @click="fetchDatosUtiles" />
        </div>
      </div>
    </ExamplesExampleToolbar>

    <SitesGeorefMap
      :markers="markers"
      interactive-click
      :default-center="[-34.60372, -58.38159]"
      :default-zoom="13"
      caption="Hacé clic en cualquier punto de CABA para obtener sus Datos Útiles"
      height="360px"
      @map-click="onMapClick"
    />

    <ExamplesExampleLoading v-if="loading" />
    <ExamplesExampleError v-else-if="error" :message="error" @retry="fetchDatosUtiles" />

    <ExamplesExampleKeyValueCard
      v-else-if="datos"
      title="Datos útiles del punto (CABA)"
      :items="[
        { label: 'Barrio', value: datos.barrio || '—', badge: true },
        { label: 'Comuna', value: datos.comuna || '—', badge: true },
        { label: 'Comisaría Vecinal', value: datos.comisaria_vecinal || '—' },
        { label: 'Comisaría (histórica)', value: datos.comisaria || '—' },
        { label: 'Hospital / Área Hospitalaria', value: datos.area_hospitalaria || '—' },
        { label: 'Región Sanitaria', value: datos.region_sanitaria || '—' },
        { label: 'Distrito Escolar', value: datos.distrito_escolar || '—' },
        { label: 'Sección Catastral', value: datos.seccion_catastral || '—', mono: true },
        { label: 'Código Planeamiento Urbano', value: datos.codigo_de_planeamiento_urbano || '—', mono: true },
      ]"
    />
  </div>
</template>
