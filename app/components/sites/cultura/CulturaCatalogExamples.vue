<script setup lang="ts">
import type { TableColumn } from '~/components/examples/ExampleDataTable.vue'

const props = defineProps<{
  resource: 'root' | 'organismos' | 'programas' | 'museos' | 'institutos' | 'usuarios'
  title: string
  groupByField?: string
  groupByLabel?: string
  columns?: TableColumn[]
}>()

const loading = ref(true)
const error = ref<string | null>(null)
const items = ref<Record<string, any>[]>([])
const totalCount = ref<number>(0)
const rootEndpoints = ref<{ name: string, url: string }[]>([])

async function fetchData() {
  if (props.resource === 'usuarios') {
    loading.value = false
    return
  }
  loading.value = true
  error.value = null
  try {
    const path = props.resource === 'root' ? '' : `${props.resource}/`
    const query = props.resource === 'root' ? '?format=json' : '?format=json&limit=50'
    const res = await fetch(`https://www.cultura.gob.ar/api/v2.0/${path}${query}`)
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    const json = await res.json()
    if (props.resource === 'root') {
      rootEndpoints.value = Object.entries(json).map(([name, url]) => ({
        name,
        url: String(url),
      }))
    }
    else {
      items.value = json.results ?? []
      totalCount.value = typeof json.count === 'number' ? json.count : items.value.length
    }
  }
  catch (err: any) {
    error.value = err?.message || 'No se pudieron cargar los datos del Ministerio de Cultura.'
  }
  finally {
    loading.value = false
  }
}

const groupedChart = computed(() => {
  if (!props.groupByField || items.value.length === 0) return { labels: [], values: [] }
  const counts = new Map<string, number>()
  for (const item of items.value) {
    const raw = item[props.groupByField]
    const label = (typeof raw === 'string' && raw.trim()) ? raw.trim() : 'Sin especificar'
    counts.set(label, (counts.get(label) ?? 0) + 1)
  }
  const top = [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 12)
  return {
    labels: top.map(([k]) => k.slice(0, 36)),
    values: top.map(([, v]) => v),
  }
})

const stats = computed(() => [
  { label: 'Total en la API', value: totalCount.value.toLocaleString('es-AR'), icon: 'i-lucide-database' },
  { label: 'Cargados en muestra', value: items.value.length.toLocaleString('es-AR'), icon: 'i-lucide-landmark' },
  {
    label: props.groupByLabel ? `${props.groupByLabel} únicos` : 'Categorías',
    value: groupedChart.value.labels.length || '—',
    icon: 'i-lucide-tags',
  },
])

const sampleUsuario = [
  { label: 'username', value: 'operador_cultura', mono: true },
  { label: 'email', value: 'contacto@cultura.gob.ar' },
  { label: 'is_staff', value: true, badge: true, badgeColor: 'info' as const },
  { label: 'Autenticación', value: 'Requerida (HTTP 401 sin credenciales)', badge: true, badgeColor: 'warning' as const },
]

onMounted(fetchData)
</script>

<template>
  <div class="space-y-4">
    <template v-if="resource === 'usuarios'">
      <UAlert
        color="warning"
        variant="subtle"
        icon="i-lucide-lock"
        title="Endpoint con autenticación requerida"
        description="El listado de usuarios de la API del Ministerio de Cultura requiere credenciales autorizadas (responde HTTP 401 si se consulta de forma anónima). Debajo se muestra la estructura esperada de cada registro."
      />
      <ExamplesExampleKeyValueCard
        title="Ejemplo de objeto Usuario"
        :items="sampleUsuario"
      />
    </template>

    <template v-else>
      <ExamplesExampleLoading v-if="loading" />
      <ExamplesExampleError v-else-if="error" :message="error" @retry="fetchData" />

      <template v-else-if="resource === 'root'">
        <div class="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <UCard
            v-for="ep in rootEndpoints"
            :key="ep.name"
            variant="outline"
            :ui="{ body: 'p-4 space-y-1.5' }"
          >
            <div class="flex items-center justify-between gap-2">
              <span class="font-semibold capitalize">{{ ep.name }}</span>
              <UBadge color="info" variant="subtle" size="xs">
                GET
              </UBadge>
            </div>
            <p class="truncate font-mono text-xs text-[var(--vp-c-text-2,#67676c)]">
              {{ ep.url }}
            </p>
          </UCard>
        </div>
      </template>

      <template v-else>
        <UAlert
          v-if="items.length === 0"
          color="info"
          variant="subtle"
          icon="i-lucide-info"
          title="La API respondió sin registros activos"
          :description="`GET /api/v2.0/${resource}/ devolvió HTTP 200 con count: 0 actualmente en el servidor del Ministerio de Cultura.`"
        />

        <template v-else>
          <ExamplesExampleStatsGrid :items="stats" :columns="3" />

          <ExamplesExampleBarChart
            v-if="groupByField && groupedChart.labels.length > 1"
            :title="`Distribución por ${groupByLabel || groupByField}`"
            :labels="groupedChart.labels"
            :values="groupedChart.values"
            :dataset-label="title"
            :horizontal="true"
            :height="280"
          />

          <ExamplesExampleDataTable
            :title="title"
            :rows="items"
            :columns="columns ?? []"
            search-placeholder="Buscar en el catálogo..."
          />
        </template>
      </template>
    </template>
  </div>
</template>
