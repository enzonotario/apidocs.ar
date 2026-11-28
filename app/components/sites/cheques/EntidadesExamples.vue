<script setup lang="ts">
interface Entidad {
  codigoEntidad: number
  denominacion: string
}

const loading = ref(true)
const error = ref<string | null>(null)
const entidades = ref<Entidad[]>([])

async function fetchData() {
  loading.value = true
  error.value = null
  try {
    const res = await fetch('https://api.bcra.gob.ar/cheques/v1.0/entidades')
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    const json = await res.json()
    entidades.value = json.results ?? []
  }
  catch (err: any) {
    error.value = err?.message || 'No se pudieron cargar las entidades del BCRA.'
  }
  finally {
    loading.value = false
  }
}

const stats = computed(() => [
  { label: 'Entidades registradas', value: entidades.value.length.toLocaleString('es-AR'), icon: 'i-lucide-landmark' },
  { label: 'Código mínimo', value: entidades.value.length ? Math.min(...entidades.value.map(e => e.codigoEntidad)) : '—', icon: 'i-lucide-hash' },
  { label: 'Código máximo', value: entidades.value.length ? Math.max(...entidades.value.map(e => e.codigoEntidad)) : '—', icon: 'i-lucide-hash' },
])

const columns = [
  { key: 'codigoEntidad', label: 'Código', badge: true },
  { key: 'denominacion', label: 'Entidad financiera' },
]

onMounted(fetchData)
</script>

<template>
  <div class="space-y-4">
    <ExamplesExampleLoading v-if="loading" />
    <ExamplesExampleError v-else-if="error" :message="error" @retry="fetchData" />
    <template v-else>
      <ExamplesExampleStatsGrid :items="stats" :columns="3" />
      <ExamplesExampleDataTable
        title="Entidades financieras (BCRA)"
        :rows="entidades"
        :columns="columns"
        search-placeholder="Buscar por código o nombre de banco..."
      />
    </template>
  </div>
</template>
