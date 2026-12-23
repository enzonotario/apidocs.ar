<script setup lang="ts">
import type { GeorefMapMarker } from '../georef/GeorefMap.vue'

const rows = ref<Record<string, any>[]>([])
const markers = ref<GeorefMapMarker[]>([])
const loading = ref(true)
const error = ref<string | null>(null)

async function fetchCorredores() {
  loading.value = true
  error.value = null
  try {
    const res = await fetch('https://api.cammesa.com/demanda-svc/demanda/IntercambioCorredoresGeo')
    const data = await res.json()
    if (!res.ok) throw new Error(data?.message || `HTTP ${res.status}`)
    const features = Array.isArray(data?.features) ? data.features : []
    rows.value = features.map((f: any) => ({
      nombre: f.properties?.nombre || '—',
      mw: f.properties?.text || '—',
      internacional: f.properties?.internacional ? 'Sí' : 'No',
      fecha: f.properties?.fecha || '—',
    }))
    markers.value = features
      .map((f: any) => {
        const coords = f.geometry?.coordinates
        if (!Array.isArray(coords) || coords.length < 2) return null
        return {
          lon: Number(coords[0]),
          lat: Number(coords[1]),
          title: f.properties?.nombre || 'Corredor',
          subtitle: `${f.properties?.text ?? '—'} MW`,
          badge: f.properties?.internacional ? 'Internacional' : 'Nacional',
        }
      })
      .filter((m: GeorefMapMarker | null): m is GeorefMapMarker => m != null && Number.isFinite(m.lat) && Number.isFinite(m.lon))
  }
  catch (e: any) {
    error.value = e?.message || 'Error al consultar CAMMESA'
    rows.value = []
    markers.value = []
  }
  finally {
    loading.value = false
  }
}

onMounted(fetchCorredores)
</script>

<template>
  <div class="space-y-4">
    <ExamplesExampleError v-if="error" :message="error" @retry="fetchCorredores" />
    <template v-else>
      <SitesGeorefMap
        v-if="markers.length"
        :markers="markers"
        :default-center="[-38.4, -63.6]"
        :default-zoom="4"
        height="360px"
        caption="Intercambio de energía por corredor (MW)"
      />
      <ExamplesExampleDataTable
        title="Corredores"
        :rows="rows"
        :loading="loading"
        :columns="[
          { key: 'nombre', label: 'Corredor' },
          { key: 'mw', label: 'MW', align: 'right', badge: true },
          { key: 'internacional', label: 'Internacional', badge: true },
          { key: 'fecha', label: 'Fecha' },
        ]"
        search-placeholder="Filtrar corredor..."
      />
    </template>
  </div>
</template>
