<script setup lang="ts">
import { Chart as ChartJS, CategoryScale, Legend, LinearScale, LineElement, PointElement, Tooltip } from 'chart.js'
import { Line } from 'vue-chartjs'

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Tooltip, Legend)

const props = withDefaults(defineProps<{
  mode?: 'serie' | 'ultimo'
}>(), {
  mode: 'serie',
})

const { isDark } = useColorTheme()
const regiones = ref<Array<{ id: number, nombre: string }>>([])
const regionId = ref(1002)
const serie = ref<Record<string, any>[]>([])
const ultimo = ref<Record<string, any> | null>(null)
const loading = ref(false)
const error = ref<string | null>(null)

const regionItems = computed(() =>
  regiones.value.map(r => ({ label: `${r.nombre} (${r.id})`, value: r.id })),
)

function fmtMw(v: unknown) {
  return v == null || v === '' ? '—' : `${Number(v).toLocaleString('es-AR', { maximumFractionDigits: 1 })} MW`
}

function hora(fechaIso: string) {
  const d = new Date(fechaIso)
  if (Number.isNaN(d.getTime())) return fechaIso
  return d.toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit', hour12: false })
}

async function loadRegiones() {
  const res = await fetch('https://api.cammesa.com/demanda-svc/demanda/RegionesDemanda')
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  const data = await res.json()
  regiones.value = (Array.isArray(data) ? data : [])
    .map((r: any) => ({ id: Number(r.id), nombre: String(r.nombre || r.id) }))
    .sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'))
}

async function fetchGeneracion() {
  loading.value = true
  error.value = null
  try {
    if (!regiones.value.length) await loadRegiones()
    const path = props.mode === 'ultimo'
      ? 'generacion/ObtieneParticipacionEnergiaPorRegion'
      : 'generacion/ObtieneGeneracioEnergiaPorRegion'
    const res = await fetch(`https://api.cammesa.com/demanda-svc/${path}?id_region=${regionId.value}`)
    const data = await res.json()
    if (!res.ok) throw new Error(data?.message || `HTTP ${res.status}`)
    if (props.mode === 'ultimo') {
      ultimo.value = data && typeof data === 'object' ? data : null
      serie.value = []
    }
    else {
      serie.value = Array.isArray(data) ? data : []
      ultimo.value = [...serie.value].reverse().find(r => r.sumTotal != null) || null
    }
  }
  catch (e: any) {
    error.value = e?.message || 'Error al consultar CAMMESA'
    serie.value = []
    ultimo.value = null
  }
  finally {
    loading.value = false
  }
}

const stats = computed(() => {
  const row = ultimo.value
  if (!row) return []
  return [
    { label: 'Total', value: fmtMw(row.sumTotal), hint: row.fecha ? hora(row.fecha) : undefined },
    { label: 'Térmica', value: fmtMw(row.termico) },
    { label: 'Hidráulica', value: fmtMw(row.hidraulico) },
    { label: 'Renovable', value: fmtMw(row.renovable) },
    { label: 'Nuclear', value: fmtMw(row.nuclear) },
    { label: 'Importación', value: fmtMw(row.importacion) },
  ]
})

const chartData = computed(() => ({
  labels: serie.value.map(r => hora(r.fecha)),
  datasets: [
    { label: 'Total', data: serie.value.map(r => r.sumTotal ?? null), borderColor: '#111827', tension: 0.2, pointRadius: 0 },
    { label: 'Térmica', data: serie.value.map(r => r.termico ?? null), borderColor: '#dc2626', tension: 0.2, pointRadius: 0 },
    { label: 'Hidráulica', data: serie.value.map(r => r.hidraulico ?? null), borderColor: '#2563eb', tension: 0.2, pointRadius: 0 },
    { label: 'Renovable', data: serie.value.map(r => r.renovable ?? null), borderColor: '#16a34a', tension: 0.2, pointRadius: 0 },
    { label: 'Nuclear', data: serie.value.map(r => r.nuclear ?? null), borderColor: '#9333ea', tension: 0.2, pointRadius: 0 },
    { label: 'Importación', data: serie.value.map(r => r.importacion ?? null), borderColor: '#d97706', tension: 0.2, pointRadius: 0 },
  ],
}))

const chartOptions = computed(() => ({
  responsive: true,
  maintainAspectRatio: false,
  interaction: { mode: 'index' as const, intersect: false },
  plugins: { legend: { labels: { color: isDark.value ? '#e5e7eb' : '#374151' } } },
  scales: {
    x: { ticks: { color: isDark.value ? '#9ca3af' : '#6b7280', maxTicksLimit: 12 } },
    y: { ticks: { color: isDark.value ? '#9ca3af' : '#6b7280' } },
  },
}))

const tableRows = computed(() => serie.value.map(r => ({
  hora: hora(r.fecha),
  sumTotal: r.sumTotal ?? '—',
  termico: r.termico ?? '—',
  hidraulico: r.hidraulico ?? '—',
  renovable: r.renovable ?? '—',
  nuclear: r.nuclear ?? '—',
  importacion: r.importacion ?? '—',
})))

onMounted(fetchGeneracion)
</script>

<template>
  <div class="space-y-4">
    <ExamplesExampleToolbar :sticky="false">
      <form class="flex flex-wrap items-end gap-2" @submit.prevent="fetchGeneracion">
        <UFormField label="Región" class="min-w-64 flex-1">
          <USelect v-model="regionId" :items="regionItems" class="w-full" />
        </UFormField>
        <UButton type="submit" label="Consultar" icon="i-lucide-search" :loading="loading" />
      </form>
    </ExamplesExampleToolbar>

    <ExamplesExampleError v-if="error" :message="error" @retry="fetchGeneracion" />

    <template v-else>
      <ExamplesExampleStatsGrid v-if="stats.length" :items="stats" :columns="3" />
      <div v-if="mode === 'serie' && serie.length" class="h-72 rounded-lg border border-default p-3">
        <Line :data="chartData" :options="chartOptions" />
      </div>
      <ExamplesExampleDataTable
        v-if="mode === 'serie'"
        title="Generación por tipo"
        :rows="tableRows"
        :loading="loading"
        :columns="[
          { key: 'hora', label: 'Hora' },
          { key: 'sumTotal', label: 'Total (MW)', align: 'right' },
          { key: 'termico', label: 'Térmica', align: 'right' },
          { key: 'hidraulico', label: 'Hidráulica', align: 'right' },
          { key: 'renovable', label: 'Renovable', align: 'right' },
          { key: 'nuclear', label: 'Nuclear', align: 'right' },
          { key: 'importacion', label: 'Importación', align: 'right' },
        ]"
        search-placeholder="Filtrar por hora..."
      />
    </template>
  </div>
</template>
