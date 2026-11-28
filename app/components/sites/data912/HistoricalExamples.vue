<script setup lang="ts">
import type { TableColumn } from '~/components/examples/ExampleDataTable.vue'
import { Chart as ChartJS, CategoryScale, Legend, LinearScale, LineElement, PointElement, Title, Tooltip } from 'chart.js'
import { Line } from 'vue-chartjs'

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend)

const props = withDefaults(defineProps<{
  urlBase: string
  defaultTicker?: string
}>(), {
  defaultTicker: 'GGAL',
})

const { isDark } = useColorTheme()
const ticker = ref(props.defaultTicker)
const data = ref<Record<string, any>[]>([])
const loading = ref(false)
const error = ref<string | null>(null)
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
  catch (err: any) {
    error.value = err.message
    data.value = []
  }
  finally {
    loading.value = false
  }
}

const filteredData = computed(() => {
  if (!data.value.length) return []
  const sorted = [...data.value].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
  if (timeRange.value === 'all') return sorted
  const now = new Date()
  const years = timeRange.value === '1year' ? 1 : 5
  const cutoff = new Date(now.getFullYear() - years, now.getMonth(), now.getDate())
  return sorted.filter(item => new Date(item.date) >= cutoff)
})

const tableRows = computed(() => [...filteredData.value].reverse())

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
    legend: { position: 'top' as const },
    title: { display: false },
    tooltip: {
      callbacks: {
        label: (ctx: any) => `${ctx.dataset.label}: ${new Intl.NumberFormat('es-AR', { maximumFractionDigits: 2 }).format(ctx.parsed.y)}`,
      },
    },
  },
  scales: {
    y: {
      beginAtZero: false,
      ticks: {
        callback: (v: any) => new Intl.NumberFormat('es-AR', { notation: 'compact', maximumFractionDigits: 1 }).format(v),
      },
    },
    x: { title: { display: true, text: 'Fecha' } },
  },
}

const fmt = (n: any) => (n != null ? new Intl.NumberFormat('es-AR', { maximumFractionDigits: 2 }).format(n) : '—')
const fmtPct = (n: any) => (n != null ? `${(Number(n) * 100).toFixed(2)}%` : '—')

const columns: TableColumn[] = [
  { key: 'date', label: 'Fecha', format: (v: string) => new Date(v).toLocaleDateString('es-AR') },
  { key: 'o', label: 'Apertura', align: 'right', format: fmt },
  { key: 'h', label: 'Máximo', align: 'right', format: fmt },
  { key: 'l', label: 'Mínimo', align: 'right', format: fmt },
  { key: 'c', label: 'Cierre', align: 'right', format: fmt },
  { key: 'v', label: 'Volumen', align: 'right', format: fmt },
  {
    key: 'dr',
    label: 'Ret. Diario',
    align: 'right',
    badge: true,
    badgeColor: (v: number) => (v > 0 ? 'success' : v < 0 ? 'error' : 'neutral'),
    format: fmtPct,
  },
  { key: 'sa', label: 'Ret. Ajust.', align: 'right', format: fmtPct },
]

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

      <ExamplesExampleDataTable
        :title="`Datos Históricos OHLCV — ${ticker.toUpperCase()}`"
        :rows="tableRows"
        :columns="columns"
        :page-size="15"
        search-placeholder="Filtrar por fecha..."
      />
    </div>

    <ExamplesExampleEmpty v-else message="Ingresá un ticker y hacé click en Buscar" />
  </div>
</template>
