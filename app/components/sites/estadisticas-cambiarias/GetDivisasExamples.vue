<script setup lang="ts">
interface Divisa {
  codigo: string
  denominacion: string
}

const divisas = ref<Divisa[]>([])
const loading = ref(true)
const error = ref<string | null>(null)

async function fetchDivisasData() {
  loading.value = true
  error.value = null
  try {
    const response = await fetch('https://api.bcra.gob.ar/estadisticascambiarias/v1.0/Maestros/Divisas')
    const data = await response.json()
    if (data.status === 200 && data.results) {
      divisas.value = data.results
    }
    else {
      error.value = 'Respuesta inválida de la API'
    }
  }
  catch (err: any) {
    error.value = err?.message || 'Error al cargar divisas'
  }
  finally {
    loading.value = false
  }
}

const stats = computed(() => [
  { label: 'Divisas informadas', value: divisas.value.length.toLocaleString('es-AR'), icon: 'i-lucide-coins' },
  { label: 'Fuente', value: 'BCRA', badge: 'En vivo', badgeColor: 'success' as const },
])

const columns = [
  { key: 'codigo', label: 'Código ISO', badge: true },
  { key: 'denominacion', label: 'Denominación' },
]

onMounted(fetchDivisasData)
</script>

<template>
  <div class="space-y-4">
    <ExamplesExampleLoading v-if="loading" />
    <ExamplesExampleError v-else-if="error" :message="error" @retry="fetchDivisasData" />

    <template v-else>
      <ExamplesExampleStatsGrid :items="stats" :columns="2" />
      <ExamplesExampleDataTable
        title="Catálogo de divisas"
        :rows="divisas"
        :columns="columns"
        search-placeholder="Filtrar por código o denominación..."
      />
    </template>
  </div>
</template>
