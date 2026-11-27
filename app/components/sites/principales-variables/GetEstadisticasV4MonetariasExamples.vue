<script setup>
import { computed, onMounted, ref } from 'vue'

const monetariasData = ref([])
const loading = ref(false)
const error = ref(null)
const filterText = ref('')
const selectedCategory = ref('__all__')
const categories = ref([])

async function fetchMonetariasData() {
  loading.value = true
  error.value = null

  try {
    const response = await fetch('https://api.bcra.gob.ar/estadisticas/v4.0/Monetarias?Limit=250&Offset=0')
    const data = await response.json()

    if (data.status === 200 && data.results) {
      monetariasData.value = data.results
      const uniqueCategories = [...new Set(data.results.map(item => item.categoria))]
      categories.value = uniqueCategories
      if (uniqueCategories.length > 0) {
        selectedCategory.value = uniqueCategories[0]
      }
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

const categoryItems = computed(() => [
  { label: 'Todas', value: '__all__' },
  ...categories.value.map(c => ({ label: c, value: c })),
])

const filteredMonetariasData = computed(() => {
  let filtered = monetariasData.value

  if (selectedCategory.value && selectedCategory.value !== '__all__') {
    filtered = filtered.filter(item => item.categoria === selectedCategory.value)
  }

  if (filterText.value) {
    const searchTerm = filterText.value.toLowerCase()
    filtered = filtered.filter(item =>
      item.descripcion.toLowerCase().includes(searchTerm)
      || item.idVariable.toString().includes(searchTerm),
    )
  }

  return filtered
})

onMounted(fetchMonetariasData)
</script>

<template>
  <div class="relative">
    <ExamplesExampleLoading v-if="loading" />
    <ExamplesExampleError v-else-if="error" :message="error" @retry="fetchMonetariasData" />

    <div v-else>
      <ExamplesExampleToolbar>
        <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <UFormField label="Categoría">
            <USelect
              v-model="selectedCategory"
              :items="categoryItems"
              value-key="value"
              class="w-full"
            />
          </UFormField>

          <UFormField label="Buscar">
            <UInput
              v-model="filterText"
              icon="i-lucide-search"
              placeholder="Filtrar por descripción o ID..."
              class="w-full"
            />
          </UFormField>
        </div>
      </ExamplesExampleToolbar>

      <h3>Variables Monetarias</h3>

      <div class="overflow-x-auto">
        <table>
          <thead>
            <tr>
              <th>ID Variable</th>
              <th>Descripción</th>
              <th>Categoría</th>
              <th>Tipo Serie</th>
              <th>Periodicidad</th>
              <th>Último Valor</th>
              <th>Última Fecha</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="item in filteredMonetariasData" :key="item.idVariable">
              <td>{{ item.idVariable }}</td>
              <td class="max-w-xs">{{ item.descripcion }}</td>
              <td>{{ item.categoria }}</td>
              <td>{{ item.tipoSerie }}</td>
              <td>{{ item.periodicidad }}</td>
              <td>{{ new Intl.NumberFormat('es-AR', { maximumFractionDigits: 2 }).format(item.ultValorInformado) }}</td>
              <td>{{ new Date(item.ultFechaInformada).toLocaleDateString('es-AR') }}</td>
            </tr>
          </tbody>
        </table>
      </div>

      <ExamplesExampleEmpty v-if="filteredMonetariasData.length === 0" />
    </div>
  </div>
</template>
