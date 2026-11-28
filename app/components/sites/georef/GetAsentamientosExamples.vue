<script setup>
import { ref, computed, watch, onMounted, nextTick } from 'vue'
import { Scatter } from 'vue-chartjs'
import { Chart as ChartJS, Legend, LinearScale, PointElement, Title, Tooltip } from 'chart.js'
import ChartDataLabels from 'chartjs-plugin-datalabels'
import zoomPlugin from 'chartjs-plugin-zoom'
ChartJS.register(Title, Tooltip, Legend, PointElement, LinearScale, ChartDataLabels, zoomPlugin)

const { isDark } = useColorTheme()

const provincias = ref([])
const selectedProvincia = ref('Salta')
const municipios = ref([])
const selectedMunicipio = ref('Tartagal')
const localidadesCensales = ref([])
const selectedLocalidadCensal = ref('Tartagal')
const asentamientos = ref([])

async function fetchProvincias() {
  const provData = await (await fetch('https://apis.datos.gob.ar/georef/api/provincias?orden=id&aplanar=true&campos=estandar&max=30&inicio=0&exacto=true&formato=json')).json()
  provincias.value = provData.provincias
}

async function fetchMunicipios(provinciaNombre) {
  const url = `https://apis.datos.gob.ar/georef/api/municipios?provincia=${encodeURIComponent(provinciaNombre)}&orden=id&aplanar=true&campos=completo&max=100&inicio=0&exacto=true&formato=json`
  const data = await (await fetch(url)).json()
  municipios.value = data.municipios
  if (!selectedMunicipio.value || !municipios.value.some(m => m.nombre === selectedMunicipio.value)) {
    selectedMunicipio.value = municipios.value[0]?.nombre
  }
}

async function fetchLocalidadesCensales(provinciaNombre, municipioNombre) {
  const url = `https://apis.datos.gob.ar/georef/api/localidades-censales?provincia=${encodeURIComponent(provinciaNombre)}&municipio=${encodeURIComponent(municipioNombre)}&orden=id&aplanar=true&campos=completo&max=1000&inicio=0&exacto=true&formato=json`
  const data = await (await fetch(url)).json()
  localidadesCensales.value = data.localidades_censales
  if (!selectedLocalidadCensal.value || !localidadesCensales.value.some(l => l.nombre === selectedLocalidadCensal.value)) {
    selectedLocalidadCensal.value = localidadesCensales.value[0]?.nombre
  }
}

async function fetchAsentamientos(provincia, municipio, localidadCensal) {
  if (!provincia || !municipio || !localidadCensal) {
    asentamientos.value = []
    return
  }
  const url = `https://apis.datos.gob.ar/georef/api/asentamientos?provincia=${encodeURIComponent(provincia)}&municipio=${encodeURIComponent(municipio)}&localidad_censal=${encodeURIComponent(localidadCensal)}&orden=id&aplanar=true&campos=completo&max=10&inicio=0&exacto=true&formato=json`
  const data = await (await fetch(url)).json()
  asentamientos.value = data.asentamientos || []
}

function getBounds(items, latKey = 'centroide_lat', lonKey = 'centroide_lon') {
  if (!items.length) return { minLat: -34, maxLat: -30, minLon: -63, maxLon: -60 }
  let minLat = Infinity, maxLat = -Infinity, minLon = Infinity, maxLon = -Infinity
  for (const m of items) {
    if (m[latKey] < minLat) minLat = m[latKey]
    if (m[latKey] > maxLat) maxLat = m[latKey]
    if (m[lonKey] < minLon) minLon = m[lonKey]
    if (m[lonKey] > maxLon) maxLon = m[lonKey]
  }
  const padLat = (maxLat - minLat) * 0.1 || 0.1
  const padLon = (maxLon - minLon) * 0.1 || 0.1
  return {
    minLat: minLat - padLat,
    maxLat: maxLat + padLat,
    minLon: minLon - padLon,
    maxLon: maxLon + padLon
  }
}

