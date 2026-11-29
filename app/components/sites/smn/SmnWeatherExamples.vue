<script setup lang="ts">
import type { GeorefMapMarker } from '../georef/GeorefMap.vue'

interface SmnStation {
  name: string
  province: string
  lat: string
  lon: string
  weather?: {
    temp?: number
    tempDesc?: string
    st?: number | null
    humidity?: number
    pressure?: number | null
    wind_speed?: number | null
    wing_deg?: string
    description?: string
  }
}

const stations = ref<SmnStation[]>([])
const selectedProvince = ref('Todas')
const loading = ref(true)
const error = ref<string | null>(null)

async function fetchWeather() {
  loading.value = true
  error.value = null
  try {
    const res = await fetch('https://ws.smn.gob.ar/map_items/weather')
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    stations.value = await res.json()
  }
  catch (e: any) {
    error.value = e?.message || 'Error al consultar el SMN'
  }
  finally {
    loading.value = false
  }
}

const provinces = computed(() => {
  const set = new Set(stations.value.map(s => s.province).filter(Boolean))
  return ['Todas', ...Array.from(set).sort((a, b) => a.localeCompare(b, 'es'))]
})

const filtered = computed(() => {
  if (selectedProvince.value === 'Todas') return stations.value
  return stations.value.filter(s => s.province === selectedProvince.value)
})

function tempColor(temp?: number) {
  if (typeof temp !== 'number') return '#2563eb'
  if (temp <= 10) return '#0284c7'
  if (temp <= 20) return '#16a34a'
  if (temp <= 28) return '#d97706'
  return '#dc2626'
}

const markers = computed<GeorefMapMarker[]>(() =>
  filtered.value
    .map((s) => {
      const lat = Number(s.lat)
      const lon = Number(s.lon)
      if (!Number.isFinite(lat) || !Number.isFinite(lon)) return null
      return {
        lat,
        lon,
        title: `${s.name} — ${s.weather?.tempDesc ?? '—'}`,
        badge: s.province,
        subtitle: [
          s.weather?.description,
          s.weather?.humidity != null ? `Humedad ${s.weather.humidity}%` : null,
          s.weather?.wind_speed != null ? `Viento ${s.weather.wind_speed} km/h ${s.weather.wing_deg ?? ''}`.trim() : null,
        ].filter(Boolean).join(' · '),
        color: tempColor(s.weather?.temp),
      }
    })
    .filter((m): m is GeorefMapMarker => m !== null),
)

const rows = computed(() =>
  filtered.value.map(s => ({
    name: s.name,
    province: s.province,
    temp: s.weather?.tempDesc ?? '—',
    description: s.weather?.description ?? '—',
    humidity: s.weather?.humidity != null ? `${s.weather.humidity}%` : '—',
    wind: s.weather?.wind_speed != null ? `${s.weather.wind_speed} km/h ${s.weather.wing_deg ?? ''}`.trim() : '—',
    pressure: s.weather?.pressure != null ? `${s.weather.pressure} hPa` : '—',
  })),
)

onMounted(fetchWeather)
</script>

<template>
  <div class="space-y-4">
    <ExamplesExampleToolbar :sticky="false">
      <div class="flex flex-wrap items-end justify-between gap-3">
        <UFormField label="Provincia" class="min-w-56">
          <USelect v-model="selectedProvince" :items="provinces" class="w-full" />
        </UFormField>
        <UButton label="Actualizar" icon="i-lucide-refresh-cw" size="sm" variant="subtle" :loading="loading" @click="fetchWeather" />
      </div>
    </ExamplesExampleToolbar>

    <ExamplesExampleError v-if="error" :message="error" @retry="fetchWeather" />

    <template v-else>
      <SitesGeorefMap
        v-if="markers.length > 0"
        :markers="markers"
        :caption="`Estaciones meteorológicas del SMN (${selectedProvince})`"
        height="400px"
      />

      <ExamplesExampleDataTable
        :title="`Tiempo actual — ${selectedProvince}`"
        :rows="rows"
        :loading="loading"
        :columns="[
          { key: 'name', label: 'Localidad' },
          { key: 'province', label: 'Provincia', badge: true },
          { key: 'temp', label: 'Temp.', align: 'right', badge: true },
          { key: 'description', label: 'Estado' },
          { key: 'humidity', label: 'Humedad', align: 'right' },
          { key: 'wind', label: 'Viento' },
          { key: 'pressure', label: 'Presión', align: 'right' },
        ]"
        search-placeholder="Filtrar localidad o estado..."
      />
    </template>
  </div>
</template>
