<script setup>
import { useOpenapi } from 'v-openapi'
import { ref, watch } from 'vue'

defineProps({
  operationId: { type: String, required: true },
})

const openapi = useOpenapi()

const loading = ref(true)
const error = ref(null)
const data = ref(null)

const searchQuery = ref('ipc')
const debouncedSearchQuery = ref('ipc')
const selectedSortBy = ref('hits_90_days')
const selectedSort = ref('desc')
const selectedLimit = ref('100')
const selectedTheme = ref('')
const selectedUnits = ref('')
const selectedSource = ref('')
const selectedPublisher = ref('')
const selectedCatalog = ref('__all__')

const sortByLabels = {
  relevance: 'Relevancia',
  hits_90_days: 'Popularidad',
  frequency: 'Frecuencia',
}

const sortByOptions = (openapi.getOperation('search')?.parameters?.find(p => p.name === 'sort_by')?.schema?.enum ?? ['relevance', 'hits_90_days', 'frequency'])
  .map(sortBy => ({ value: sortBy, label: `${sortByLabels[sortBy] || sortBy} (${sortBy})` }))

const sortOptions = [
  { value: 'asc', label: 'Ascendente' },
  { value: 'desc', label: 'Descendente' },
]

const limitOptions = ['10', '25', '50', '100', '500', '1000']

const catalogOptions = [
  { value: '__all__', label: 'Todos los catálogos' },
  ...(openapi.getOperation('search')?.parameters?.find(p => p.name === 'catalog_id')?.schema?.enum ?? [])
    .map(catalog => ({ value: catalog, label: catalog.charAt(0).toUpperCase() + catalog.slice(1) })),
]

let debounceTimeout = null
watch(searchQuery, (newValue) => {
  if (debounceTimeout) clearTimeout(debounceTimeout)
  debounceTimeout = setTimeout(() => {
    debouncedSearchQuery.value = newValue
  }, 300)
})

watch(
  [debouncedSearchQuery, selectedSortBy, selectedSort, selectedLimit, selectedTheme, selectedUnits, selectedSource, selectedPublisher, selectedCatalog],
  fetchData,
)

async function fetchData() {
  loading.value = true
  error.value = null
  try {
    let url = `https://apis.datos.gob.ar/series/api/search?format=json&sort_by=${selectedSortBy.value}&sort=${selectedSort.value}&limit=${selectedLimit.value}`
    if (debouncedSearchQuery.value) url += `&q=${encodeURIComponent(debouncedSearchQuery.value)}`
    if (selectedTheme.value) url += `&dataset_theme=${encodeURIComponent(selectedTheme.value)}`
    if (selectedUnits.value) url += `&units=${encodeURIComponent(selectedUnits.value)}`
    if (selectedSource.value) url += `&dataset_source=${encodeURIComponent(selectedSource.value)}`
    if (selectedPublisher.value) url += `&dataset_publisher_name=${encodeURIComponent(selectedPublisher.value)}`
    if (selectedCatalog.value && selectedCatalog.value !== '__all__') url += `&catalog_id=${encodeURIComponent(selectedCatalog.value)}`

    const response = await fetch(url)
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

fetchData()
</script>

<template>
  <div class="space-y-4">
    <ExamplesExampleToolbar :sticky="false">
      <div class="space-y-4">
        <UFormField label="Búsqueda">
          <UInput
            v-model="searchQuery"
            icon="i-lucide-search"
            placeholder="Ingrese términos de búsqueda"
            class="w-full"
          />
        </UFormField>

        <div class="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          <UFormField label="Ordenar por">
            <USelect v-model="selectedSortBy" :items="sortByOptions" value-key="value" class="w-full" />
          </UFormField>

          <UFormField label="Dirección">
            <USelect v-model="selectedSort" :items="sortOptions" value-key="value" class="w-full" />
          </UFormField>

          <UFormField label="Límite de resultados">
            <USelect v-model="selectedLimit" :items="limitOptions" class="w-full" />
          </UFormField>

          <UFormField label="Temática">
            <UInput v-model="selectedTheme" placeholder="Filtrar por temática" class="w-full" />
          </UFormField>

          <UFormField label="Unidades">
            <UInput v-model="selectedUnits" placeholder="Filtrar por unidades" class="w-full" />
          </UFormField>

          <UFormField label="Fuente">
            <UInput v-model="selectedSource" placeholder="Filtrar por fuente" class="w-full" />
          </UFormField>

          <UFormField label="Publicador">
            <UInput v-model="selectedPublisher" placeholder="Filtrar por publicador" class="w-full" />
          </UFormField>

          <UFormField label="Catálogo">
            <USelect v-model="selectedCatalog" :items="catalogOptions" value-key="value" class="w-full" />
          </UFormField>
        </div>
      </div>
    </ExamplesExampleToolbar>

    <ExamplesExampleLoading v-if="loading" />
    <ExamplesExampleError v-else-if="error" :message="error" @retry="fetchData" />

    <div v-else-if="data" class="space-y-3">
      <div class="flex items-center justify-between">
        <h3 class="!m-0 text-base font-semibold">
          Resultados de búsqueda
        </h3>
        <UBadge color="neutral" variant="subtle">
          {{ data.count }} resultados
        </UBadge>
      </div>

      <div class="overflow-x-auto">
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Título</th>
              <th>Descripción</th>
              <th>Frecuencia</th>
              <th>Unidad</th>
              <th>Fecha de inicio</th>
              <th>Fecha de fin</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(item, index) in data.data" :key="index">
              <td class="font-mono text-xs">{{ item.field.id }}</td>
              <td>{{ item.field.title }}</td>
              <td>{{ item.field.description }}</td>
              <td>{{ item.field.frequency }}</td>
              <td>{{ item.field.units }}</td>
              <td>{{ item.field.time_index_start }}</td>
              <td>{{ item.field.time_index_end }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>
