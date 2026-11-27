<script setup>
import { format } from 'date-fns'
import { computed, onMounted, ref } from 'vue'

const cotizacionesData = ref({})
const loading = ref(false)
const error = ref(null)
const filterText = ref('')

async function fetchCotizacionesData() {
  loading.value = true
  error.value = null
  try {
    const response = await fetch('https://api.bcra.gob.ar/estadisticascambiarias/v1.0/Cotizaciones')
    const data = await response.json()
    if (data.status === 200 && data.results) {
      cotizacionesData.value = data.results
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

const filteredCotizacionesData = computed(() => {
  if (!cotizacionesData.value.detalle) return []
  if (!filterText.value) return cotizacionesData.value.detalle
  const searchTerm = filterText.value.toLowerCase()
  return cotizacionesData.value.detalle.filter(item =>
    item.codigoMoneda.toLowerCase().includes(searchTerm)
    || item.descripcion.toLowerCase().includes(searchTerm),
  )
})

onMounted(fetchCotizacionesData)
</script>

<template>
  <div class="relative">
    <ExamplesExampleLoading v-if="loading" />
    <ExamplesExampleError v-else-if="error" :message="error" @retry="fetchCotizacionesData" />

    <div v-else-if="cotizacionesData.fecha">
      <ExamplesExampleToolbar>
        <UInput
          v-model="filterText"
          icon="i-lucide-search"
          placeholder="Filtrar por código o moneda..."
          class="w-full"
        />
      </ExamplesExampleToolbar>

      <h3>Cotizaciones - {{ format(new Date(cotizacionesData.fecha), 'dd/MM/yyyy') }}</h3>

      <table>
        <thead>
          <tr>
            <th>Código</th>
            <th>Descripción</th>
            <th>Tipo de Pase</th>
            <th>Tipo de Cotización</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="item in filteredCotizacionesData" :key="item.codigoMoneda">
            <td><UBadge color="neutral" variant="subtle">{{ item.codigoMoneda }}</UBadge></td>
            <td>{{ item.descripcion }}</td>
            <td>{{ item.tipoPase.toFixed(6) }}</td>
            <td>{{ item.tipoCotizacion > 0 ? item.tipoCotizacion : 'N/A' }}</td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>
