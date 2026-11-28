<script setup lang="ts">
import type { TableColumn } from '~/components/examples/ExampleDataTable.vue'

const monetariasData = ref<Record<string, any>[]>([])
const loading = ref(false)
const error = ref<string | null>(null)
const selectedCategory = ref('__all__')
const categories = ref<string[]>([])

async function fetchMonetariasData() {
  loading.value = true
  error.value = null

  try {
    const response = await fetch('https://api.bcra.gob.ar/estadisticas/v4.0/Monetarias?Limit=250&Offset=0')
    const data = await response.json()

    if (data.status === 200 && data.results) {
      monetariasData.value = data.results
      const uniqueCategories = [...new Set(data.results.map((item: any) => item.categoria).filter(Boolean))] as string[]
      categories.value = uniqueCategories
      if (uniqueCategories.length > 0) {
        selectedCategory.value = uniqueCategories[0]!
      }
    }
    else {
      error.value = 'Respuesta inválida de la API'
    }
  }
  catch (err: any) {
    error.value = err.message
  }
  finally {
    loading.value = false
  }
}

const categoryItems = computed(() => [
  { label: 'Todas las categorías', value: '__all__' },
  ...categories.value.map(c => ({ label: c, value: c })),
])

const filteredMonetariasData = computed(() => {
  if (!selectedCategory.value || selectedCategory.value === '__all__') {
    return monetariasData.value
  }
  return monetariasData.value.filter(item => item.categoria === selectedCategory.value)
})

const columns: TableColumn[] = [
  { key: 'idVariable', label: 'ID', badge: true },
  { key: 'descripcion', label: 'Descripción' },
  { key: 'categoria', label: 'Categoría', badge: true },
  { key: 'tipoSerie', label: 'Tipo Serie' },
  { key: 'periodicidad', label: 'Periodicidad', badge: true },
  {
    key: 'ultValorInformado',
    label: 'Último Valor',
    align: 'right',
    format: (v: number) => (v != null ? new Intl.NumberFormat('es-AR', { maximumFractionDigits: 2 }).format(v) : '—'),
  },
  {
    key: 'ultFechaInformada',
    label: 'Última Fecha',
    align: 'right',
    format: (v: string) => (v ? new Date(v).toLocaleDateString('es-AR') : '—'),
  },
]

onMounted(fetchMonetariasData)
</script>

<template>
  <div class="relative space-y-4">
    <ExamplesExampleLoading v-if="loading" />
    <ExamplesExampleError v-else-if="error" :message="error" @retry="fetchMonetariasData" />

    <template v-else>
      <ExamplesExampleToolbar>
        <UFormField label="Categoría">
          <USelect
            v-model="selectedCategory"
            :items="categoryItems"
            value-key="value"
            class="w-full sm:max-w-md"
          />
        </UFormField>
      </ExamplesExampleToolbar>

      <ExamplesExampleDataTable
        title="Variables Monetarias (BCRA)"
        :rows="filteredMonetariasData"
        :columns="columns"
        :page-size="15"
        search-placeholder="Filtrar por descripción o ID..."
      />
    </template>
  </div>
</template>
