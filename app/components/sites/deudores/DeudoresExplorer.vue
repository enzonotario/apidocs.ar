<script setup lang="ts">
import type { TableColumn } from '~/components/examples/ExampleDataTable.vue'

const props = defineProps<{
  mode: 'actual' | 'historicas' | 'cheques'
}>()

const PRESETS = [
  { label: 'Banco Nación', cuit: '30500010912' },
  { label: 'YPF S.A.', cuit: '30546689979' },
  { label: 'MercadoLibre', cuit: '30703088534' },
]

const SITUACION_LABELS: Record<number, string> = {
  1: '1 — Normal',
  2: '2 — Seguimiento',
  3: '3 — Con problemas',
  4: '4 — Alto riesgo',
  5: '5 — Irrecuperable',
}

const identificacion = ref(PRESETS[0]!.cuit)
const loading = ref(false)
const error = ref<string | null>(null)
const noChequesFound = ref(false)
const data = ref<any>(null)

const endpointUrl = computed(() => {
  const id = encodeURIComponent(identificacion.value.replace(/\D/g, ''))
  if (props.mode === 'historicas') return `https://api.bcra.gob.ar/centraldedeudores/v1.0/Deudas/Historicas/${id}`
  if (props.mode === 'cheques') return `https://api.bcra.gob.ar/centraldedeudores/v1.0/Deudas/ChequesRechazados/${id}`
  return `https://api.bcra.gob.ar/centraldedeudores/v1.0/Deudas/${id}`
})

async function fetchData() {
  const clean = identificacion.value.replace(/\D/g, '')
  if (!clean) return
  loading.value = true
  error.value = null
  noChequesFound.value = false
  data.value = null
  try {
    const res = await fetch(endpointUrl.value)
    const json = await res.json()
    if (!res.ok) {
      if (res.status === 404 && props.mode === 'cheques') {
        noChequesFound.value = true
        return
      }
      throw new Error(json.errorMessages?.join(', ') || `No se encontraron datos (HTTP ${res.status})`)
    }
    data.value = json.results
  }
  catch (err: any) {
    error.value = err?.message || 'Error al consultar la Central de Deudores.'
  }
  finally {
    loading.value = false
  }
}

function selectPreset(cuit: string) {
  identificacion.value = cuit
  fetchData()
}

function situacionColor(sit: number) {
  if (sit <= 1) return 'success' as const
  if (sit === 2) return 'warning' as const
  return 'error' as const
}

function formatPeriodo(p: string | number) {
  const s = String(p ?? '')
  return s.length === 6 ? `${s.slice(0, 4)}-${s.slice(4)}` : s || '—'
}

const flatDeudaRows = computed(() => {
  if (!data.value?.periodos) return []
  return data.value.periodos.flatMap((p: any) =>
    (p.entidades ?? []).map((e: any) => ({
      periodo: p.periodo,
      ...e,
    })),
  )
})

const flatChequeRows = computed(() => {
  if (!data.value?.causales) return []
  return data.value.causales.flatMap((c: any) =>
    (c.entidades ?? []).flatMap((ent: any) =>
      (ent.detalle ?? []).map((det: any) => ({
        causal: c.causal,
        entidad: ent.entidad,
        ...det,
      })),
    ),
  )
})

const historicoChart = computed(() => {
  const periodos = [...(data.value?.periodos ?? [])].reverse()
  return {
    labels: periodos.map((p: any) => formatPeriodo(p.periodo)),
    values: periodos.map((p: any) =>
      (p.entidades ?? []).reduce((sum: number, e: any) => sum + Number(e.monto || 0), 0),
    ),
  }
})

const stats = computed(() => {
  if (!data.value) return []
  if (props.mode === 'cheques') {
    const totalMonto = flatChequeRows.value.reduce((s: number, r: any) => s + Number(r.monto || 0), 0)
    const pagados = flatChequeRows.value.filter((r: any) => Boolean(r.fechaPago)).length
    return [
      { label: 'Denominación', value: data.value.denominacion || '—', icon: 'i-lucide-building-2' },
      { label: 'Cheques rechazados', value: flatChequeRows.value.length, icon: 'i-lucide-file-warning' },
      { label: 'Monto total', value: `$${totalMonto.toLocaleString('es-AR')}`, hint: `${pagados} abonados`, icon: 'i-lucide-banknote' },
    ]
  }
  const latest = data.value.periodos?.[0]
  const latestEntities = latest?.entidades ?? []
  const totalMonto = latestEntities.reduce((s: number, e: any) => s + Number(e.monto || 0), 0)
  const worstSit = latestEntities.reduce((m: number, e: any) => Math.max(m, Number(e.situacion || 0)), 0)
  return [
    { label: 'Denominación', value: data.value.denominacion || '—', icon: 'i-lucide-building-2' },
    { label: 'Monto último período (miles $)', value: `$${totalMonto.toLocaleString('es-AR')}`, hint: latest?.periodo ? `Período ${formatPeriodo(latest.periodo)}` : undefined, icon: 'i-lucide-banknote' },
    {
      label: 'Entidades / Situación',
      value: `${latestEntities.length} entidades`,
      badge: worstSit ? (SITUACION_LABELS[worstSit] ?? `Sit. ${worstSit}`) : undefined,
      badgeColor: situacionColor(worstSit),
    },
  ]
})

