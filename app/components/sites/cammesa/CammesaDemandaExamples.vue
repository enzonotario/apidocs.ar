<script setup lang="ts">
import { Chart as ChartJS, CategoryScale, Legend, LinearScale, LineElement, PointElement, Tooltip } from 'chart.js'
import { Line } from 'vue-chartjs'

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Tooltip, Legend)

const props = withDefaults(defineProps<{
  mode?: 'hoy' | 'fecha'
}>(), {
  mode: 'hoy',
})

const { isDark } = useColorTheme()

const regiones = ref<Array<{ id: number, nombre: string }>>([])
const regionId = ref(1002)
const fecha = ref(new Date(Date.now() - 86400000).toISOString().slice(0, 10))
const rows = ref<Record<string, any>[]>([])
const loading = ref(false)
const error = ref<string | null>(null)

const regionItems = computed(() =>
  regiones.value.map(r => ({ label: `${r.nombre} (${r.id})`, value: r.id })),
)

function fmtMw(v: unknown) {
  return v == null || v === '' ? '—' : `${Number(v).toLocaleString('es-AR')} MW`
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

async function fetchDemanda() {
  loading.value = true
  error.value = null
  try {
    if (!regiones.value.length) await loadRegiones()
    const params = new URLSearchParams({ id_region: String(regionId.value) })
    let url = 'https://api.cammesa.com/demanda-svc/demanda/ObtieneDemandaYTemperaturaRegion'
    if (props.mode === 'fecha') {
      url = 'https://api.cammesa.com/demanda-svc/demanda/ObtieneDemandaYTemperaturaRegionByFecha'
      params.set('fecha', fecha.value)
    }
    const res = await fetch(`${url}?${params.toString()}`)
    const data = await res.json()
    if (!res.ok) throw new Error(data?.message || `HTTP ${res.status}`)
    rows.value = Array.isArray(data) ? data : []
  }
  catch (e: any) {
    error.value = e?.message || 'Error al consultar CAMMESA'
    rows.value = []
  }
  finally {
    loading.value = false
  }
}

function lastWith(key: string) {
  for (let i = rows.value.length - 1; i >= 0; i--) {
    if (rows.value[i]?.[key] != null) return rows.value[i]
  }
  return null
}

function fmtTemp(v: unknown) {
  return v == null || v === '' ? '—' : `${Number(v).toLocaleString('es-AR')} °C`
}

const stats = computed(() => {
  if (!rows.value.length) return []
  if (props.mode === 'fecha') {
    const dem = lastWith('dem')
    const temp = lastWith('temp')
    return [
      { label: 'Demanda', value: fmtMw(dem?.dem), hint: dem ? hora(dem.fecha) : undefined },
      { label: 'Temperatura', value: fmtTemp(temp?.temp) },
      { label: 'Puntos', value: rows.value.length },
    ]
  }
  const hoy = lastWith('demHoy')
  return [
    { label: 'Demanda de hoy', value: fmtMw(hoy?.demHoy), hint: hoy ? hora(hoy.fecha) : undefined },
    { label: 'Prevista', value: fmtMw(lastWith('demPrevista')?.demPrevista) },
    { label: 'Ayer', value: fmtMw(hoy?.demAyer) },
    { label: 'Temperatura', value: fmtTemp(lastWith('tempHoy')?.tempHoy) },
  ]
})

const chartData = computed(() => {
  const labels = rows.value.map(r => hora(r.fecha))
  if (props.mode === 'fecha') {
    return {
      labels,
      datasets: [
        { label: 'Demanda (MW)', data: rows.value.map(r => r.dem ?? null), borderColor: '#2563eb', tension: 0.2, pointRadius: 0 },
      ],
    }
  }
  return {
    labels,
    datasets: [
      { label: 'Hoy', data: rows.value.map(r => r.demHoy ?? null), borderColor: '#2563eb', tension: 0.2, pointRadius: 0 },
      { label: 'Ayer', data: rows.value.map(r => r.demAyer ?? null), borderColor: '#16a34a', tension: 0.2, pointRadius: 0 },
      { label: 'Semana anterior', data: rows.value.map(r => r.demSemanaAnt ?? null), borderColor: '#d97706', tension: 0.2, pointRadius: 0 },
      { label: 'Prevista', data: rows.value.map(r => r.demPrevista ?? null), borderColor: '#9333ea', borderDash: [4, 4], tension: 0.2, pointRadius: 0 },
    ],
  }
})

const chartOptions = computed(() => ({
  responsive: true,
  maintainAspectRatio: false,
  interaction: { mode: 'index' as const, intersect: false },
  plugins: {
    legend: { labels: { color: isDark.value ? '#e5e7eb' : '#374151' } },
  },
  scales: {
    x: { ticks: { color: isDark.value ? '#9ca3af' : '#6b7280', maxTicksLimit: 12 } },
    y: { ticks: { color: isDark.value ? '#9ca3af' : '#6b7280' } },
  },
}))

const tableRows = computed(() => rows.value.map((r) => {
  if (props.mode === 'fecha') {
    return { hora: hora(r.fecha), dem: r.dem ?? '—', temp: r.temp ?? '—' }
  }
  return {
    hora: hora(r.fecha),
    demHoy: r.demHoy ?? '—',
    demPrevista: r.demPrevista ?? '—',
    demAyer: r.demAyer ?? '—',
    demSemanaAnt: r.demSemanaAnt ?? '—',
    tempHoy: r.tempHoy ?? '—',
  }
}))

onMounted(fetchDemanda)
</script>

<template>
  <div class="space-y-4">
    <ExamplesExampleToolbar :sticky="false">
      <form class="flex flex-wrap items-end gap-2" @submit.prevent="fetchDemanda">
        <UFormField label="Región" class="min-w-64 flex-1">
          <USelect v-model="regionId" :items="regionItems" class="w-full" />
        </UFormField>
        <UFormField v-if="mode === 'fecha'" label="Fecha" class="w-44">
          <UInput v-model="fecha" type="date" class="w-full" />
        </UFormField>
        <UButton type="submit" label="Consultar" icon="i-lucide-search" :loading="loading" />
      </form>
    </ExamplesExampleToolbar>

    <ExamplesExampleError v-if="error" :message="error" @retry="fetchDemanda" />

    <template v-else>
      <ExamplesExampleStatsGrid v-if="stats.length" :items="stats" :columns="4" />
      <div v-if="rows.length" class="h-72 rounded-lg border border-default p-3">
        <Line :data="chartData" :options="chartOptions" />
      </div>
      <ExamplesExampleDataTable
        :title="mode === 'fecha' ? 'Demanda y temperatura por fecha' : 'Demanda y temperatura de hoy'"
        :rows="tableRows"
        :loading="loading"
        :columns="mode === 'fecha'
          ? [
              { key: 'hora', label: 'Hora' },
              { key: 'dem', label: 'Demanda (MW)', align: 'right' },
              { key: 'temp', label: 'Temp. (°C)', align: 'right' },
            ]
          : [
              { key: 'hora', label: 'Hora' },
              { key: 'demHoy', label: 'Hoy (MW)', align: 'right' },
              { key: 'demPrevista', label: 'Prevista', align: 'right' },
              { key: 'demAyer', label: 'Ayer', align: 'right' },
              { key: 'demSemanaAnt', label: 'Semana ant.', align: 'right' },
              { key: 'tempHoy', label: 'Temp. (°C)', align: 'right' },
            ]"
        search-placeholder="Filtrar por hora..."
      />
    </template>
  </div>
</template>
