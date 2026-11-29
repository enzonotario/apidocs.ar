<script setup lang="ts">
import type { GeorefMapMarker } from './GeorefMap.vue'

const provincias = ref<any[]>([])
const selectedProvincia = ref('Salta')
const municipios = ref<any[]>([])

async function fetchProvincias() {
  const provData = await (await fetch('https://apis.datos.gob.ar/georef/api/provincias?orden=id&aplanar=true&campos=estandar&max=30&inicio=0&exacto=true&formato=json')).json()
  provincias.value = provData.provincias || []
}

async function fetchMunicipios(provinciaNombre: string) {
  const url = `https://apis.datos.gob.ar/georef/api/municipios?provincia=${encodeURIComponent(provinciaNombre)}&orden=id&aplanar=true&campos=completo&max=1000&inicio=0&exacto=true&formato=json`
  const data = await (await fetch(url)).json()
  municipios.value = data.municipios || []
}

const markers = computed<GeorefMapMarker[]>(() =>
  municipios.value
    .filter(m => typeof m.centroide_lat === 'number' && typeof m.centroide_lon === 'number')
    .map(m => ({
      lat: m.centroide_lat,
      lon: m.centroide_lon,
      title: m.nombre_completo || m.nombre,
      badge: `${m.categoria || 'Municipio'} · ID ${m.id}`,
      subtitle: m.fuente ? `Fuente: ${m.fuente}` : undefined,
    })),
)

onMounted(fetchProvincias)

watch(selectedProvincia, async (prov) => {
  if (prov) {
    await fetchMunicipios(prov)
  }
}, { immediate: true })
</script>

<template>
  <div class="relative space-y-4">
    <ExamplesExampleToolbar :sticky="false">
      <UFormField label="Provincia" class="max-w-xs">
        <USelect
          v-model="selectedProvincia"
          :items="provincias.map(p => p.nombre)"
          class="w-full"
        />
      </UFormField>
    </ExamplesExampleToolbar>

    <SitesGeorefGeorefMap
      :markers="markers"
      :caption="`Municipios de ${selectedProvincia}`"
      height="380px"
    />

    <ExamplesExampleDataTable
      :title="`Municipios de ${selectedProvincia}`"
      :rows="municipios"
      :columns="[
        { key: 'nombre_completo', label: 'Nombre completo' },
        { key: 'nombre', label: 'Nombre' },
        { key: 'categoria', label: 'Categoría', badge: true },
        { key: 'fuente', label: 'Fuente', badge: true },
        { key: 'centroide_lat', label: 'Latitud', align: 'right', format: (v: any) => (typeof v === 'number' ? v.toFixed(4) : '—') },
        { key: 'centroide_lon', label: 'Longitud', align: 'right', format: (v: any) => (typeof v === 'number' ? v.toFixed(4) : '—') },
        { key: 'provincia_interseccion', label: 'Intersección prov.', align: 'right', format: (v: any) => (typeof v === 'number' ? v.toFixed(4) : '—') },
      ]"
      search-placeholder="Filtrar municipios..."
    />
  </div>
</template>
