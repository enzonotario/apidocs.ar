<script setup lang="ts">
import type { DataTableColumn } from '~/components/examples/ExampleDataTable.vue'
import type { GeorefMapCircle, GeorefMapMarker } from './GeorefMap.vue'

const props = defineProps<{
  endpoint: string
  resultKey: string
  title: string
  defaultQuery: string
  columns: DataTableColumn[]
}>()

const query = ref(props.defaultQuery)
const rows = ref<Record<string, any>[]>([])
const total = ref<number | null>(null)
const loading = ref(false)
const error = ref<string | null>(null)

const isNearby = computed(() => props.endpoint === 'establecimientos-cercanos')

const NEARBY_PRESETS = [
  { label: 'Obelisco (CABA · 1.5 km)', query: 'lat=-34.60372&lon=-58.38159&distancia=1500&max=15' },
  { label: 'Córdoba Centro (2 km)', query: 'lat=-31.41669&lon=-64.18373&distancia=2000&max=15' },
  { label: 'Rosario Centro (2 km)', query: 'lat=-32.94682&lon=-60.63932&distancia=2000&max=15' },
  { label: 'Mendoza Centro (2 km)', query: 'lat=-32.88946&lon=-68.84584&distancia=2000&max=15' },
]

function selectNearbyPreset(q: string) {
  query.value = q
  fetchData()
}

function flattenItem(item: Record<string, any>) {
  return {
    ...item,
    provincia_nombre: item.provincia?.nombre ?? '—',
    departamento_nombre: item.departamento?.nombre ?? '—',
    calle_nombre: item.calle?.nombre ?? '—',
    altura_rango: item.altura
      ? `${item.altura.inicio?.izquierda ?? item.altura.inicio?.derecha ?? '—'}–${item.altura.fin?.derecha ?? item.altura.fin?.izquierda ?? '—'}`
      : '—',
    distancia_m: typeof item.distancia === 'number' ? `${Math.round(item.distancia)} m` : '—',
  }
}

const markers = computed<GeorefMapMarker[]>(() =>
  rows.value
    .filter(r => typeof r.centroide?.lat === 'number' && typeof r.centroide?.lon === 'number')
    .map(r => ({
      lat: r.centroide.lat,
      lon: r.centroide.lon,
      title: r.nombre_completo || r.nombre || r.id || 'Entidad',
      badge: r.distancia_m !== '—'
        ? `${r.distancia_m}${r.tipo_establecimiento ? ` · ${r.tipo_establecimiento}` : ''}`
        : (r.categoria || r.gestion || r.provincia_nombre || undefined),
      subtitle: r.domicilio || r.universidad || (r.departamento_nombre !== '—' ? r.departamento_nombre : undefined),
    })),
)

const searchCircle = computed<GeorefMapCircle | null>(() => {
  if (!isNearby.value) return null
  const params = new URLSearchParams(query.value.trim().replace(/^\?/, ''))
  const lat = Number(params.get('lat'))
  const lon = Number(params.get('lon'))
  const radius = Number(params.get('distancia')) || 1500
  if (!Number.isFinite(lat) || !Number.isFinite(lon)) return null
  return { lat, lon, radiusMeters: radius }
})

function onMapClick(coords: { lat: number, lon: number }) {
  if (!isNearby.value) return
  const params = new URLSearchParams(query.value.trim().replace(/^\?/, ''))
  params.set('lat', String(coords.lat))
  params.set('lon', String(coords.lon))
  query.value = params.toString()
  fetchData()
}

async function fetchData() {
  loading.value = true
  error.value = null
  try {
    const qs = query.value.trim().replace(/^\?/, '')
    const url = `https://apis.datos.gob.ar/georef/api/v2.0/${props.endpoint}${qs ? `?${qs}` : ''}`
    const res = await fetch(url)
    const data = await res.json()
    if (!res.ok) {
      throw new Error(data?.errores?.[0]?.mensaje || data?.message || `HTTP ${res.status}`)
    }
    const list = Array.isArray(data?.[props.resultKey]) ? data[props.resultKey] : []
    rows.value = list.map(flattenItem)
    total.value = typeof data?.total === 'number' ? data.total : list.length
  }
  catch (e: any) {
    error.value = e?.message || 'Error al consultar Georef v2.0'
    rows.value = []
    total.value = null
  }
  finally {
    loading.value = false
  }
}

onMounted(fetchData)
</script>

<template>
  <div class="space-y-4">
    <div v-if="isNearby" class="flex flex-wrap items-center gap-1.5">
      <span class="text-xs font-medium text-muted">Ejemplos reales:</span>
      <UButton
        v-for="preset in NEARBY_PRESETS"
        :key="preset.label"
        size="xs"
        color="neutral"
        variant="subtle"
        @click="selectNearbyPreset(preset.query)"
      >
        {{ preset.label }}
      </UButton>
    </div>

    <form class="flex flex-wrap items-center gap-2" @submit.prevent="fetchData">
      <UInput
        v-model="query"
        size="sm"
        class="min-w-64 flex-1 font-mono"
        placeholder="max=20&campos=completo"
      />
      <UButton
        type="submit"
        size="sm"
        icon="i-lucide-play"
        :loading="loading"
      >
        Consultar v2.0
      </UButton>
    </form>

    <SitesGeorefGeorefMap
      v-if="markers.length > 0 || searchCircle"
      :markers="markers"
      :circle="searchCircle"
      :interactive-click="isNearby"
      :caption="isNearby ? 'Establecimientos cercanos — hacé clic en el mapa para cambiar el centro' : title"
      height="360px"
      @map-click="onMapClick"
    />

    <UAlert
      v-if="error"
      color="error"
      variant="soft"
      icon="i-lucide-triangle-alert"
      :title="error"
    />

    <ExamplesExampleDataTable
      v-else
      :title="total != null ? `${title} (${total.toLocaleString('es-AR')} totales)` : title"
      :columns="columns"
      :rows="rows"
      :loading="loading"
    />
  </div>
</template>
