<script setup lang="ts">
import type { TableColumn } from '~/components/examples/ExampleDataTable.vue'

const data = ref<Record<string, any>[]>([])
const loading = ref(false)
const error = ref<string | null>(null)

async function fetchData() {
  loading.value = true
  error.value = null
  try {
    const response = await fetch('https://data912.com/live/mep')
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
  { key: 'ticker', label: 'Ticker', badge: true },
  { key: 'panel', label: 'Panel' },
  { key: 'ars_bid', label: 'Bid ARS', align: 'right', format: fmt },
  { key: 'ars_ask', label: 'Ask ARS', align: 'right', format: fmt },
  { key: 'usd_bid', label: 'Bid USD', align: 'right', format: fmt },
  { key: 'usd_ask', label: 'Ask USD', align: 'right', format: fmt },
  { key: 'bid', label: 'MEP (bid)', align: 'right', format: fmt },
  { key: 'ask', label: 'MEP (ask)', align: 'right', format: fmt },
  { key: 'close', label: 'MEP (close)', align: 'right', format: fmt },
  { key: 'mark', label: 'MEP (mark)', align: 'right', badge: true, format: fmt },
  { key: 'v_ars', label: 'Vol ARS', align: 'right', format: fmt },
  { key: 'v_usd', label: 'Vol USD', align: 'right', format: fmt },
]

onMounted(fetchData)
</script>

<template>
  <div class="relative">
    <ExamplesExampleLoading v-if="loading" />
    <ExamplesExampleError v-else-if="error" :message="error" @retry="fetchData" />

    <ExamplesExampleDataTable
      v-else
      title="Dólar MEP en vivo"
      :rows="data"
      :columns="columns"
      :page-size="15"
      search-placeholder="Filtrar por ticker o panel..."
      empty-message="No hay datos disponibles"
    />
  </div>
</template>
