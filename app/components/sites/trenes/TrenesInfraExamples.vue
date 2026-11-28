<script setup lang="ts">
const props = defineProps<{
  resource: 'gerencias' | 'ramales' | 'estaciones'
}>()

const loading = ref(true)
const error = ref<string | null>(null)
const items = ref<Record<string, any>[]>([])

const idEmpresa = ref('1')
const idGerencia = ref('1')
const nombreEstacion = ref('')

const GERENCIA_PRESETS = [
  { label: 'Línea Mitre (1)', value: '1' },
  { label: 'Línea Sarmiento (2)', value: '2' },
  { label: 'Línea Roca (3)', value: '3' },
  { label: 'Línea San Martín (4)', value: '4' },
  { label: 'Belgrano Sur (5)', value: '5' },
]

function buildUrl() {
  if (props.resource === 'gerencias') {
    return `https://ariedro.dev/api-trenes/infraestructura/gerencias?idEmpresa=${encodeURIComponent(idEmpresa.value)}`
  }
  if (props.resource === 'ramales') {
    return `https://ariedro.dev/api-trenes/infraestructura/ramales?idGerencia=${encodeURIComponent(idGerencia.value)}`
  }
  const params = new URLSearchParams()
  if (nombreEstacion.value.trim()) params.set('nombre', nombreEstacion.value.trim())
  const qs = params.toString()
  return `https://ariedro.dev/api-trenes/infraestructura/estaciones${qs ? `?${qs}` : ''}`
}

async function fetchData() {
  loading.value = true
  error.value = null
  try {
    const res = await fetch(buildUrl())
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    const json = await res.json()
    items.value = Array.isArray(json) ? json : (json.results ?? json.data ?? [])
  }
  catch (err: any) {
    error.value = err?.message || 'No se pudo consultar la API de Trenes SOFSE.'
  }
  finally {
    loading.value = false
  }
}

const columns = computed(() => {
  if (props.resource === 'gerencias') {
    return [
      { key: 'id', label: 'ID', badge: true },
      { key: 'nombre', label: 'Gerencia / Línea' },
    ]
  }
  if (props.resource === 'ramales') {
    return [
      { key: 'id', label: 'ID', badge: true },
      { key: 'nombre', label: 'Ramal' },
      { key: 'sigla', label: 'Sigla', badge: true },
    ]
  }
  return [
    { key: 'id', label: 'ID', badge: true },
    { key: 'nombre', label: 'Estación' },
    { key: 'idRamal', label: 'ID Ramal' },
    { key: 'latitud', label: 'Latitud', align: 'right' as const },
    { key: 'longitud', label: 'Longitud', align: 'right' as const },
  ]
})

const title = computed(() => {
  if (props.resource === 'gerencias') return 'Gerencias / Líneas ferroviarias'
  if (props.resource === 'ramales') return 'Ramales de la gerencia'
  return 'Estaciones ferroviarias'
})

const stats = computed(() => [
  { label: 'Resultados devueltos', value: items.value.length.toLocaleString('es-AR'), icon: 'i-lucide-train-front' },
  {
    label: 'Recurso',
    value: props.resource,
    badge: 'GET',
    badgeColor: 'info' as const,
  },
])

onMounted(fetchData)
</script>

<template>
  <div class="space-y-4">
    <UCard variant="outline" :ui="{ body: 'p-4 sm:p-5' }">
      <form class="flex flex-col gap-3 sm:flex-row sm:items-end" @submit.prevent="fetchData">
        <UFormField v-if="resource === 'gerencias'" label="ID Empresa" class="flex-1">
          <UInput v-model="idEmpresa" placeholder="1" class="w-full" />
        </UFormField>

        <UFormField v-else-if="resource === 'ramales'" label="Gerencia / Línea" class="flex-1">
          <USelect v-model="idGerencia" :items="GERENCIA_PRESETS" class="w-full" @update:model-value="fetchData" />
        </UFormField>

        <UFormField v-else label="Filtrar por nombre de estación (opcional)" class="flex-1">
          <UInput v-model="nombreEstacion" placeholder="Ej: Retiro, Once, Tigre..." icon="i-lucide-search" class="w-full" />
        </UFormField>

        <UButton type="submit" icon="i-lucide-refresh-cw" :loading="loading">
          Consultar
        </UButton>
      </form>
    </UCard>

    <ExamplesExampleLoading v-if="loading" />
    <ExamplesExampleError v-else-if="error" :message="error" @retry="fetchData" />
    <template v-else>
      <ExamplesExampleStatsGrid :items="stats" :columns="2" />
      <ExamplesExampleDataTable
        :title="title"
        :rows="items"
        :columns="columns"
        search-placeholder="Filtrar en la tabla..."
      />
    </template>
  </div>
</template>
