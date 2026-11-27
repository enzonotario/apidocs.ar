<script setup>
import { computed, onMounted, ref } from 'vue'

const props = defineProps({
  url: { type: String, required: true },
})

const data = ref([])
const loading = ref(false)
const error = ref(null)
const filterText = ref('')

async function fetchData() {
  loading.value = true
  error.value = null
  try {
    const response = await fetch(props.url)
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

const filteredData = computed(() => {
  if (!filterText.value) return data.value
  const q = filterText.value.toLowerCase()
  return data.value.filter(item => item.symbol?.toLowerCase().includes(q))
})

const fmt = n => n != null ? new Intl.NumberFormat('es-AR', { maximumFractionDigits: 2 }).format(n) : '-'
const fmtPct = n => n != null ? `${(n * 100).toFixed(2)}%` : '-'

onMounted(fetchData)
</script>

<template>
  <div class="relative">
    <ExamplesExampleLoading v-if="loading" />
    <ExamplesExampleError v-else-if="error" :message="error" @retry="fetchData" />

    <div v-else>
      <ExamplesExampleToolbar>
        <UInput
          v-model="filterText"
          icon="i-lucide-search"
          placeholder="Filtrar por símbolo..."
          class="w-full"
        />
      </ExamplesExampleToolbar>

      <div class="overflow-x-auto">
        <table>
          <thead>
            <tr>
              <th>Símbolo</th>
              <th>Precio</th>
              <th>Bid</th>
              <th>Ask</th>
              <th>Cant. Bid</th>
              <th>Cant. Ask</th>
              <th>Volumen</th>
              <th>Operaciones</th>
              <th>% Cambio</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="item in filteredData" :key="item.symbol">
              <td class="font-mono font-semibold">{{ item.symbol }}</td>
              <td class="font-semibold">{{ fmt(item.c) }}</td>
              <td>{{ fmt(item.px_bid) }}</td>
              <td>{{ fmt(item.px_ask) }}</td>
              <td>{{ fmt(item.q_bid) }}</td>
              <td>{{ fmt(item.q_ask) }}</td>
              <td>{{ fmt(item.v) }}</td>
              <td>{{ fmt(item.q_op) }}</td>
              <td>
                <UBadge
                  :color="item.pct_change > 0 ? 'success' : item.pct_change < 0 ? 'error' : 'neutral'"
                  variant="subtle"
                >
                  {{ fmtPct(item.pct_change) }}
                </UBadge>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <ExamplesExampleEmpty v-if="filteredData.length === 0" />
    </div>
  </div>
</template>
