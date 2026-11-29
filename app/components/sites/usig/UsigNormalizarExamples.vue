<script setup lang="ts">
import type { GeorefMapMarker } from '../georef/GeorefMap.vue'

const PRESETS = [
  'Av. Corrientes 1000',
  'Callao y Santa Fe',
  'Av. Cabildo 2000, CABA',
  'Av. Rivadavia 5000, CABA',
  'Hipólito Yrigoyen 8000, Lomas de Zamora',
]

const direccion = ref(PRESETS[0])
const results = ref<any[]>([])
const loading = ref(false)
const error = ref<string | null>(null)

async function fetchNormalizar() {
  if (!direccion.value.trim()) return
  loading.value = true
  error.value = null
  try {
    const params = new URLSearchParams({
      direccion: direccion.value.trim(),
      geocodificar: 'true',
      maxOptions: '10',
      srid: '4326',
    })
    const res = await fetch(`https://servicios.usig.buenosaires.gob.ar/normalizar/?${params.toString()}`)
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    const data = await res.json()
    results.value = data.direccionesNormalizadas || []
  }
  catch (e: any) {
    error.value = e?.message || 'Error al normalizar en USIG'
    results.value = []
  }
  finally {
    loading.value = false
  }
}

function selectPreset(val: string) {
  direccion.value = val
  fetchNormalizar()
}

const markers = computed<GeorefMapMarker[]>(() =>
  results.value
    .map((r) => {
      const lat = Number(r.coordenadas?.y)
      const lon = Number(r.coordenadas?.x)
      if (!Number.isFinite(lat) || !Number.isFinite(lon)) return null
      return {
        lat,
        lon,
        title: r.direccion,
        badge: r.nombre_partido || r.nombre_localidad,
        subtitle: r.tipo ? `Tipo: ${r.tipo}` : undefined,
        color: '#2563eb',
      }
    })
    .filter((m): m is GeorefMapMarker => m !== null),
)

const rows = computed(() =>
  results.value.map(r => ({
    direccion: r.direccion,
    nombre_calle: r.nombre_calle || '—',
    altura: r.altura ?? '—',
    nombre_localidad: r.nombre_localidad || '—',
    nombre_partido: r.nombre_partido || '—',
    lat: r.coordenadas?.y ? Number(r.coordenadas.y).toFixed(5) : '—',
    lon: r.coordenadas?.x ? Number(r.coordenadas.x).toFixed(5) : '—',
  })),
)

onMounted(fetchNormalizar)
</script>

<template>
  <div class="space-y-4">
    <ExamplesExampleToolbar :sticky="false">
      <div class="space-y-3">
        <div class="flex flex-wrap items-center gap-1.5">
          <span class="text-xs font-medium text-muted">Ejemplos reales:</span>
          <UButton
            v-for="p in PRESETS"
            :key="p"
            size="xs"
            color="neutral"
            variant="subtle"
            @click="selectPreset(p)"
          >
            {{ p }}
          </UButton>
        </div>

        <form class="flex flex-wrap items-end gap-2" @submit.prevent="fetchNormalizar">
          <UFormField label="Dirección o esquina (CABA / AMBA)" class="min-w-64 flex-1">
            <UInput v-model="direccion" placeholder="Ej: Corrientes 1000" class="w-full" />
          </UFormField>
          <UButton type="submit" label="Normalizar" icon="i-lucide-search" :loading="loading" />
        </form>
      </div>
    </ExamplesExampleToolbar>

    <SitesGeorefMap
      v-if="markers.length > 0"
      :markers="markers"
      caption="Direcciones normalizadas y geocodificadas por USIG"
      height="360px"
    />

    <ExamplesExampleError v-if="error" :message="error" @retry="fetchNormalizar" />

    <ExamplesExampleDataTable
      v-else
      title="Direcciones normalizadas (USIG)"
      :rows="rows"
      :loading="loading"
      :columns="[
        { key: 'direccion', label: 'Dirección normalizada' },
        { key: 'nombre_calle', label: 'Calle' },
        { key: 'altura', label: 'Altura', align: 'right' },
        { key: 'nombre_localidad', label: 'Localidad' },
        { key: 'nombre_partido', label: 'Partido', badge: true },
        { key: 'lat', label: 'Lat', align: 'right' },
        { key: 'lon', label: 'Lon', align: 'right' },
      ]"
      search-placeholder="Filtrar resultados..."
    />
  </div>
</template>
