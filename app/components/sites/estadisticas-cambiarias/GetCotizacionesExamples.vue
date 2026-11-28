<script setup lang="ts">
import type { TableColumn } from '~/components/examples/ExampleDataTable.vue'
import { format } from 'date-fns'

const cotizacionesData = ref<Record<string, any>>({})
const loading = ref(false)
const error = ref<string | null>(null)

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
  catch (err: any) {
    error.value = err.message
  }
  finally {
    loading.value = false
  }
}

const rows = computed(() => cotizacionesData.value.detalle ?? [])

const columns: TableColumn[] = [
  { key: 'codigoMoneda', label: 'Código', badge: true },
  { key: 'descripcion', label: 'Descripción' },
  {
    key: 'tipoPase',
    label: 'Tipo de Pase',
    align: 'right',
    format: (v: number) => (typeof v === 'number' ? v.toFixed(6) : '—'),
  },
  {
    key: 'tipoCotizacion',
    label: 'Tipo de Cotización',
    align: 'right',
    format: (v: number) => (v > 0 ? `$${v.toLocaleString('es-AR', { maximumFractionDigits: 4 })}` : 'N/A'),
  },
]

const title = computed(() =>
  cotizacionesData.value.fecha
    ? `Cotizaciones — ${format(new Date(cotizacionesData.value.fecha), 'dd/MM/yyyy')}`
    : 'Cotizaciones',
)

onMounted(fetchCotizacionesData)
</script>

<template>
  <div class="relative">
    <ExamplesExampleLoading v-if="loading" />
    <ExamplesExampleError v-else-if="error" :message="error" @retry="fetchCotizacionesData" />

    <ExamplesExampleDataTable
      v-else-if="cotizacionesData.fecha"
      :title="title"
      :rows="rows"
      :columns="columns"
      :page-size="15"
      search-placeholder="Filtrar por código o moneda..."
    />
  </div>
</template>