const deudaColumns = computed<TableColumn[]>(() => {
  const base: TableColumn[] = [
    { key: 'periodo', label: 'Período', badge: true, format: (v: any) => formatPeriodo(v) },
    { key: 'entidad', label: 'Entidad' },
    {
      key: 'situacion',
      label: 'Situación',
      badge: true,
      badgeColor: (v: number) => situacionColor(Number(v)),
      format: (v: number) => SITUACION_LABELS[Number(v)] ?? `Sit. ${v}`,
    },
    { key: 'monto', label: 'Monto (miles $)', align: 'right', format: (v: number) => `$${Number(v ?? 0).toLocaleString('es-AR')}` },
  ]
  if (props.mode === 'actual') {
    base.push(
      { key: 'diasAtrasoPago', label: 'Días atraso', align: 'right', format: (v: number) => String(v ?? 0) },
      { key: 'fechaSit1', label: 'Fecha Sit. 1', align: 'right' },
    )
  }
  return base
})

const chequeColumns: TableColumn[] = [
  { key: 'causal', label: 'Causal', badge: true },
  { key: 'entidad', label: 'Entidad' },
  { key: 'nroCheque', label: 'N° Cheque' },
  { key: 'fechaRechazo', label: 'Fecha rechazo' },
  { key: 'monto', label: 'Monto ($)', align: 'right', format: (v: number) => `$${Number(v ?? 0).toLocaleString('es-AR')}` },
  { key: 'estadoMulta', label: 'Multa', badge: true },
]

onMounted(fetchData)
</script>

<template>
  <div class="space-y-4">
    <UCard variant="outline" :ui="{ body: 'p-4 sm:p-5 space-y-3' }">
      <form class="flex flex-col gap-3 sm:flex-row sm:items-end" @submit.prevent="fetchData">
        <UFormField label="CUIT / CUIL / CDI (11 dígitos)" class="flex-1">
          <UInput v-model="identificacion" placeholder="30500010912" icon="i-lucide-id-card" class="w-full" />
        </UFormField>
        <UButton type="submit" icon="i-lucide-search" :loading="loading">
          Consultar
        </UButton>
      </form>

      <div class="flex flex-wrap items-center gap-2 text-xs">
        <span class="text-[var(--vp-c-text-2,#67676c)]">Ejemplos rápidos:</span>
        <UButton
          v-for="p in PRESETS"
          :key="p.cuit"
          size="xs"
          :color="identificacion === p.cuit ? 'primary' : 'neutral'"
          :variant="identificacion === p.cuit ? 'soft' : 'outline'"
          @click="selectPreset(p.cuit)"
        >
          {{ p.label }} ({{ p.cuit }})
        </UButton>
      </div>
    </UCard>

    <ExamplesExampleLoading v-if="loading" />
    <UAlert
      v-else-if="noChequesFound"
      color="success"
      variant="subtle"
      icon="i-lucide-check-circle-2"
      title="Sin cheques rechazados registrados"
      :description="`El CUIT ${identificacion} no registra cheques rechazados en la Central de Deudores del BCRA (HTTP 404).`"
    />
    <ExamplesExampleError v-else-if="error" :message="error" @retry="fetchData" />

    <template v-else-if="data">
      <ExamplesExampleStatsGrid :items="stats" :columns="3" />

      <ExamplesExampleBarChart
        v-if="mode === 'historicas' && historicoChart.labels.length > 0"
        title="Evolución histórica de deuda por período"
        subtitle="Suma de montos declarados en miles de pesos"
        :labels="historicoChart.labels"
        :values="historicoChart.values"
        dataset-label="Monto (miles $)"
      />

      <ExamplesExampleDataTable
        v-if="mode === 'cheques'"
        title="Cheques rechazados"
        :rows="flatChequeRows"
        :columns="chequeColumns"
        search-placeholder="Filtrar por causal, entidad o cheque..."
      />

      <ExamplesExampleDataTable
        v-else
        :title="mode === 'historicas' ? 'Detalle histórico por período y entidad' : 'Deudas declaradas por entidad'"
        :rows="flatDeudaRows"
        :columns="deudaColumns"
        search-placeholder="Filtrar por entidad o período..."
      />
    </template>
  </div>
</template>
