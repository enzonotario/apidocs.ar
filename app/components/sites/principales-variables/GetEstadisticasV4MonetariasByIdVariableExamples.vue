<script setup>
import { Chart as ChartJS, CategoryScale, Legend, LinearScale, LineElement, PointElement, Title, Tooltip } from 'chart.js'
import { onMounted, ref, watch } from 'vue'
import { Line } from 'vue-chartjs'

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend)

const { isDark } = useColorTheme()

const variableData = ref(null)
const variableMetadata = ref(null)
const loading = ref(false)
const error = ref(null)
const idVariable = ref(1)
const timeRange = ref('all')
const limit = ref(100)

const chartData = ref(null)
const chartOptions = ref({
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: { position: 'top' },
    title: { display: true, text: 'Estadísticas Monetarias BCRA' },
    tooltip: {
      callbacks: {
        label(context) {
          let label = context.dataset.label || ''
          if (label) label += ': '
          if (context.parsed.y !== null) {
            label += new Intl.NumberFormat('es-AR').format(context.parsed.y)
          }
          return label
        },
      },
    },
  },
  scales: {
    y: {
      beginAtZero: false,
      ticks: {
        callback(value) {
          if (Math.abs(value) >= 1_000_000) {
            return new Intl.NumberFormat('es-AR', { notation: 'compact', compactDisplay: 'short', maximumFractionDigits: 1 }).format(value)
          }
          if (Math.abs(value) >= 1_000) {
            return new Intl.NumberFormat('es-AR', { maximumFractionDigits: 0 }).format(value)
          }
          return new Intl.NumberFormat('es-AR', { maximumFractionDigits: 2 }).format(value)
        },
      },
    },
    x: { title: { display: true, text: 'Fecha' } },
  },
})

async function fetchVariableMetadata(id) {
  if (!id) return null
  try {
    const response = await fetch(`https://api.bcra.gob.ar/estadisticas/v4.0/Monetarias?IdVariable=${id}&Limit=1`)
    const data = await response.json()
    if (data.status === 200 && data.results?.length > 0) {
      return data.results[0]
    }
  }
  catch (err) {
    console.error('Error al cargar metadatos:', err)
  }
  return null
}

async function fetchVariableData(id) {
  if (!id) return
  loading.value = true
  error.value = null

  try {
    const [metadataResponse, dataResponse] = await Promise.all([
      fetchVariableMetadata(id),
      fetch(`https://api.bcra.gob.ar/estadisticas/v4.0/Monetarias/${id}?Limit=${limit.value}&Offset=0`),
    ])

    const data = await dataResponse.json()
    if (data.status === 200 && data.results?.length > 0) {
      variableData.value = data.results[0]
      variableMetadata.value = metadataResponse
      updateChart()
    }
    else {
      error.value = 'Respuesta inválida de la API del BCRA'
      variableData.value = null
      variableMetadata.value = null
      chartData.value = null
    }
  }
  catch (err) {
    error.value = err.message
    variableData.value = null
    variableMetadata.value = null
    chartData.value = null
  }
  finally {
    loading.value = false
  }
}

function filterDataByTimeRange() {
  if (!variableData.value?.detalle?.length) return []
  const sortedData = [...variableData.value.detalle].sort((a, b) => new Date(a.fecha) - new Date(b.fecha))
  if (timeRange.value === 'all') return sortedData

  const cutoffDate = new Date()
  cutoffDate.setFullYear(cutoffDate.getFullYear() - (timeRange.value === '1year' ? 1 : 5))
  return sortedData.filter(item => new Date(item.fecha) >= cutoffDate)
}

function updateChart() {
  const filteredData = filterDataByTimeRange()
  if (!filteredData.length) {
    chartData.value = null
    return
  }

  const labels = filteredData.map(item =>
    new Date(item.fecha).toLocaleDateString('es-AR', { day: '2-digit', month: '2-digit', year: 'numeric' }),
  )
  const values = filteredData.map(item => item.valor)
  const chartLabel = variableMetadata.value?.descripcion || `Variable ${variableData.value.idVariable}`

  chartData.value = {
    labels,
    datasets: [{
      label: chartLabel,
      data: values,
      borderColor: isDark.value ? 'rgba(56, 189, 248, 1)' : 'rgba(2, 132, 199, 1)',
      backgroundColor: isDark.value ? 'rgba(56, 189, 248, 0.2)' : 'rgba(2, 132, 199, 0.15)',
      borderWidth: 2,
      tension: 0.1,
    }],
  }

  chartOptions.value.plugins.title.text = variableMetadata.value
    ? `${variableMetadata.value.descripcion} (ID: ${variableData.value.idVariable})`
    : `Variable ${variableData.value.idVariable}`

  if (variableMetadata.value?.unidadExpresion) {
    chartOptions.value.scales.y.title = { display: true, text: variableMetadata.value.unidadExpresion }
  }
}

