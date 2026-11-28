<script setup lang="ts">
import type { TableColumn } from '~/components/examples/ExampleDataTable.vue'

const PRESETS = [
  { label: 'Retiro (Mitre)', id: '332' },
  { label: 'Constitución (Roca)', id: '93' },
  { label: 'Once (Sarmiento)', id: '293' },
  { label: 'Belgrano C (Mitre)', id: '34' },
  { label: 'Tigre (Mitre)', id: '389' },
  { label: 'Retiro (San Martín)', id: '463' },
]

const SENTIDO_OPTIONS = [
  { label: 'Todos los sentidos', value: 'all' },
  { label: 'Ida (1)', value: '1' },
  { label: 'Vuelta (2)', value: '2' },
]

const stationId = ref('332')
const cantidad = ref('10')
const sentido = ref('all')
const loading = ref(true)
const error = ref<string | null>(null)
const responseTimestamp = ref<number | null>(null)
const arrivals = ref<Record<string, any>[]>([])

async function fetchArrivals() {
  if (!stationId.value.trim()) return
  loading.value = true
  error.value = null
  try {
    const params = new URLSearchParams()
    params.set('cantidad', cantidad.value.trim() || '10')
    if (sentido.value && sentido.value !== 'all') params.set('sentido', sentido.value)
    const res = await fetch(`https://ariedro.dev/api-trenes/arribos/estacion/${encodeURIComponent(stationId.value.trim())}?${params.toString()}`)
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    const json = await res.json()
    responseTimestamp.value = typeof json?.timestamp === 'number' ? json.timestamp : null
    arrivals.value = Array.isArray(json) ? json : (json.results ?? json.arribos ?? json.data ?? [])
  }
  catch (err: any) {
    error.value = err?.message || 'No se pudieron obtener los próximos arribos.'
  }
  finally {
    loading.value = false
  }
}

function selectPreset(id: string) {
  stationId.value = id
  fetchArrivals()
}

function formatTimeAR(iso?: string | null) {
  if (!iso) return null
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return null
  return new Intl.DateTimeFormat('es-AR', {
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'America/Argentina/Buenos_Aires',
  }).format(date)
}

function formatSeconds(sec: unknown, enAnden?: string | null) {
  if (enAnden) return 'En andén'
  const num = Number(sec)
  if (!Number.isFinite(num)) return '—'
  if (num <= 30) return 'Ahora'
  const mins = Math.round(num / 60)
  if (mins < 60) return `${mins} min`
  const h = Math.floor(mins / 60)
  const m = mins % 60
  return m > 0 ? `${h}h ${m}m` : `${h}h`
}

const stationName = computed(() => {
  const first = arrivals.value[0]
  return first?.arribo?.nombre || PRESETS.find(p => p.id === stationId.value)?.label || `Estación #${stationId.value}`
})

const updatedAtLabel = computed(() => {
  if (!responseTimestamp.value) return '—'
  return formatTimeAR(new Date(responseTimestamp.value * 1000).toISOString()) ?? '—'
})

const nextTrainLabel = computed(() => {
  const first = arrivals.value[0]
  if (!first) return '—'
  return formatSeconds(first.arribo?.segundos, first.arribo?.salida?.enAnden)
})

const stats = computed(() => [
  { label: 'Estación', value: stationName.value, icon: 'i-lucide-map-pin' },
  { label: 'Arribos informados', value: arrivals.value.length.toLocaleString('es-AR'), icon: 'i-lucide-train-front' },
  { label: 'Próximo tren', value: nextTrainLabel.value, icon: 'i-lucide-clock' },
  { label: 'Actualizado', value: updatedAtLabel.value, icon: 'i-lucide-refresh-cw' },
])

