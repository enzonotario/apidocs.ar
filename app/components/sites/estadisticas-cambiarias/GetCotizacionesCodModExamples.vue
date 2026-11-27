<script setup>
import { Chart as ChartJS, CategoryScale, Legend, LinearScale, LineElement, PointElement, Title, Tooltip } from 'chart.js'
import { format, isAfter, subYears } from 'date-fns'
import { computed, onMounted, ref, watch } from 'vue'
import { Line } from 'vue-chartjs'

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend)

const { isDark } = useColorTheme()

const currencies = ref([])
const selectedCurrency = ref('USD')
const cotizacionesData = ref([])
const loading = ref(false)
const error = ref(null)
const timeRange = ref('1year')

const currencyItems = computed(() =>
  currencies.value.map(c => ({ label: `${c.denominacion} (${c.codigo})`, value: c.codigo })),
)

const chartData = ref(null)
const chartOptions = ref({
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: { position: 'top' },
    title: { display: true, text: 'Cotizaciones BCRA' },
  },
  scales: {
    y: { beginAtZero: false, title: { display: true, text: 'Cotización' } },
    x: { title: { display: true, text: 'Fecha' } },
  },
})

async function fetchCurrencies() {
  loading.value = true
  error.value = null
  try {
    const response = await fetch('https://api.bcra.gob.ar/estadisticascambiarias/v1.0/Maestros/Divisas')
    const data = await response.json()
    if (data.status === 200 && data.results) {
      currencies.value = data.results
    }
    else {
      error.value = 'Respuesta inválida al cargar divisas'
    }
  }
  catch (err) {
    error.value = err.message
  }
  finally {
    loading.value = false
  }
}

async function fetchCotizaciones(currencyCode) {
  if (!currencyCode) return
  loading.value = true
  error.value = null
  try {
    const fechaHasta = format(new Date(), 'yyyy-MM-dd')
    const response = await fetch(`https://api.bcra.gob.ar/estadisticascambiarias/v1.0/Cotizaciones/${currencyCode}?fechaDesde=1992-01-02&fechaHasta=${fechaHasta}`)
    const data = await response.json()
    if (data.status === 200 && data.results) {
      cotizacionesData.value = data.results.reverse()
      updateChart()
    }
    else {
      error.value = 'Respuesta inválida al cargar cotizaciones'
      cotizacionesData.value = []
      chartData.value = null
    }
  }
  catch (err) {
    error.value = err.message
    cotizacionesData.value = []
    chartData.value = null
  }
  finally {
    loading.value = false
  }
}

function filterDataByTimeRange() {
  if (!cotizacionesData.value.length) return []
  if (timeRange.value === 'all') return cotizacionesData.value
  const years = timeRange.value === '1year' ? 1 : timeRange.value === '3years' ? 3 : 5
  const cutoff = subYears(new Date(), years)
  return cotizacionesData.value.filter(item =>
    isAfter(new Date(item.fecha), cutoff) || new Date(item.fecha).getTime() === cutoff.getTime(),
  )
}

function updateChart() {
  const filtered = filterDataByTimeRange()
  if (!filtered.length) return

  const labels = filtered.map(item => format(new Date(item.fecha), 'dd/MM/yyyy'))
  const values = filtered.map(item => item.detalle?.[0]?.tipoCotizacion ?? null).filter(v => v !== null)
  const currencyDescription = filtered[0]?.detalle?.[0]?.descripcion || selectedCurrency.value

  chartData.value = {
    labels,
    datasets: [{
      label: currencyDescription,
      data: values,
      borderColor: isDark.value ? 'rgba(56, 189, 248, 1)' : 'rgba(2, 132, 199, 1)',
      backgroundColor: isDark.value ? 'rgba(56, 189, 248, 0.2)' : 'rgba(2, 132, 199, 0.15)',
      borderWidth: 2,
      tension: 0.1,
    }],
  }
  chartOptions.value.plugins.title.text = `Cotizaciones ${currencyDescription}`
}

watch(selectedCurrency, val => val && fetchCotizaciones(val))
watch([timeRange, isDark], updateChart)

onMounted(async () => {
  await fetchCurrencies()
  if (selectedCurrency.value) await fetchCotizaciones(selectedCurrency.value)
})
</script>

<template>
  <div class="relative space-y-6">
    <ExamplesExampleToolbar>
      <UFormField label="Moneda" class="max-w-sm">
        <USelect
          v-model="selectedCurrency"
          :items="currencyItems"
          value-key="value"
          class="w-full"
        />
      </UFormField>
    </ExamplesExampleToolbar>

    <ExamplesExampleLoading v-if="loading" />
    <ExamplesExampleError
      v-else-if="error"
      :message="error"
      @retry="selectedCurrency ? fetchCotizaciones(selectedCurrency) : fetchCurrencies()"
    />

    <div v-else class="space-y-6">
      <UCard v-if="chartData" variant="outline">
        <div class="mb-4 flex justify-end gap-2">
          <UButton
            v-for="opt in [{ id: '1year', label: '1 año' }, { id: '3years', label: '3 años' }, { id: '5years', label: '5 años' }, { id: 'all', label: 'Todo' }]"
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

      <UCard v-if="cotizacionesData.length > 0" variant="subtle">
        <template #header>
          <h3 class="!m-0 text-base font-semibold">
            Última cotización disponible
          </h3>
        </template>
        <div class="space-y-1 text-sm">
          <p class="!m-0">
            <span class="text-muted">Fecha:</span>
            <strong class="ml-1">{{ format(new Date(cotizacionesData[cotizacionesData.length - 1].fecha), 'dd/MM/yyyy') }}</strong>
          </p>
          <p v-if="cotizacionesData[cotizacionesData.length - 1].detalle?.length" class="!m-0">
            <span class="text-muted">Cotización:</span>
            <strong class="ml-1">{{ cotizacionesData[cotizacionesData.length - 1].detalle[0].tipoCotizacion }}</strong>
          </p>
        </div>
      </UCard>
    </div>
  </div>
</template>
