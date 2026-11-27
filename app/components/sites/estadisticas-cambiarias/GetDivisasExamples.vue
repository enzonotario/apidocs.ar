<script setup>
import { computed, onMounted, ref } from 'vue'

const divisasData = ref([])
const loading = ref(false)
const error = ref(null)
const filterText = ref('')

async function fetchDivisasData() {
  loading.value = true
  error.value = null
  try {
    const response = await fetch('https://api.bcra.gob.ar/estadisticascambiarias/v1.0/Maestros/Divisas')
    const data = await response.json()
    if (data.status === 200 && data.results) {
      divisasData.value = data.results
    }
    else {
      error.value = 'Respuesta inválida de la API'
    }
  }
  catch (err) {
    error.value = err.message
  }
  finally {
    loading.value = false
  }
}

const filteredDivisasData = computed(() => {
  if (!filterText.value) return divisasData.value
  const searchTerm = filterText.value.toLowerCase()
  return divisasData.value.filter(item =>
    item.codigo.toLowerCase().includes(searchTerm)
    || item.denominacion.toLowerCase().includes(searchTerm),
  )
})

onMounted(fetchDivisasData)
</script>

<template>
  <div class="relative">
    <ExamplesExampleLoading v-if="loading" />
    <ExamplesExampleError v-else-if="error" :message="error" @retry="fetchDivisasData" />

    <div v-else>
      <ExamplesExampleToolbar>
        <UInput
          v-model="filterText"
          icon="i-lucide-search"
          placeholder="Filtrar por código o denominación..."
          class="w-full"
        />
      </ExamplesExampleToolbar>

      <h3>Divisas</h3>

      <table>
        <thead>
          <tr>
            <th>Código</th>
            <th>Denominación</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="divisa in filteredDivisasData" :key="divisa.codigo">
            <td><UBadge color="neutral" variant="subtle">{{ divisa.codigo }}</UBadge></td>
            <td>{{ divisa.denominacion }}</td>
          </tr>
        </tbody>
      </table>

      <ExamplesExampleEmpty v-if="filteredDivisasData.length === 0" />
    </div>
  </div>
</template>
