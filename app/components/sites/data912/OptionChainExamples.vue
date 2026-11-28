<script setup lang="ts">
import type { TableColumn } from '~/components/examples/ExampleDataTable.vue'

const ticker = ref('AAPL')
const data = ref<Record<string, any>[]>([])
const loading = ref(false)
const error = ref<string | null>(null)
const filterType = ref('__all__')
const filterExpiry = ref('__all__')

async function fetchData() {
  if (!ticker.value) return
  loading.value = true
  error.value = null
  data.value = []
  try {
    const response = await fetch(`https://data912.com/eod/option_chain/${ticker.value}`)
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

const typeItems = [
  { label: 'Todos', value: '__all__' },
  { label: 'Call', value: 'call' },
  { label: 'Put', value: 'put' },
]

const expirationItems = computed(() => [
  { label: 'Todos', value: '__all__' },
  ...[...new Set(data.value.map(i => i.opex))].sort().map(exp => ({ label: exp, value: exp })),
])

const filteredData = computed(() => {
  let result = data.value
  if (filterType.value !== '__all__') result = result.filter(i => i.type === filterType.value)
  if (filterExpiry.value !== '__all__') result = result.filter(i => i.opex === filterExpiry.value)
  return result
})

const fmt = (n: any) => (n != null ? new Intl.NumberFormat('es-AR', { maximumFractionDigits: 4 }).format(n) : '—')
const fmtPct = (n: any) => (n != null ? `${(Number(n) * 100).toFixed(1)}%` : '—')

const columns: TableColumn[] = [
  { key: 'opex', label: 'Venc.' },
  {
    key: 'type',
    label: 'Tipo',
    badge: true,
    badgeColor: (v: string) => (v === 'call' ? 'success' : 'error'),
  },
  { key: 'k', label: 'Strike', align: 'right', format: fmt },
  { key: 'c', label: 'Cierre', align: 'right', format: fmt },
  { key: 'bid', label: 'Bid', align: 'right', format: fmt },
  { key: 'ask', label: 'Ask', align: 'right', format: fmt },
  { key: 'iv', label: 'IV', align: 'right', format: fmtPct },
  { key: 'fair_iv', label: 'Fair IV', align: 'right', format: fmtPct },
  { key: 'delta', label: 'Delta', align: 'right', format: fmt },
  { key: 'gamma', label: 'Gamma', align: 'right', format: fmt },
  { key: 'theta', label: 'Theta', align: 'right', format: fmt },
  { key: 'vega', label: 'Vega', align: 'right', format: fmt },
  { key: 'oi', label: 'OI', align: 'right', format: fmt },
  { key: 'itm_prob', label: 'ITM %', align: 'right', format: fmtPct },
  { key: 'r_days', label: 'Días', align: 'right' },
]

onMounted(fetchData)
</script>

<template>
  <div class="relative space-y-6">
    <ExamplesExampleToolbar>
      <div class="grid grid-cols-1 gap-3 sm:grid-cols-4 sm:items-end">
        <UFormField label="Ticker (USA)">
          <UInput
            v-model="ticker"
            placeholder="Ej: AAPL"
            class="w-full"
            :ui="{ base: 'uppercase' }"
            @keyup.enter="fetchData"
          />
        </UFormField>

        <UFormField label="Tipo">
          <USelect
            v-model="filterType"
            :items="typeItems"
            value-key="value"
            class="w-full"
          />
        </UFormField>

        <UFormField label="Vencimiento">
          <USelect
            v-model="filterExpiry"
            :items="expirationItems"
            value-key="value"
            class="w-full"
          />
        </UFormField>

        <UButton
          label="Buscar"
          icon="i-lucide-search"
          :loading="loading"
          block
          @click="fetchData"
        />
      </div>
    </ExamplesExampleToolbar>

    <ExamplesExampleLoading v-if="loading" />
    <ExamplesExampleError v-else-if="error" :message="error" @retry="fetchData" />

    <ExamplesExampleDataTable
      v-else-if="data.length > 0"
      :title="`Cadena de opciones — ${ticker.toUpperCase()}`"
      :rows="filteredData"
      :columns="columns"
      :page-size="20"
      search-placeholder="Filtrar por strike o vencimiento..."
    />

    <ExamplesExampleEmpty v-else message="Ingresá un ticker y hacé click en Buscar" />
  </div>
</template>
