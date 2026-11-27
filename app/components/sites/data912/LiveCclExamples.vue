<script setup>
import { onMounted, ref } from 'vue'

const data = ref([])
const loading = ref(false)
const error = ref(null)

async function fetchData() {
  loading.value = true
  error.value = null
  try {
    const response = await fetch('https://data912.com/live/ccl')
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

const fmt = n => n != null ? new Intl.NumberFormat('es-AR', { maximumFractionDigits: 2 }).format(n) : '-'

onMounted(fetchData)
</script>

<template>
  <div class="relative">
    <ExamplesExampleLoading v-if="loading" />
    <ExamplesExampleError v-else-if="error" :message="error" @retry="fetchData" />

    <div v-else>
      <h3>Dólar CCL en vivo</h3>
      <div class="overflow-x-auto">
        <table>
          <thead>
            <tr>
              <th>Ticker AR</th>
              <th>Ticker USA</th>
              <th>Panel AR</th>
              <th>Panel USA</th>
              <th>CCL Bid</th>
              <th>CCL Ask</th>
              <th>CCL Close</th>
              <th>CCL Mark</th>
              <th>Vol ARS</th>
              <th>Rank Vol</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="item in data" :key="item.ticker_ar">
              <td class="font-mono font-semibold">{{ item.ticker_ar }}</td>
              <td class="font-mono">{{ item.ticker_usa }}</td>
              <td>{{ item.arg_panel }}</td>
              <td>{{ item.usa_panel }}</td>
              <td>{{ fmt(item.CCL_bid) }}</td>
              <td>{{ fmt(item.CCL_ask) }}</td>
              <td>{{ fmt(item.CCL_close) }}</td>
              <td class="font-semibold">{{ fmt(item.CCL_mark) }}</td>
              <td>{{ fmt(item.ars_volume) }}</td>
              <td>{{ item.volume_rank }}</td>
            </tr>
          </tbody>
        </table>
      </div>
      <ExamplesExampleEmpty v-if="data.length === 0" message="No hay datos disponibles" />
    </div>
  </div>
</template>
