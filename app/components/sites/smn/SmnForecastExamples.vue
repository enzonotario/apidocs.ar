<script setup lang="ts">
import type { GeorefMapMarker } from '../georef/GeorefMap.vue'

const DAYS = [
  { label: 'Día 1 (Hoy)', value: 1 },
  { label: 'Día 2 (Mañana)', value: 2 },
  { label: 'Día 3 (Pasado)', value: 3 },
]

const selectedDay = ref(1)
const selectedProvince = ref('Todas')
const items = ref<any[]>([])
const loading = ref(true)
const error = ref<string | null>(null)

async function fetchForecast() {
  loading.value = true
  error.value = null
  try {
    const res = await fetch(`https://ws.smn.gob.ar/map_items/forecast/${selectedDay.value}`)
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    items.value = await res.json()
  }
  catch (e: any) {
    error.value = e?.message || 'Error al consultar el pronóstico SMN'
  }
  finally {
    loading.value = false
  }
}

const provinces = computed(() => {
  const set = new Set(items.value.map(s => s.province).filter(Boolean))
  return ['Todas', ...Array.from(set).sort((a, b) => a.localeCompare(b, 'es'))]
})

const filtered = computed(() => {
  if (selectedProvince.value === 'Todas') return items.value
  return items.value.filter(s => s.province === selectedProvince.value)
})

const markers = computed<GeorefMapMarker[]>(() =>
  filtered.value
    .map((s) => {
      const lat = Number(s.lat)
      const lon = Number(s.lon)
      if (!Number.isFinite(lat) || !Number.isFinite(lon)) return null
      return {
        lat,
        lon,
        title: `${s.name} (${s.weather?.morning_temp ?? '—'}° / ${s.weather?.afternoon_temp ?? '—'}°)`,
        badge: s.province,
        subtitle: s.weather?.afternoon_desc || s.weather?.morning_desc || undefined,
      }
    })
    .filter((m): m is GeorefMapMarker => m !== null),
)

const rows = computed(() =>
  filtered.value.map(s => ({
    name: s.name,
    province: s.province,
    morning_temp: s.weather?.morning_temp != null ? `${s.weather.morning_temp}°C` : '—',
    afternoon_temp: s.weather?.afternoon_temp != null ? `${s.weather.afternoon_temp}°C` : '—',
    morning_desc: s.weather?.morning_desc?.trim() || '—',
    afternoon_desc: s.weather?.afternoon_desc?.trim() || '—',
  })),
)

watch(selectedDay, fetchForecast, { immediate: true })
</script>

<template>
  <div class="space-y-4">
    <ExamplesExampleToolbar :sticky="false">
      <div class="flex flex-wrap items-end gap-3">
        <div class="flex flex-wrap gap-1.5">
          <UButton
            v-for="d in DAYS"
            :key="d.value"
            size="xs"
            :color="selectedDay === d.value ? 'primary' : 'neutral'"
            :variant="selectedDay === d.value ? 'solid' : 'subtle'"
            @click="selectedDay = d.value"
          >
            {{ d.label }}
          </UButton>
        </div>
        <UFormField label="Provincia" class="min-w-52">
          <USelect v-model="selectedProvince" :items="provinces" class="w-full" />
        </UFormField>
      </div>
    </ExamplesExampleToolbar>

    <ExamplesExampleError v-if="error" :message="error" @retry="fetchForecast" />

    <template v-else>
      <SitesGeorefMap
        v-if="markers.length > 0"
        :markers="markers"
        :caption="`Pronóstico SMN — Día ${selectedDay} (${selectedProvince})`"
        height="380px"
      />

      <ExamplesExampleDataTable
        :title="`Pronóstico Día ${selectedDay}`"
        :rows="rows"
        :loading="loading"
        :columns="[
          { key: 'name', label: 'Localidad' },
          { key: 'province', label: 'Provincia', badge: true },
          { key: 'morning_temp', label: 'Mañana', align: 'right' },
          { key: 'afternoon_temp', label: 'Tarde', align: 'right', badge: true },
          { key: 'morning_desc', label: 'Pronóstico mañana' },
          { key: 'afternoon_desc', label: 'Pronóstico tarde' },
        ]"
        search-placeholder="Filtrar localidad..."
      />
    </template>
  </div>
</template>
