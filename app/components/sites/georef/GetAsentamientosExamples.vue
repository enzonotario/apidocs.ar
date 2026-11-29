<script setup lang="ts">
import type { GeorefMapMarker } from './GeorefMap.vue'

const provincias = ref<any[]>([])
const selectedProvincia = ref('Salta')
const municipios = ref<any[]>([])
const selectedMunicipio = ref('Tartagal')
const localidadesCensales = ref<any[]>([])
const selectedLocalidadCensal = ref('Tartagal')
const asentamientos = ref<any[]>([])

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
  if (!selectedLocalidadCensal.value || !localidadesCensales.value.some(l => l.nombre === selectedLocalidadCensal.value)) {
    selectedLocalidadCensal.value = localidadesCensales.value[0]?.nombre
  }
}

async function fetchAsentamientos(provincia: string, municipio: string, localidadCensal: string) {
  if (!provincia || !municipio || !localidadCensal) {
    asentamientos.value = []
    return
  }
  const url = `https://apis.datos.gob.ar/georef/api/asentamientos?provincia=${encodeURIComponent(provincia)}&municipio=${encodeURIComponent(municipio)}&localidad_censal=${encodeURIComponent(localidadCensal)}&orden=id&aplanar=true&campos=completo&max=100&inicio=0&exacto=true&formato=json`
  const data = await (await fetch(url)).json()
  asentamientos.value = data.asentamientos || []
}

const markers = computed<GeorefMapMarker[]>(() =>
  asentamientos.value
    .filter(a => typeof a.centroide_lat === 'number' && typeof a.centroide_lon === 'number')
    .map(a => ({
      lat: a.centroide_lat,
      lon: a.centroide_lon,
      title: a.nombre,
      badge: a.categoria || 'Asentamiento',
      subtitle: `${a.municipio_nombre || ''}${a.provincia_nombre ? `, ${a.provincia_nombre}` : ''}`,
      color: '#9333ea',
    })),
)

onMounted(fetchProvincias)

watch(selectedProvincia, async (prov) => {
  if (prov) await fetchMunicipios(prov)
}, { immediate: true })

watch(selectedMunicipio, async (mun) => {
  if (selectedProvincia.value && mun) await fetchLocalidadesCensales(selectedProvincia.value, mun)
}, { immediate: true })

watch(selectedLocalidadCensal, async (loc) => {
  if (selectedProvincia.value && selectedMunicipio.value && loc) {
    await fetchAsentamientos(selectedProvincia.value, selectedMunicipio.value, loc)
  }
}, { immediate: true })
</script>

<template>
  <div class="relative space-y-4">
    <ExamplesExampleToolbar :sticky="false">
      <div class="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3">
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
        <UFormField v-if="localidadesCensales?.length" label="Localidad Censal">
          <USelect
            v-model="selectedLocalidadCensal"
            :items="localidadesCensales.map(l => l.nombre)"
            class="w-full"
          />
        </UFormField>
      </div>
    </ExamplesExampleToolbar>

    <SitesGeorefGeorefMap
      :markers="markers"
      :caption="`Asentamientos de ${selectedLocalidadCensal}, ${selectedMunicipio}, ${selectedProvincia}`"
      height="360px"
    />

    <ExamplesExampleDataTable
      title="Asentamientos"
      :rows="asentamientos"
      :columns="[
        { key: 'nombre', label: 'Nombre' },
        { key: 'categoria', label: 'Categoría', badge: true },
        { key: 'fuente', label: 'Fuente', badge: true },
        { key: 'centroide_lat', label: 'Latitud', align: 'right', format: (v: any) => (typeof v === 'number' ? v.toFixed(4) : '—') },
        { key: 'centroide_lon', label: 'Longitud', align: 'right', format: (v: any) => (typeof v === 'number' ? v.toFixed(4) : '—') },
        { key: 'departamento_nombre', label: 'Departamento' },
        { key: 'municipio_nombre', label: 'Municipio' },
        { key: 'provincia_nombre', label: 'Provincia' },
        { key: 'localidad_censal_nombre', label: 'Localidad Censal' },
      ]"
      search-placeholder="Filtrar asentamientos..."
    />
  </div>
</template>
