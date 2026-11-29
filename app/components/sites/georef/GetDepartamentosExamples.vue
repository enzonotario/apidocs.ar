<script setup lang="ts">
import type { GeorefMapMarker } from './GeorefMap.vue'

const provincias = ref<any[]>([])
const selectedProvincia = ref('Salta')
const departamentos = ref<any[]>([])

const provinciaItems = computed(() => provincias.value.map(p => p.nombre))

async function fetchProvincias() {
  const provData = await (await fetch('https://apis.datos.gob.ar/georef/api/provincias?orden=id&aplanar=true&campos=estandar&max=30&inicio=0&exacto=true&formato=json')).json()
  provincias.value = provData.provincias || []
}

async function fetchDepartamentos(provinciaNombre: string) {
  const depData = await (await fetch(`https://apis.datos.gob.ar/georef/api/departamentos?provincia=${encodeURIComponent(provinciaNombre)}&orden=id&aplanar=true&campos=completo&max=150&inicio=0&exacto=true&formato=json`)).json()
  departamentos.value = depData.departamentos || []
}

const markers = computed<GeorefMapMarker[]>(() =>
  departamentos.value
    .filter(d => typeof d.centroide_lat === 'number' && typeof d.centroide_lon === 'number')
    .map(d => ({
      lat: d.centroide_lat,
      lon: d.centroide_lon,
      title: d.nombre_completo || d.nombre,
      badge: `${d.categoria || 'Departamento'} · ID ${d.id}`,
      subtitle: d.fuente ? `Fuente: ${d.fuente}` : undefined,
    })),
)

onMounted(fetchProvincias)

watch(selectedProvincia, async (prov) => {
  if (prov) {
    await fetchDepartamentos(prov)
  }
}, { immediate: true })
</script>

<template>
  <div class="relative space-y-4">
    <ExamplesExampleToolbar :sticky="false">
      <UFormField label="Provincia" class="max-w-xs">
        <USelect v-model="selectedProvincia" :items="provinciaItems" class="w-full" />
      </UFormField>
    </ExamplesExampleToolbar>

    <SitesGeorefGeorefMap
      :markers="markers"
      :caption="`Departamentos de ${selectedProvincia}`"
      height="380px"
    />

    <ExamplesExampleDataTable
      :title="`Departamentos de ${selectedProvincia}`"
      :rows="departamentos"
      :columns="[
        { key: 'nombre_completo', label: 'Nombre completo' },
        { key: 'nombre', label: 'Nombre' },
        { key: 'categoria', label: 'Categoría', badge: true },
        { key: 'fuente', label: 'Fuente', badge: true },
        { key: 'centroide_lat', label: 'Latitud', align: 'right', format: (v: any) => (typeof v === 'number' ? v.toFixed(4) : '—') },
        { key: 'centroide_lon', label: 'Longitud', align: 'right', format: (v: any) => (typeof v === 'number' ? v.toFixed(4) : '—') },
        { key: 'provincia_interseccion', label: 'Intersección prov.', align: 'right', format: (v: any) => (typeof v === 'number' ? v.toFixed(4) : '—') },
      ]"
      search-placeholder="Filtrar departamentos..."
    />
  </div>
</template>
