<script setup>
import { computed } from 'vue'
import { Scatter } from 'vue-chartjs'
import { Chart as ChartJS, Legend, LinearScale, PointElement, Title, Tooltip } from 'chart.js'
import ChartDataLabels from 'chartjs-plugin-datalabels'
import zoomPlugin from 'chartjs-plugin-zoom'
ChartJS.register(Title, Tooltip, Legend, PointElement, LinearScale, ChartDataLabels, zoomPlugin)

const props = defineProps({
  operationId: {
    type: String,
    required: true
  }
})

const { isDark } = useColorTheme()

const data = await (await fetch('https://apis.datos.gob.ar/georef/api/provincias?orden=id&aplanar=true&campos=completo&max=30&inicio=0&exacto=true&formato=json')).json()

const chartData = computed(() => {
  return {
    datasets: [
      {
        label: 'Provincias',
        data: data.provincias.map(p => ({
          x: p.centroide_lon,
          y: p.centroide_lat,
          nombre: p.nombre,
          nombre_completo: p.nombre_completo
        })),
        backgroundColor: isDark.value ? 'rgba(255, 255, 255, 0.8)' : 'rgba(54,162,235,0.8)',
        pointRadius: 7,
        pointHoverRadius: 10
      }
    ]
  }
})

const chartOptions = computed(() => {
  return {
    responsive: true,
    plugins: {
      legend: { display: false },
      tooltip: {
        callbacks: {
          label: function(context) {
            const d = context.raw
            return `${d.nombre_completo}: (${d.y.toFixed(2)}, ${d.x.toFixed(2)})`
          }
        }
      },
      datalabels: {
        align: 'top',
        anchor: 'end',
        font: { size: 10 },
        formatter: function(value) {
          return value.nombre_completo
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
        min: -90,
        max: -20
      },
      y: {
        title: { display: true, text: 'Latitud' },
        min: -90,
        max: -10
      }
    }
  }
})
</script>

<template>
  <h3>Distribución geográfica</h3>
  <Scatter :data="chartData" :options="chartOptions" :plugins="[ChartDataLabels, zoomPlugin]" :width="500" :height="400"/>

  <ExamplesExampleDataTable
    title="Provincias de Argentina"
    :rows="data.provincias"
    :columns="[
      { key: 'nombre', label: 'Nombre' },
      { key: 'nombre_completo', label: 'Nombre Completo' },
      { key: 'categoria', label: 'Categoría', badge: true },
      { key: 'centroide_lat', label: 'Latitud', align: 'right', format: (v) => (typeof v === 'number' ? v.toFixed(2) : '—') },
      { key: 'centroide_lon', label: 'Longitud', align: 'right', format: (v) => (typeof v === 'number' ? v.toFixed(2) : '—') },
      { key: 'iso_nombre', label: 'ISO Nombre' },
      { key: 'fuente', label: 'Fuente', badge: true },
    ]"
    :page-size="25"
    search-placeholder="Filtrar provincias..."
  />
</template>
