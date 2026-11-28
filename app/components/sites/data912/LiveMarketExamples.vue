<script setup lang="ts">
import type { TableColumn } from '~/components/examples/ExampleDataTable.vue'

const props = defineProps<{
  url: string
}>()

const data = ref<Record<string, any>[]>([])
const loading = ref(false)
const error = ref<string | null>(null)

async function fetchData() {
  loading.value = true
  error.value = null
  try {
    const response = await fetch(props.url)
    if (!response.ok) throw new Error(`HTTP ${response.status}`)
    data.value = await response.json()
  }
  catch (err: any) {
    error.value = err.message
  }
  finally {
    loading.value = false
  }
}

const fmt = (n: any) => (n != null ? new Intl.NumberFormat('es-AR', { maximumFractionDigits: 2 }).format(n) : '—')
const fmtPct = (n: any) => (n != null ? `${(Number(n) * 100).toFixed(2)}%` : '—')

const columns: TableColumn[] = [
  { key: 'symbol', label: 'Símbolo', badge: true },
  { key: 'c', label: 'Precio', align: 'right', format: fmt },
  { key: 'px_bid', label: 'Bid', align: 'right', format: fmt },
  { key: 'px_ask', label: 'Ask', align: 'right', format: fmt },
  { key: 'q_bid', label: 'Cant. Bid', align: 'right', format: fmt },
  { key: 'q_ask', label: 'Cant. Ask', align: 'right', format: fmt },
  { key: 'v', label: 'Volumen', align: 'right', format: fmt },
  { key: 'q_op', label: 'Operaciones', align: 'right', format: fmt },
  {
    key: 'pct_change',
    label: '% Cambio',
    align: 'right',
    badge: true,
    badgeColor: (v: number) => (v > 0 ? 'success' : v < 0 ? 'error' : 'neutral'),
    format: fmtPct,
  },
]

onMounted(fetchData)
</script>

<template>
  <div class="relative">
    <ExamplesExampleLoading v-if="loading" />
    <ExamplesExampleError v-else-if="error" :message="error" @retry="fetchData" />

    <ExamplesExampleDataTable
      v-else
      title="Cotizaciones en vivo"
      :rows="data"
      :columns="columns"
      :page-size="15"
      search-placeholder="Filtrar por símbolo..."
    />
  </div>
</template>
