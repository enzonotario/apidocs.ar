<script setup>
import { computed, onMounted, ref } from 'vue'

const ticker = ref('AAPL')
const data = ref([])
const loading = ref(false)
const error = ref(null)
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
  catch (err) {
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

const fmt = n => n != null ? new Intl.NumberFormat('es-AR', { maximumFractionDigits: 4 }).format(n) : '-'
const fmtPct = n => n != null ? `${(n * 100).toFixed(1)}%` : '-'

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

    <div v-else-if="data.length > 0" class="space-y-2">
      <UBadge color="neutral" variant="subtle">
        {{ filteredData.length }} contratos
      </UBadge>

      <div class="max-h-[600px] overflow-auto rounded-lg border border-default">
        <table>
          <thead>
            <tr>
              <th>Venc.</th>
              <th>Tipo</th>
              <th>Strike</th>
              <th>Cierre</th>
              <th>Bid</th>
              <th>Ask</th>
              <th>IV</th>
              <th>Fair IV</th>
              <th>Delta</th>
              <th>Gamma</th>
              <th>Theta</th>
              <th>Vega</th>
              <th>OI</th>
              <th>ITM %</th>
              <th>Días</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(item, i) in filteredData" :key="i">
              <td>{{ item.opex }}</td>
              <td>
                <UBadge :color="item.type === 'call' ? 'success' : 'error'" variant="subtle">
                  {{ item.type }}
                </UBadge>
              </td>
              <td class="font-semibold">{{ fmt(item.k) }}</td>
              <td>{{ fmt(item.c) }}</td>
              <td>{{ fmt(item.bid) }}</td>
              <td>{{ fmt(item.ask) }}</td>
              <td>{{ fmtPct(item.iv) }}</td>
              <td>{{ fmtPct(item.fair_iv) }}</td>
              <td>{{ fmt(item.delta) }}</td>
              <td>{{ fmt(item.gamma) }}</td>
              <td>{{ fmt(item.theta) }}</td>
              <td>{{ fmt(item.vega) }}</td>
              <td>{{ fmt(item.oi) }}</td>
              <td>{{ fmtPct(item.itm_prob) }}</td>
              <td>{{ item.r_days }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <ExamplesExampleEmpty v-else message="Ingresá un ticker y hacé click en Buscar" />
  </div>
</template>
