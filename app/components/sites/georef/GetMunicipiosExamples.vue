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

async function fetchProvincias() {
  const provData = await (await fetch('https://apis.datos.gob.ar/georef/api/provincias?orden=id&aplanar=true&campos=estandar&max=30&inicio=0&exacto=true&formato=json')).json()
  provincias.value = provData.provincias
}

async function fetchMunicipios(provinciaNombre) {
  const url = `https://apis.datos.gob.ar/georef/api/municipios?provincia=${encodeURIComponent(provinciaNombre)}&orden=id&aplanar=true&campos=completo&max=1000&inicio=0&exacto=true&formato=json`
  const data = await (await fetch(url)).json()
  municipios.value = data.municipios
}

function getBounds(muns) {
  if (!muns.length) return { minLat: -34, maxLat: -30, minLon: -63, maxLon: -60 }
  let minLat = Infinity, maxLat = -Infinity, minLon = Infinity, maxLon = -Infinity
  for (const m of muns) {
    if (m.centroide_lat < minLat) minLat = m.centroide_lat
    if (m.centroide_lat > maxLat) maxLat = m.centroide_lat
    if (m.centroide_lon < minLon) minLon = m.centroide_lon
    if (m.centroide_lon > maxLon) maxLon = m.centroide_lon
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

const chartOptionsRef = ref({
  responsive: true,
  plugins: {
    legend: { display: false },
    tooltip: {
      callbacks: {
        label: function(context) {
          const d = context.raw
          return `${d.nombre}: (${d.y.toFixed(2)}, ${d.x.toFixed(2)})`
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
      pan: {
        enabled: true,
        mode: 'xy',
        modifierKey: null
      },
      zoom: {
        wheel: {
          enabled: true
        },
        pinch: {
          enabled: true
        },
        mode: 'xy'
      }
    }
  },
  scales: {
    x: {
      title: { display: true, text: 'Longitud' },
      min: undefined,
      max: undefined
    },
    y: {
      title: { display: true, text: 'Latitud' },
      min: undefined,
      max: undefined
    }
  }
})

onMounted(async () => {
  await fetchProvincias()
})

watch(selectedProvincia, async (prov) => {
  if (prov) {
    await fetchMunicipios(prov)
    await nextTick()
    const bounds = getBounds(municipios.value)
    chartOptionsRef.value.scales.x.min = bounds.minLon
    chartOptionsRef.value.scales.x.max = bounds.maxLon
    chartOptionsRef.value.scales.y.min = bounds.minLat
    chartOptionsRef.value.scales.y.max = bounds.maxLat
  }
}, { immediate: true })

const chartData = computed(() => ({
  datasets: [
    {
      label: 'Municipios',
      data: municipios.value.map(m => ({
        x: m.centroide_lon,
        y: m.centroide_lat,
        nombre: m.nombre_completo
      })),
      backgroundColor: isDark.value ? 'rgba(255,255,255,0.8)' : 'rgba(54,162,235,0.8)',
      pointRadius: 7,
      pointHoverRadius: 10
    }
  ]
}))
</script>

<template>
  <div class="relative space-y-6">
    <ExamplesExampleToolbar>
      <UFormField label="Provincia" class="max-w-xs">
        <USelect
          v-model="selectedProvincia"
          :items="provincias.map(p => p.nombre)"
          class="w-full"
        />
      </UFormField>
    </ExamplesExampleToolbar>

    <UCard variant="outline">
      <template #header>
        <h3 class="!m-0 text-base font-semibold">
          Distribución geográfica de Municipios de {{ selectedProvincia }}
        </h3>
      </template>
      <Scatter :data="chartData" :options="chartOptionsRef" :plugins="[ChartDataLabels, zoomPlugin]" :width="500" :height="400"/>
    </UCard>

    <ExamplesExampleDataTable
      :title="`Municipios de ${selectedProvincia}`"
      :rows="municipios"
      :columns="[
        { key: 'nombre_completo', label: 'Nombre completo' },
        { key: 'nombre', label: 'Nombre' },
        { key: 'categoria', label: 'Categoría', badge: true },
        { key: 'fuente', label: 'Fuente', badge: true },
        { key: 'centroide_lat', label: 'Latitud', align: 'right', format: (v) => (typeof v === 'number' ? v.toFixed(4) : '—') },
        { key: 'centroide_lon', label: 'Longitud', align: 'right', format: (v) => (typeof v === 'number' ? v.toFixed(4) : '—') },
        { key: 'provincia_interseccion', label: 'Intersección prov.', align: 'right', format: (v) => (typeof v === 'number' ? v.toFixed(4) : '—') },
      ]"
      search-placeholder="Filtrar municipios..."
    />
  </div>
</template>