function handleIdChange() {
  if (idVariable.value) fetchVariableData(idVariable.value)
}

watch([timeRange, isDark], updateChart)

onMounted(() => fetchVariableData(idVariable.value))
</script>

<template>
  <div class="relative space-y-6">
    <ExamplesExampleToolbar>
      <div class="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <UFormField label="ID Variable">
          <UInput
            v-model.number="idVariable"
            type="number"
            min="1"
            class="w-full"
            @keyup.enter="handleIdChange"
          />
        </UFormField>

        <UFormField label="Límite">
          <UInput
            v-model.number="limit"
            type="number"
            min="1"
            max="1000"
            class="w-full"
            @keyup.enter="handleIdChange"
          />
        </UFormField>

        <div class="flex items-end">
          <UButton
            label="Buscar"
            icon="i-lucide-search"
            :loading="loading"
            block
            @click="handleIdChange"
          />
        </div>
      </div>
    </ExamplesExampleToolbar>

    <ExamplesExampleLoading v-if="loading" />

    <ExamplesExampleError
      v-else-if="error"
      :message="error"
      @retry="handleIdChange"
    />

    <div v-else-if="variableData" class="space-y-6">
      <UCard v-if="variableMetadata" variant="subtle">
        <template #header>
          <div class="flex flex-wrap items-center justify-between gap-2">
            <h3 class="!m-0 text-base font-semibold">
              {{ variableMetadata.descripcion }}
            </h3>
            <UBadge color="primary" variant="subtle">
              ID {{ variableMetadata.idVariable }}
            </UBadge>
          </div>
        </template>

        <div class="grid grid-cols-1 gap-3 text-sm sm:grid-cols-2 md:grid-cols-3">
          <div><span class="text-muted">Categoría:</span> <strong class="ml-1">{{ variableMetadata.categoria }}</strong></div>
          <div><span class="text-muted">Tipo Serie:</span> <strong class="ml-1">{{ variableMetadata.tipoSerie }}</strong></div>
          <div><span class="text-muted">Periodicidad:</span> <strong class="ml-1">{{ variableMetadata.periodicidad }}</strong></div>
          <div><span class="text-muted">Unidad:</span> <strong class="ml-1">{{ variableMetadata.unidadExpresion }}</strong></div>
          <div><span class="text-muted">Moneda:</span> <strong class="ml-1">{{ variableMetadata.moneda }}</strong></div>
          <div><span class="text-muted">Primera Fecha:</span> <strong class="ml-1">{{ new Date(variableMetadata.primerFechaInformada).toLocaleDateString('es-AR') }}</strong></div>
          <div><span class="text-muted">Última Fecha:</span> <strong class="ml-1">{{ new Date(variableMetadata.ultFechaInformada).toLocaleDateString('es-AR') }}</strong></div>
          <div><span class="text-muted">Último Valor:</span> <strong class="ml-1">{{ new Intl.NumberFormat('es-AR', { maximumFractionDigits: 2 }).format(variableMetadata.ultValorInformado) }}</strong></div>
        </div>
      </UCard>

      <UCard v-if="chartData" variant="outline">
        <div class="mb-4 flex justify-end gap-2">
          <UButton
            v-for="opt in [{ id: '1year', label: '1 año' }, { id: '5years', label: '5 años' }, { id: 'all', label: 'Todo' }]"
            :key="opt.id"
            :label="opt.label"
            size="sm"
            :color="timeRange === opt.id ? 'primary' : 'neutral'"
            :variant="timeRange === opt.id ? 'solid' : 'soft'"
            @click="timeRange = opt.id"
          />
        </div>
        <div class="h-[400px]">
          <Line :data="chartData" :options="chartOptions" />
        </div>
      </UCard>

      <div v-if="variableData.detalle?.length" class="space-y-2">
        <div class="flex items-center justify-between">
          <h3 class="!m-0 text-base font-semibold">
            Datos Históricos
          </h3>
          <UBadge color="neutral" variant="subtle">
            {{ variableData.detalle.length }} registros
          </UBadge>
        </div>

        <div class="max-h-96 overflow-y-auto rounded-lg border border-default">
          <table>
            <thead>
              <tr>
                <th>Fecha</th>
                <th>Valor</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="(item, index) in variableData.detalle.slice().reverse()" :key="index">
                <td>{{ new Date(item.fecha).toLocaleDateString('es-AR') }}</td>
                <td>{{ new Intl.NumberFormat('es-AR', { maximumFractionDigits: 2 }).format(item.valor) }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <ExamplesExampleEmpty v-else message="No hay datos disponibles" />
  </div>
</template>
