<script setup lang="ts">
const rows = ref<Record<string, any>[]>([])
const loading = ref(true)
const error = ref<string | null>(null)

async function fetchSectores() {
  loading.value = true
  error.value = null
  try {
    const res = await fetch('https://api.bcra.gob.ar/indicadorescambiarios/v1/sectores/maestro')
    const data = await res.json().catch(() => null)
    if (!res.ok) {
      throw new Error(data?.Mensaje || `HTTP ${res.status}`)
    }
    rows.value = (Array.isArray(data) ? data : []).map((item: any) => ({
      codigo: item.codigo,
      descripcion: item.descripcion || '—',
    }))
  }
  catch (e: any) {
    error.value = e?.message || 'Error al consultar la API de Indicadores Cambiarios'
    rows.value = []
  }
  finally {
    loading.value = false
  }
}

onMounted(fetchSectores)
</script>

<template>
  <div class="space-y-4">
    <ExamplesExampleError v-if="error" :message="error" @retry="fetchSectores" />

    <ExamplesExampleDataTable
      v-else
      title="Maestro de sectores"
      :rows="rows"
      :loading="loading"
      :columns="[
        { key: 'codigo', label: 'Código', align: 'right' },
        { key: 'descripcion', label: 'Descripción' },
      ]"
      search-placeholder="Filtrar sectores..."
    />
  </div>
</template>
