<script setup lang="ts">
const rows = ref<Record<string, any>[]>([])
const tipos = ref<string[]>([])
const tipo = ref('all')
const loading = ref(true)
const error = ref<string | null>(null)

const tipoItems = computed(() => [
  { label: 'Todos los tipos', value: 'all' },
  ...tipos.value.map(t => ({ label: t, value: t })),
])

const filteredRows = computed(() =>
  tipo.value === 'all' ? rows.value : rows.value.filter(r => r.tipo === tipo.value),
)

async function fetchConceptos() {
  loading.value = true
  error.value = null
  try {
    const res = await fetch('https://api.bcra.gob.ar/indicadorescambiarios/v1/concepto')
    const data = await res.json().catch(() => null)
    if (!res.ok) {
      throw new Error(data?.Mensaje || `HTTP ${res.status}`)
    }
    const grupos: any[] = data?.conceptos ?? []
    tipos.value = grupos.map(g => g.tipo).filter(Boolean)
    rows.value = grupos.flatMap(g => (g.items ?? []).map((item: any) => ({
      tipo: g.tipo,
      id: item.id,
      descripcion: item.descripcion || '—',
    })))
  }
  catch (e: any) {
    error.value = e?.message || 'Error al consultar la API de Indicadores Cambiarios'
    rows.value = []
  }
  finally {
    loading.value = false
  }
}

onMounted(fetchConceptos)
</script>

<template>
  <div class="space-y-4">
    <ExamplesExampleToolbar :sticky="false">
      <UFormField label="Tipo de concepto" class="max-w-sm">
        <USelect v-model="tipo" :items="tipoItems" value-key="value" class="w-full" />
      </UFormField>
    </ExamplesExampleToolbar>

    <ExamplesExampleError v-if="error" :message="error" @retry="fetchConceptos" />

    <ExamplesExampleDataTable
      v-else
      title="Maestro de conceptos"
      :rows="filteredRows"
      :loading="loading"
      :columns="[
        { key: 'tipo', label: 'Tipo', badge: true },
        { key: 'id', label: 'Código', align: 'right' },
        { key: 'descripcion', label: 'Descripción' },
      ]"
      search-placeholder="Filtrar conceptos..."
    />
  </div>
</template>
