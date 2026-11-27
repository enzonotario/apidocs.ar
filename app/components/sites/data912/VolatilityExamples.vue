<script setup>
import { onMounted, ref } from 'vue'

const ticker = ref('AAPL')
const data = ref(null)
const loading = ref(false)
const error = ref(null)

async function fetchData() {
  if (!ticker.value) return
  loading.value = true
  error.value = null
  data.value = null
  try {
    const response = await fetch(`https://data912.com/eod/volatilities/${ticker.value}`)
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

const fmtPct = n => n != null ? `${(n * 100).toFixed(2)}%` : '-'
const fmtPctile = n => n != null ? `${(n * 100).toFixed(1)}p` : '-'

const metrics = [
  { key: 'iv_s_term', label: 'IV Corto Plazo', pctKey: 'iv_s_term_percentile' },
  { key: 'iv_m_term', label: 'IV Mediano Plazo', pctKey: 'iv_m_term_percentile' },
  { key: 'iv_l_term', label: 'IV Largo Plazo', pctKey: 'iv_l_term_percentile' },
  { key: 'hv_s_term', label: 'HV Corto Plazo', pctKey: 'hv_s_term_percentile' },
  { key: 'hv_m_term', label: 'HV Mediano Plazo', pctKey: 'hv_m_term_percentile' },
  { key: 'hv_l_term', label: 'HV Largo Plazo', pctKey: 'hv_l_term_percentile' },
  { key: 'fair_iv', label: 'IV Justa', pctKey: 'fair_iv_percentile' },
  { key: 'iv_fair_iv_ratio', label: 'IV/Fair IV', pctKey: 'iv_fair_iv_ratio_percentile' },
  { key: 'iv_hv_s_ratio', label: 'IV/HV Corto', pctKey: 'iv_hv_s_ratio_percentile' },
  { key: 'iv_hv_m_ratio', label: 'IV/HV Mediano', pctKey: 'iv_hv_m_ratio_percentile' },
  { key: 'iv_hv_l_ratio', label: 'IV/HV Largo', pctKey: 'iv_hv_l_ratio_percentile' },
]

onMounted(fetchData)
</script>

<template>
  <div class="relative space-y-6">
    <ExamplesExampleToolbar>
      <div class="flex flex-col gap-3 sm:flex-row sm:items-end">
        <UFormField label="Ticker (USA)" class="flex-1">
          <UInput
            v-model="ticker"
            placeholder="Ej: AAPL"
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

    <div v-else-if="data" class="space-y-4">
      <h3 class="text-lg font-semibold">
        Métricas de Volatilidad — {{ ticker.toUpperCase() }}
      </h3>
      <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3">
        <UCard v-for="m in metrics" :key="m.key" variant="subtle">
          <div class="text-xs text-muted">
            {{ m.label }}
          </div>
          <div class="mt-1 text-2xl font-bold">
            {{ fmtPct(data[m.key]) }}
          </div>
          <div class="mt-1 text-xs text-muted">
            Percentil: {{ fmtPctile(data[m.pctKey]) }}
          </div>
        </UCard>
      </div>
    </div>

    <ExamplesExampleEmpty v-else message="Ingresá un ticker y hacé click en Buscar" />
  </div>
</template>
