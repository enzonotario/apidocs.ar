<script setup>
import { Chart as ChartJS, CategoryScale, Legend, LinearScale, LineElement, PointElement, Title, Tooltip } from 'chart.js'
import { computed, onMounted, ref } from 'vue'
import { Line } from 'vue-chartjs'

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend)

const props = defineProps({
  urlBase: { type: String, required: true },
  defaultTicker: { type: String, default: 'GGAL' },
})

const { isDark } = useColorTheme()
const ticker = ref(props.defaultTicker)
const data = ref([])
const loading = ref(false)
const error = ref(null)
const timeRange = ref('all')

async function fetchData() {
  if (!ticker.value) return
  loading.value = true
  error.value = null
  try {
    const response = await fetch(`${props.urlBase}${ticker.value}`)
    if (!response.ok) throw new Error(`HTTP ${response.status}`)
    data.value = await response.json()
  }
  catch (err) {
    error.value = err.message
    data.value = []
  }
  finally {
    loading.value = false
  }
}

const filteredData = computed(() => {
  if (!data.value.length) return []
  const sorted = [...data.value].sort((a, b) => new Date(a.date) - new Date(b.date))
  if (timeRange.value === 'all') return sorted
  const now = new Date()
  const years = timeRange.value === '1year' ? 1 : 5
  const cutoff = new Date(now.getFullYear() - years, now.getMonth(), now.getDate())
  return sorted.filter(item => new Date(item.date) >= cutoff)
})

const chartData = computed(() => {
  if (!filteredData.value.length) return null
  return {
    labels: filteredData.value.map(item =>
      new Date(item.date).toLocaleDateString('es-AR', { day: '2-digit', month: '2-digit', year: '2-digit' }),
    ),
    datasets: [{
      label: `${ticker.value.toUpperCase()} - Cierre`,
      data: filteredData.value.map(item => item.c),
      borderColor: isDark.value ? 'rgba(56, 189, 248, 1)' : 'rgba(2, 132, 199, 1)',
      backgroundColor: isDark.value ? 'rgba(56, 189, 248, 0.2)' : 'rgba(2, 132, 199, 0.15)',
      borderWidth: 2,
      tension: 0.1,
      pointRadius: filteredData.value.length > 200 ? 0 : 2,
    }],
  }
})

const chartOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: { position: 'top' },
    title: { display: false },
    tooltip: {
      callbacks: {
        label: ctx => `${ctx.dataset.label}: ${new Intl.NumberFormat('es-AR', { maximumFractionDigits: 2 }).format(ctx.parsed.y)}`,
      },
    },
  },
  scales: {
    y: {
      beginAtZero: false,
      ticks: {
        callback: v => new Intl.NumberFormat('es-AR', { notation: 'compact', maximumFractionDigits: 1 }).format(v),
      },
    },
    x: { title: { display: true, text: 'Fecha' } },
  },
}

const fmt = n => n != null ? new Intl.NumberFormat('es-AR', { maximumFractionDigits: 2 }).format(n) : '-'
const fmtPct = n => n != null ? `${(n * 100).toFixed(2)}%` : '-'

onMounted(fetchData)
</script>

<template>
  <div class="relative space-y-6">
    <ExamplesExampleToolbar>
      <div class="flex flex-col gap-3 sm:flex-row sm:items-end">
        <UFormField label="Ticker" class="flex-1">
          <UInput
            v-model="ticker"
            :placeholder="`Ej: ${defaultTicker}`"
            class="w-full"
            :ui="{ base: 'uppercase' }"
            @keyup.enter="fetchData"
          />
        </UFormField>
        <UButton
          label="Buscar"
          icon="i-lucide-search"
          :loading="loading"
          @click="fetchData"
        />
      </div>
    </ExamplesExampleToolbar>

    <ExamplesExampleLoading v-if="loading" />
    <ExamplesExampleError v-else-if="error" :message="error" @retry="fetchData" />

    <div v-else-if="data.length > 0" class="space-y-6">
      <UCard v-if="chartData" variant="outline">
        <div class="mb-4 flex justify-end gap-2">
          <UButton
            v-for="range in [{ key: '1year', label: '1 año' }, { key: '5years', label: '5 años' }, { key: 'all', label: 'Todo' }]"
            :key="range.key"
            :label="range.label"
            size="sm"
            :color="timeRange === range.key ? 'primary' : 'neutral'"
            :variant="timeRange === range.key ? 'solid' : 'soft'"
            @click="timeRange = range.key"
          />
        </div>
        <div class="h-[400px]">
          <Line :data="chartData" :options="chartOptions" />
        </div>
      </UCard>

      <div class="space-y-2">
        <div class="flex items-center justify-between">
          <h3 class="!m-0 text-base font-semibold">
            Datos Históricos OHLCV — {{ ticker.toUpperCase() }}
          </h3>
          <UBadge color="neutral" variant="subtle">
            {{ filteredData.length }} registros
          </UBadge>
        </div>

        <div class="max-h-96 overflow-y-auto rounded-lg border border-default">
          <table>
            <thead>
              <tr>
                <th>Fecha</th>
                <th>Apertura</th>
                <th>Máximo</th>
                <th>Mínimo</th>
                <th>Cierre</th>
                <th>Volumen</th>
                <th>Ret. Diario</th>
                <th>Ret. Ajust.</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="item in [...filteredData].reverse()" :key="item.date">
                <td>{{ new Date(item.date).toLocaleDateString('es-AR') }}</td>
                <td>{{ fmt(item.o) }}</td>
                <td>{{ fmt(item.h) }}</td>
                <td>{{ fmt(item.l) }}</td>
                <td class="font-semibold">{{ fmt(item.c) }}</td>
                <td>{{ fmt(item.v) }}</td>
                <td>
                  <UBadge
                    :color="item.dr > 0 ? 'success' : item.dr < 0 ? 'error' : 'neutral'"
                    variant="subtle"
                  >
                    {{ fmtPct(item.dr) }}
                  </UBadge>
                </td>
                <td>{{ fmtPct(item.sa) }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <ExamplesExampleEmpty v-else message="Ingresá un ticker y hacé click en Buscar" />
  </div>
</template>
