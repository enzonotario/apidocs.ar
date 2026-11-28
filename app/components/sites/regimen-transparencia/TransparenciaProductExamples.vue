<script setup lang="ts">
import type { TableColumn } from '~/components/examples/ExampleDataTable.vue'

const props = defineProps<{
  endpoint: string
  title: string
  metricField?: string
  metricLabel?: string
  metricSuffix?: string
  columns: TableColumn[]
}>()

const loading = ref(true)
const error = ref<string | null>(null)
const rows = ref<Record<string, any>[]>([])
const selectedEntity = ref('all')

async function fetchData() {
  loading.value = true
  error.value = null
  try {
    const res = await fetch(`https://api.bcra.gob.ar/transparencia/v1.0/${props.endpoint}`)
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    const json = await res.json()
    rows.value = json.results ?? []
  }
  catch (err: any) {
    error.value = err?.message || 'No se pudieron obtener los datos de Régimen de Transparencia.'
  }
  finally {
    loading.value = false
  }
}

const entityOptions = computed(() => {
  const names = [...new Set(rows.value.map(r => r.descripcionEntidad).filter(Boolean))].sort((a, b) =>
    String(a).localeCompare(String(b), 'es-AR'),
  )
  return [
    { label: `Todas las entidades (${names.length})`, value: 'all' },
    ...names.map(name => ({ label: String(name), value: String(name) })),
  ]
})

const filteredRows = computed(() => {
  if (selectedEntity.value === 'all') return rows.value
  return rows.value.filter(r => r.descripcionEntidad === selectedEntity.value)
})

const uniqueEntities = computed(() =>
  new Set(filteredRows.value.map(r => r.descripcionEntidad || r.codigoEntidad)).size,
)

const metricValues = computed(() => {
  if (!props.metricField) return []
  return filteredRows.value
    .map(r => Number(r[props.metricField!]))
    .filter(v => Number.isFinite(v) && v > 0)
})

const stats = computed(() => {
  const items: any[] = [
    { label: 'Productos informados', value: filteredRows.value.length.toLocaleString('es-AR'), icon: 'i-lucide-layers' },
    { label: 'Entidades financieras', value: uniqueEntities.value.toLocaleString('es-AR'), icon: 'i-lucide-landmark' },
  ]
  if (props.metricField && metricValues.value.length > 0) {
    const avg = metricValues.value.reduce((a, b) => a + b, 0) / metricValues.value.length
    const min = Math.min(...metricValues.value)
    const max = Math.max(...metricValues.value)
    const suffix = props.metricSuffix ?? ''
    items.push({
      label: `${props.metricLabel || 'Promedio'} (prom.)`,
      value: `${avg.toLocaleString('es-AR', { maximumFractionDigits: 2 })}${suffix}`,
      hint: `Mín: ${min.toLocaleString('es-AR', { maximumFractionDigits: 2 })}${suffix} · Máx: ${max.toLocaleString('es-AR', { maximumFractionDigits: 2 })}${suffix}`,
      icon: 'i-lucide-percent',
    })
  }
  else {
    const simplified = filteredRows.value.filter(r => r.procesoSimplificadoDebidaDiligencia === 'SI' || r.procesoSimplificadoDebidaDiligencia === true).length
    items.push({
      label: 'Proceso simplificado',
      value: `${simplified} / ${filteredRows.value.length}`,
      icon: 'i-lucide-check-circle-2',
    })
  }
  return items
})

const topChart = computed(() => {
  if (!props.metricField) return { labels: [], values: [] }
  const byBank = new Map<string, number>()
  for (const r of filteredRows.value) {
    const val = Number(r[props.metricField])
    if (!Number.isFinite(val) || val <= 0) continue
    const bank = String(r.descripcionEntidad || r.codigoEntidad).slice(0, 32)
    const prev = byBank.get(bank)
    if (prev === undefined || val > prev) byBank.set(bank, val)
  }
  const top = [...byBank.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 12)
  return {
    labels: top.map(([bank]) => bank),
    values: top.map(([, val]) => val),
  }
})

onMounted(fetchData)
</script>

<template>
  <div class="space-y-4">
    <ExamplesExampleLoading v-if="loading" />
    <ExamplesExampleError v-else-if="error" :message="error" @retry="fetchData" />
    <template v-else>
      <UCard v-if="entityOptions.length > 2" variant="outline" :ui="{ body: 'p-4' }">
        <div class="flex flex-col gap-3 sm:flex-row sm:items-end">
          <UFormField label="Filtrar por entidad financiera" class="flex-1">
            <USelect v-model="selectedEntity" :items="entityOptions" class="w-full" />
          </UFormField>
          <UButton
            v-if="selectedEntity !== 'all'"
            color="neutral"
            variant="outline"
            icon="i-lucide-x"
            @click="selectedEntity = 'all'"
          >
            Ver todas
          </UButton>
        </div>
      </UCard>

      <ExamplesExampleStatsGrid :items="stats" :columns="3" />

      <ExamplesExampleBarChart
        v-if="metricField && topChart.labels.length > 1"
        :title="`Top entidades por ${metricLabel || metricField}`"
        subtitle="Comparativa en vivo de los valores máximos informados por entidad"
        :labels="topChart.labels"
        :values="topChart.values"
        :dataset-label="metricLabel || metricField"
        :value-suffix="metricSuffix || ''"
        :horizontal="true"
        :height="320"
      />

      <ExamplesExampleDataTable
        :title="title"
        :rows="filteredRows"
        :columns="columns"
        search-placeholder="Buscar por banco, producto o denominación..."
      />
    </template>
  </div>
</template>
