<script setup>
import { ref, watch } from 'vue'

defineProps({
  operationId: { type: String, required: true },
})

const loading = ref(true)
const error = ref(null)
const data = ref(null)
const selectedList = ref('dataset_theme')

const listOptions = [
  { value: 'dataset_theme', label: 'Temáticas (dataset_theme)' },
  { value: 'dataset_source', label: 'Fuentes (dataset_source)' },
  { value: 'dataset_publisher_name', label: 'Publicadores (dataset_publisher_name)' },
  { value: 'field_units', label: 'Unidades (field_units)' },
  { value: 'catalog_id', label: 'Catálogos (catalog_id)' },
]

async function fetchData() {
  loading.value = true
  error.value = null
  try {
    const response = await fetch(`https://apis.datos.gob.ar/series/api/search/${selectedList.value}`)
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

watch(selectedList, fetchData)
fetchData()
</script>

<template>
  <div class="space-y-4">
    <ExamplesExampleToolbar>
      <UFormField label="Tipo de lista" class="max-w-sm">
        <USelect
          v-model="selectedList"
          :items="listOptions"
          value-key="value"
          class="w-full"
        />
      </UFormField>
    </ExamplesExampleToolbar>

    <ExamplesExampleLoading v-if="loading" />
    <ExamplesExampleError v-else-if="error" :message="error" @retry="fetchData" />

    <div v-else-if="data">
      <h3>Lista de {{ listOptions.find(opt => opt.value === selectedList)?.label || selectedList }}</h3>
      <table>
        <thead>
          <tr>
            <th>Nombre</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(item, index) in data.data" :key="index">
            <td>{{ item }}</td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>
