<script setup lang="ts">
import type { GeorefMapMarker } from './GeorefMap.vue'

const provincias = ref<any[]>([])
const selectedProvincia = ref('Salta')
const municipios = ref<any[]>([])
const selectedMunicipio = ref('Tartagal')
const localidadesCensales = ref<any[]>([])

async function fetchProvincias() {
  const provData = await (await fetch('https://apis.datos.gob.ar/georef/api/provincias?orden=id&aplanar=true&campos=estandar&max=30&inicio=0&exacto=true&formato=json')).json()
  provincias.value = provData.provincias || []
}

async function fetchMunicipios(provinciaNombre: string) {
  const url = `https://apis.datos.gob.ar/georef/api/municipios?provincia=${encodeURIComponent(provinciaNombre)}&orden=id&aplanar=true&campos=completo&max=100&inicio=0&exacto=true&formato=json`
  const data = await (await fetch(url)).json()
  municipios.value = data.municipios || []
  if (!selectedMunicipio.value || !municipios.value.some(m => m.nombre === selectedMunicipio.value)) {
    selectedMunicipio.value = municipios.value[0]?.nombre
  }
}

async function fetchLocalidadesCensales(provinciaNombre: string, municipioNombre: string) {
  const url = `https://apis.datos.gob.ar/georef/api/localidades-censales?provincia=${encodeURIComponent(provinciaNombre)}&municipio=${encodeURIComponent(municipioNombre)}&orden=id&aplanar=true&campos=completo&max=1000&inicio=0&exacto=true&formato=json`
  const data = await (await fetch(url)).json()
  localidadesCensales.value = data.localidades_censales || []
}

const markers = computed<GeorefMapMarker[]>(() =>
  localidadesCensales.value
    .filter(l => typeof l.centroide_lat === 'number' && typeof l.centroide_lon === 'number')
    .map(l => ({
      lat: l.centroide_lat,
      lon: l.centroide_lon,
      title: l.nombre,
      badge: l.categoria || 'Localidad censal',
      subtitle: `${l.municipio_nombre || ''}${l.provincia_nombre ? `, ${l.provincia_nombre}` : ''}`,
      color: '#e11d48',
    })),
)

onMounted(fetchProvincias)

watch(selectedProvincia, async (prov) => {
  if (prov) await fetchMunicipios(prov)
}, { immediate: true })

watch(selectedMunicipio, async (mun) => {
  if (selectedProvincia.value && mun) {
    await fetchLocalidadesCensales(selectedProvincia.value, mun)
  }
}, { immediate: true })
</script>

<template>
  <div class="relative space-y-4">
    <ExamplesExampleToolbar :sticky="false">
      <div class="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <UFormField label="Provincia">
          <USelect
            v-model="selectedProvincia"
            :items="provincias.map(p => p.nombre)"
            class="w-full"
          />
        </UFormField>
        <UFormField v-if="municipios?.length" label="Municipio">
          <USelect
            v-model="selectedMunicipio"
            :items="municipios.map(m => m.nombre)"
            class="w-full"
          />
        </UFormField>
      </div>
    </ExamplesExampleToolbar>

    <SitesGeorefGeorefMap
      :markers="markers"
      :caption="`Localidades censales de ${selectedMunicipio}, ${selectedProvincia}`"
      height="360px"
    />

    <ExamplesExampleDataTable
      title="Localidades Censales"
      :rows="localidadesCensales"
      :columns="[
        { key: 'nombre', label: 'Nombre' },
        { key: 'categoria', label: 'Categoría', badge: true },
        { key: 'fuente', label: 'Fuente', badge: true },
        { key: 'centroide_lat', label: 'Latitud', align: 'right', format: (v: any) => (typeof v === 'number' ? v.toFixed(4) : '—') },
        { key: 'centroide_lon', label: 'Longitud', align: 'right', format: (v: any) => (typeof v === 'number' ? v.toFixed(4) : '—') },
        { key: 'departamento_nombre', label: 'Departamento' },
        { key: 'municipio_nombre', label: 'Municipio' },
        { key: 'provincia_nombre', label: 'Provincia' },
      ]"
      search-placeholder="Filtrar localidades censales..."
    />
  </div>
</template>
