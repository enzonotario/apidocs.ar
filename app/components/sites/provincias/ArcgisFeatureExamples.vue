<script setup lang="ts">
export interface ArcgisColumn {
  key: string
  label: string
  badge?: boolean
  align?: 'left' | 'right'
}

export interface ArcgisPreset {
  label: string
  where: string
}

const props = withDefaults(defineProps<{
  endpointUrl: string
  title: string
  columns: ArcgisColumn[]
  titleField: string
  subtitleField?: string
  badgeField?: string
  defaultWhere?: string
  defaultLimit?: number
  presets?: ArcgisPreset[]
  defaultCenter?: [number, number]
  defaultZoom?: number
}>(), {
  defaultWhere: '1=1',
  defaultLimit: 40,
  presets: () => [],
  defaultCenter: () => [-38.4161, -63.6167],
  defaultZoom: 6,
})

const where = ref(props.defaultWhere)
const limit = ref(String(props.defaultLimit))
const rows = ref<Record<string, any>[]>([])
const markers = ref<Array<{ lat: number, lon: number, title: string, subtitle?: string, badge?: string }>>([])
const loading = ref(false)
const error = ref<string | null>(null)
const exceeded = ref(false)

function extractLatLon(geometry: any): { lat: number, lon: number } | null {
  if (!geometry) return null
  if (typeof geometry.y === 'number' && typeof geometry.x === 'number') {
    if (Math.abs(geometry.y) <= 90 && Math.abs(geometry.x) <= 180) {
      return { lat: geometry.y, lon: geometry.x }
    }
    return null
  }
  const ring = geometry.rings?.[0]
  if (Array.isArray(ring) && ring.length > 0) {
    let sumX = 0
    let sumY = 0
    let count = 0
    for (const pt of ring) {
      if (Array.isArray(pt) && typeof pt[0] === 'number' && typeof pt[1] === 'number') {
        sumX += pt[0]
        sumY += pt[1]
        count++
      }
    }
    if (count > 0) {
      const lat = sumY / count
      const lon = sumX / count
      if (Math.abs(lat) <= 90 && Math.abs(lon) <= 180) {
        return { lat, lon }
      }
    }
  }
  return null
}

async function fetchFeatures() {
  loading.value = true
  error.value = null
  try {
    const params = new URLSearchParams({
      where: where.value.trim() || '1=1',
      outFields: '*',
      outSR: '4326',
      resultRecordCount: String(Math.min(Math.max(Number(limit.value) || 20, 1), 200)),
      f: 'json',
    })
    const res = await fetch(`${props.endpointUrl}?${params.toString()}`)
    const data = await res.json()
    if (!res.ok || data?.error) {
      throw new Error(data?.error?.message || `HTTP ${res.status}`)
    }
    const features = Array.isArray(data.features) ? data.features : []
    exceeded.value = Boolean(data.exceededTransferLimit)

    rows.value = features.map((f: any) => {
      const attrs = f.attributes || {}
      const row: Record<string, any> = {}
      for (const col of props.columns) {
        const val = attrs[col.key]
        row[col.key] = val != null && String(val).trim() !== '' ? val : '—'
      }
      return row
    })

    const pts: Array<{ lat: number, lon: number, title: string, subtitle?: string, badge?: string }> = []
    for (const f of features) {
      const coords = extractLatLon(f.geometry)
      if (!coords) continue
      const attrs = f.attributes || {}
      pts.push({
        lat: coords.lat,
        lon: coords.lon,
        title: String(attrs[props.titleField] || 'Elemento'),
        subtitle: props.subtitleField && attrs[props.subtitleField] ? String(attrs[props.subtitleField]) : undefined,
        badge: props.badgeField && attrs[props.badgeField] ? String(attrs[props.badgeField]) : undefined,
      })
    }
    markers.value = pts
  }
  catch (e: any) {
    error.value = e?.message || 'Error al consultar el servicio ArcGIS REST'
    rows.value = []
    markers.value = []
  }
  finally {
    loading.value = false
  }
}

function applyPreset(preset: ArcgisPreset) {
  where.value = preset.where
  fetchFeatures()
}

onMounted(fetchFeatures)
</script>

<template>
  <div class="space-y-4">
    <ExamplesExampleToolbar :sticky="false">
      <div class="space-y-3">
        <div v-if="presets.length" class="flex flex-wrap items-center gap-1.5">
          <span class="text-xs font-medium text-muted">Filtros sugeridos:</span>
          <UButton
            v-for="p in presets"
            :key="p.label"
            size="xs"
            color="neutral"
            variant="subtle"
            @click="applyPreset(p)"
          >
            {{ p.label }}
          </UButton>
        </div>

        <form class="flex flex-wrap items-end gap-2" @submit.prevent="fetchFeatures">
          <UFormField label="Filtro SQL (where)" class="min-w-64 flex-1">
            <UInput v-model="where" placeholder="1=1" class="w-full font-mono text-xs" />
          </UFormField>
          <UFormField label="Límite" class="w-24">
            <UInput v-model="limit" type="number" min="1" max="200" class="w-full" />
          </UFormField>
          <UButton type="submit" label="Consultar" icon="i-lucide-search" :loading="loading" />
        </form>
      </div>
    </ExamplesExampleToolbar>

    <ExamplesExampleError v-if="error" :message="error" @retry="fetchFeatures" />

    <template v-else>
      <SitesGeorefMap
        v-if="markers.length"
        :markers="markers"
        :default-center="defaultCenter"
        :default-zoom="defaultZoom"
        height="340px"
        :caption="`${markers.length} elementos georreferenciados (WGS84 / EPSG:4326)`"
      />

      <ExamplesExampleDataTable
        :title="exceeded ? `${title} (mostrando ${rows.length}, hay más registros)` : `${title} (${rows.length})`"
        :rows="rows"
        :loading="loading"
        :columns="columns"
        search-placeholder="Filtrar resultados..."
      />
    </template>
  </div>
</template>
