<script setup lang="ts">
type Endpoint = 'balance' | 'mercado' | 'sectores'

interface Nodo {
  sector?: number
  codigo: number
  descripción?: string | null
  monto: number
  hijos?: Nodo[] | null
}

const props = defineProps<{
  endpoint: Endpoint
  title: string
}>()

const BASE_URL = 'https://api.bcra.gob.ar/indicadorescambiarios/v1'
const MAX_FALLBACK_MONTHS = 6

const isSectores = computed(() => props.endpoint === 'sectores')

function monthsAgo(n: number, from = new Date()) {
  const d = new Date(from.getFullYear(), from.getMonth() - n, 1)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
}

function previousMonth(mes: string) {
  const [y, m] = mes.split('-').map(Number)
  return monthsAgo(1, new Date(y!, m! - 1, 1))
}

// The API publishes with a lag of a few months and returns zeroed trees for
// periods without data, so start a few months back and step back if empty.
const mes = ref(monthsAgo(3))
const codigoConcepto = ref<string | number>('')
const codigoSector = ref('0')

const sectorItems = [
  { label: 'Todos los sectores', value: 'all' },
  ...Array.from({ length: 30 }, (_, i) => ({ label: `Sector ${i}`, value: String(i) })),
]

const rows = ref<Record<string, any>[]>([])
const periodo = ref<string | null>(null)
const loading = ref(false)
const error = ref<string | null>(null)

const montoFormatter = new Intl.NumberFormat('es-AR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

function flatten(nodes: Nodo[], depth = 0, out: Record<string, any>[] = []) {
  for (const node of nodes) {
    out.push({
      sector: node.sector,
      codigo: node.codigo,
      descripcion: node['descripción'] || '—',
      monto: node.monto,
      depth,
    })
    if (node.hijos?.length) {
      flatten(node.hijos, depth + 1, out)
    }
  }
  return out
}

function buildUrl(mesValue: string) {
  const params = new URLSearchParams({ periodo: mesValue.replace('-', '') })
  if (isSectores.value && codigoSector.value !== 'all') {
    params.set('codigoSector', codigoSector.value)
  }
  const concepto = String(codigoConcepto.value ?? '').trim()
  if (concepto) {
    params.set('codigoConcepto', concepto)
  }
  return `${BASE_URL}/${props.endpoint}?${params.toString()}`
}

async function request(mesValue: string) {
  const res = await fetch(buildUrl(mesValue))
  const data = await res.json().catch(() => null)
  if (!res.ok) {
    throw new Error(data?.Mensaje || `HTTP ${res.status}`)
  }
  if (isSectores.value) {
    const first = Array.isArray(data) ? data[0] : null
    return { periodo: first?.periodo ?? null, nodos: (first?.Sectores ?? []) as Nodo[] }
  }
  return { periodo: data?.periodo ?? null, nodos: (data?.rubros ?? []) as Nodo[] }
}

function hasData(nodos: Nodo[]) {
  return nodos.some(n => n.monto !== 0)
}

async function fetchData(fallback = false) {
  const maxFallback = fallback ? MAX_FALLBACK_MONTHS : 0
  loading.value = true
  error.value = null
  try {
    let result = await request(mes.value)
    for (let i = 0; i < maxFallback && !hasData(result.nodos); i++) {
      mes.value = previousMonth(mes.value)
      result = await request(mes.value)
    }
    periodo.value = result.periodo
    rows.value = flatten(result.nodos)
  }
  catch (e: any) {
    error.value = e?.message || 'Error al consultar la API de Indicadores Cambiarios'
    rows.value = []
  }
  finally {
    loading.value = false
  }
}

const columns = computed(() => [
  ...(isSectores.value && codigoSector.value === 'all' ? [{ key: 'sector', label: 'Sector', align: 'right' as const }] : []),
  { key: 'descripcion', label: 'Concepto' },
  { key: 'codigo', label: 'Código', align: 'right' as const },
  {
    key: 'monto',
    label: isSectores.value ? 'Monto' : 'Monto (millones USD)',
    align: 'right' as const,
    format: (v: number) => montoFormatter.format(v),
  },
])

const tableTitle = computed(() => {
  if (!periodo.value) {
    return props.title
  }
  return `${props.title} — ${periodo.value.slice(4, 6)}/${periodo.value.slice(0, 4)}`
})

onMounted(() => fetchData(true))
</script>

<template>
  <div class="space-y-4">
    <ExamplesExampleToolbar :sticky="false">
      <form class="flex flex-wrap items-end gap-2" @submit.prevent="fetchData()">
        <UFormField label="Periodo" class="w-44">
          <UInput v-model="mes" type="month" class="w-full" />
        </UFormField>
        <UFormField v-if="isSectores" label="Sector" class="w-52">
          <USelect v-model="codigoSector" :items="sectorItems" value-key="value" class="w-full" />
        </UFormField>
        <UFormField label="Código de concepto (opcional)" class="w-56">
          <UInput v-model="codigoConcepto" type="number" placeholder="Ej: 1015" class="w-full" />
        </UFormField>
        <UButton type="submit" label="Consultar" icon="i-lucide-search" :loading="loading" />
      </form>
    </ExamplesExampleToolbar>

    <ExamplesExampleError v-if="error" :message="error" @retry="fetchData()" />

    <ExamplesExampleDataTable
      v-else
      :title="tableTitle"
      :rows="rows"
      :loading="loading"
      :columns="columns"
      :page-size="25"
      empty-message="No hay datos para el periodo consultado."
      search-placeholder="Filtrar conceptos..."
    >
      <template #cell-descripcion="{ row }">
        <span
          :style="{ paddingLeft: `${row.depth * 1.25}rem` }"
          class="inline-block"
          :class="row.depth === 0 ? 'font-semibold' : ''"
        >
          {{ row.descripcion }}
        </span>
      </template>
      <template #cell-monto="{ row }">
        <span :class="row.monto < 0 ? 'text-error' : ''">
          {{ montoFormatter.format(row.monto) }}
        </span>
      </template>
    </ExamplesExampleDataTable>
  </div>
</template>