const chartOptionsAsentamientos = ref({
  responsive: true,
  plugins: {
    legend: { display: false },
    tooltip: {
      callbacks: {
        label: function(context) {
          const d = context.raw
          return `${d.nombre}: (${d.y?.toFixed(4)}, ${d.x?.toFixed(4)})`
        }
      }
    },
    datalabels: {
      align: 'top',
      anchor: 'end',
      font: { size: 10 },
      formatter: function(value) {
        return value.nombre
      },
      color: isDark.value ? 'white' : 'black'
    },
    zoom: {
      pan: { enabled: true, mode: 'xy', modifierKey: null },
      zoom: {
        wheel: { enabled: true },
        pinch: { enabled: true },
        mode: 'xy'
      }
    }
  },
  scales: {
    x: { title: { display: true, text: 'Longitud' }, min: undefined, max: undefined },
    y: { title: { display: true, text: 'Latitud' }, min: undefined, max: undefined }
  }
})

const chartDataAsentamientos = computed(() => ({
  datasets: [
    {
      label: 'Asentamientos',
      data: asentamientos.value.map(a => ({
        x: a.centroide_lon,
        y: a.centroide_lat,
        nombre: a.nombre
      })),
      backgroundColor: isDark.value ? 'rgba(255,255,255,0.8)' : 'rgba(255,206,86,0.8)',
      pointRadius: 10,
      pointHoverRadius: 13
    }
  ]
}))

onMounted(async () => {
  await fetchProvincias()
})

watch(selectedProvincia, async (prov) => {
  if (prov) {
    await fetchMunicipios(prov)
  }
}, { immediate: true })

watch(selectedMunicipio, async (mun) => {
  if (selectedProvincia.value && mun) {
    await fetchLocalidadesCensales(selectedProvincia.value, mun)
  }
}, { immediate: true })

watch(selectedLocalidadCensal, async (loc) => {
  if (selectedProvincia.value && selectedMunicipio.value && loc) {
    await fetchAsentamientos(selectedProvincia.value, selectedMunicipio.value, loc)
    await nextTick()
    const bounds = getBounds(asentamientos.value)
    chartOptionsAsentamientos.value.scales.x.min = bounds.minLon
    chartOptionsAsentamientos.value.scales.x.max = bounds.maxLon
    chartOptionsAsentamientos.value.scales.y.min = bounds.minLat
    chartOptionsAsentamientos.value.scales.y.max = bounds.maxLat
  }
}, { immediate: true })
</script>

<template>
  <div class="relative space-y-6">
    <ExamplesExampleToolbar>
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

    <UCard variant="outline">
      <template #header>
        <h3 class="!m-0 text-base font-semibold">
          Distribución geográfica de Asentamientos de {{ selectedLocalidadCensal }}, {{ selectedMunicipio }}, {{ selectedProvincia }}
        </h3>
      </template>
      <Scatter :data="chartDataAsentamientos" :options="chartOptionsAsentamientos" :plugins="[ChartDataLabels, zoomPlugin]" :width="500" :height="400"/>
    </UCard>

    <ExamplesExampleDataTable
      title="Asentamientos"
      :rows="asentamientos"
      :columns="[
        { key: 'nombre', label: 'Nombre' },
        { key: 'categoria', label: 'Categoría', badge: true },
        { key: 'fuente', label: 'Fuente', badge: true },
        { key: 'centroide_lat', label: 'Latitud', align: 'right', format: (v) => (typeof v === 'number' ? v.toFixed(4) : '—') },
        { key: 'centroide_lon', label: 'Longitud', align: 'right', format: (v) => (typeof v === 'number' ? v.toFixed(4) : '—') },
        { key: 'departamento_nombre', label: 'Departamento' },
        { key: 'municipio_nombre', label: 'Municipio' },
        { key: 'provincia_nombre', label: 'Provincia' },
        { key: 'localidad_censal_nombre', label: 'Localidad Censal' },
      ]"
      search-placeholder="Filtrar asentamientos..."
    />
  </div>
</template>
