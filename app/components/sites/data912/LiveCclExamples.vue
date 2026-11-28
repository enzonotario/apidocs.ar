<script setup lang="ts">
import type { TableColumn } from '~/components/examples/ExampleDataTable.vue'

const data = ref<Record<string, any>[]>([])
const loading = ref(false)
const error = ref<string | null>(null)

async function fetchData() {
  loading.value = true
  error.value = null
  try {
    const response = await fetch('https://data912.com/live/ccl')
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

const columns: TableColumn[] = [
  { key: 'ticker_ar', label: 'Ticker AR', badge: true },
  { key: 'ticker_usa', label: 'Ticker USA', badge: true },
  { key: 'arg_panel', label: 'Panel AR' },
  { key: 'usa_panel', label: 'Panel USA' },
  { key: 'CCL_bid', label: 'CCL Bid', align: 'right', format: fmt },
  { key: 'CCL_ask', label: 'CCL Ask', align: 'right', format: fmt },
  { key: 'CCL_close', label: 'CCL Close', align: 'right', format: fmt },
  { key: 'CCL_mark', label: 'CCL Mark', align: 'right', badge: true, format: fmt },
  { key: 'ars_volume', label: 'Vol ARS', align: 'right', format: fmt },
  { key: 'volume_rank', label: 'Rank Vol', align: 'right' },
]

onMounted(fetchData)
</script>

<template>
  <div class="relative">
    <ExamplesExampleLoading v-if="loading" />
    <ExamplesExampleError v-else-if="error" :message="error" @retry="fetchData" />

    <ExamplesExampleDataTable
      v-else
      title="Dólar CCL en vivo"
      :rows="data"
      :columns="columns"
      :page-size="15"
      search-placeholder="Filtrar por ticker AR o USA..."
      empty-message="No hay datos disponibles"
    />
  </div>
</template>