const normalizedRows = computed(() =>
  arrivals.value.map((item) => {
    const arribo = item.arribo ?? {}
    const servicio = item.servicio ?? {}
    const ramal = servicio.ramal ?? {}
    const equipo = arribo.equipo ?? servicio.equipo ?? {}
    const llegadaIso = arribo.llegada?.real || arribo.llegada?.estimada || arribo.llegada?.programada
    const salidaIso = arribo.salida?.real || arribo.salida?.estimada || arribo.salida?.programada
    const hora = formatTimeAR(llegadaIso || salidaIso) ?? '—'
    const destino = servicio.hasta?.estacion?.nombre || ramal.cabeceraFinal?.nombre || '—'
    const origen = servicio.desde?.estacion?.nombre || ramal.cabeceraInicial?.nombre
    const enAnden = Boolean(arribo.salida?.enAnden || arribo.salida?.inArea)
    const cancelado = Boolean(servicio.cancelacion)

    let estado = servicio.tipo?.nombre || 'Normal'
    if (cancelado) estado = 'Cancelado'
    else if (enAnden) estado = 'En andén'
    else if (arribo.llegada?.real || arribo.salida?.real) estado = 'Confirmado'
    else if (arribo.programada) estado = 'Programado'

    return {
      tiempo: formatSeconds(arribo.segundos, arribo.salida?.enAnden),
      segundos: typeof arribo.segundos === 'number' ? arribo.segundos : Number.POSITIVE_INFINITY,
      enAnden,
      cancelado,
      lineaRamal: [servicio.gerencia?.nombre, ramal.nombre].filter(Boolean).join(' · ') || '—',
      destino: origen && origen !== destino ? `${origen} → ${destino}` : destino,
      anden: arribo.anden?.nombre ? `Andén ${arribo.anden.nombre}` : '—',
      hora,
      formacion: [
        servicio.numero ? `#${servicio.numero}` : null,
        equipo.nombre ? `${equipo.nombre}${Number(equipo.esElectrico) === 1 ? ' (Eléc.)' : ''}` : null,
      ].filter(Boolean).join(' · ') || '—',
      estado,
    }
  }),
)

const columns: TableColumn[] = [
  {
    key: 'tiempo',
    label: 'Arribo',
    badge: true,
    badgeColor: (_v, row) => {
      if (row.cancelado) return 'error'
      if (row.enAnden || row.segundos <= 180) return 'success'
      if (row.segundos <= 600) return 'info'
      return 'neutral'
    },
  },
  { key: 'lineaRamal', label: 'Línea / Ramal' },
  { key: 'destino', label: 'Recorrido' },
  { key: 'anden', label: 'Andén', badge: true },
  { key: 'hora', label: 'Hora (AR)', align: 'right' },
  { key: 'formacion', label: 'Tren / Formación' },
  {
    key: 'estado',
    label: 'Estado',
    badge: true,
    badgeColor: (_v, row) => {
      if (row.cancelado) return 'error'
      if (row.enAnden) return 'success'
      return 'neutral'
    },
  },
]

onMounted(fetchArrivals)
</script>

<template>
  <div class="space-y-4">
    <UCard variant="outline" :ui="{ body: 'p-4 sm:p-5 space-y-3' }">
      <form class="flex flex-col gap-3 sm:flex-row sm:items-end" @submit.prevent="fetchArrivals">
        <UFormField label="ID de Estación" class="flex-1">
          <UInput v-model="stationId" placeholder="Ej: 332" icon="i-lucide-train-front" class="w-full" />
        </UFormField>
        <UFormField label="Sentido" class="sm:w-44">
          <USelect v-model="sentido" :items="SENTIDO_OPTIONS" class="w-full" @update:model-value="fetchArrivals" />
        </UFormField>
        <UFormField label="Cantidad" class="sm:w-28">
          <UInput v-model="cantidad" type="number" min="1" max="50" class="w-full" />
        </UFormField>
        <UButton type="submit" icon="i-lucide-clock" :loading="loading">
          Ver próximos arribos
        </UButton>
      </form>

      <div class="flex flex-wrap items-center gap-2 text-xs">
        <span class="text-[var(--vp-c-text-2,#67676c)]">Estaciones rápidas:</span>
        <UButton
          v-for="p in PRESETS"
          :key="p.id"
          size="xs"
          :color="stationId === p.id ? 'primary' : 'neutral'"
          :variant="stationId === p.id ? 'soft' : 'outline'"
          @click="selectPreset(p.id)"
        >
          {{ p.label }} (#{{ p.id }})
        </UButton>
      </div>
    </UCard>

    <ExamplesExampleLoading v-if="loading" />
    <ExamplesExampleError v-else-if="error" :message="error" @retry="fetchArrivals" />
    <template v-else>
      <ExamplesExampleStatsGrid :items="stats" :columns="4" />
      <ExamplesExampleDataTable
        :title="`Próximos arribos — ${stationName} (#${stationId})`"
        :rows="normalizedRows"
        :columns="columns"
        search-placeholder="Filtrar por ramal, destino, andén..."
        empty-message="No hay arribos informados en este momento para esta estación."
      />
    </template>
  </div>
</template>
