<script setup lang="ts">
import type { TableColumn } from '~/components/examples/ExampleDataTable.vue'

const props = defineProps<{
  resource: 'gerencias' | 'ramales' | 'estaciones'
}>()

const loading = ref(true)
const error = ref<string | null>(null)
const items = ref<Record<string, any>[]>([])

const idEmpresa = ref('1')
const idGerencia = ref('11')
const nombreEstacion = ref('')
const idRamal = ref('9')

const GERENCIA_PRESETS = [
  { label: 'Línea Roca (11)', value: '11' },
  { label: 'Línea Sarmiento (1)', value: '1' },
  { label: 'Línea Mitre (5)', value: '5' },
  { label: 'Línea San Martín (31)', value: '31' },
  { label: 'Belgrano Sur (21)', value: '21' },
  { label: 'Tren de la Costa (41)', value: '41' },
  { label: 'Regionales (501)', value: '501' },
]

const ESTACION_PRESETS = ['Retiro', 'Constitución', 'Once', 'Belgrano', 'Tigre']

function buildUrl() {
  if (props.resource === 'gerencias') {
    return `https://ariedro.dev/api-trenes/infraestructura/gerencias?idEmpresa=${encodeURIComponent(idEmpresa.value.trim() || '1')}`
  }
  if (props.resource === 'ramales') {
    return `https://ariedro.dev/api-trenes/infraestructura/ramales?idGerencia=${encodeURIComponent(idGerencia.value)}`
  }
  const params = new URLSearchParams()
  if (nombreEstacion.value.trim()) params.set('nombre', nombreEstacion.value.trim())
  if (idRamal.value.trim()) params.set('idRamal', idRamal.value.trim())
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

function selectStationPreset(name: string) {
  nombreEstacion.value = name
  idRamal.value = ''
  fetchData()
}

function resetToDefaultRamal() {
  nombreEstacion.value = ''
  idRamal.value = '9'
  fetchData()
}

function formatCoord(val: unknown) {
  const num = Number(val)
  return Number.isFinite(num) && val !== '' && val !== null ? num.toFixed(5) : '—'
}

function formatVisibility(vis: any) {
  if (!vis || typeof vis !== 'object') return '—'
  const parts: string[] = []
  if (Number(vis.totem) === 1) parts.push('Tótem')
  if (Number(vis.app_mobile) === 1) parts.push('App')
  return parts.length ? parts.join(' · ') : 'Oculta'
}

const activeAlerts = computed(() => {
  if (props.resource === 'estaciones') return []
  const byMessage = new Map<string, { contenido: string, vigenciaDesde?: string, vigenciaHasta?: string, sources: string[] }>()
  for (const item of items.value) {
    const alerts = Array.isArray(item.alerta) ? item.alerta : []
    for (const a of alerts) {
      const text = String(a?.contenido ?? '').trim()
      if (!text) continue
      const existing = byMessage.get(text)
      const sourceName = String(item.nombre ?? `#${item.id}`)
      if (existing) {
        if (!existing.sources.includes(sourceName)) existing.sources.push(sourceName)
      }
      else {
        byMessage.set(text, {
          contenido: text,
          vigenciaDesde: a.vigencia_desde || undefined,
          vigenciaHasta: a.vigencia_hasta || undefined,
          sources: [sourceName],
        })
      }
    }
  }
  return Array.from(byMessage.values())
})

const columns = computed<TableColumn[]>(() => {
  if (props.resource === 'gerencias') {
    return [
      { key: 'id', label: 'ID', badge: true },
      { key: 'nombre', label: 'Gerencia / Línea' },
      {
        key: 'estado',
        label: 'Estado del servicio',
        badge: true,
        badgeColor: (v: any) => (v?.mensaje?.toLowerCase().includes('normal') ? 'success' : 'warning'),
        format: (v: any) => v?.mensaje ?? '—',
      },
      {
        key: 'alerta',
        label: 'Alertas',
        align: 'right',
        badge: true,
        badgeColor: (v: any) => (Array.isArray(v) && v.length > 0 ? 'warning' : 'neutral'),
        format: (v: any) => `${Array.isArray(v) ? v.length : 0}`,
      },
    ]
  }
  if (props.resource === 'ramales') {
    return [
      { key: 'id', label: 'ID', badge: true },
      { key: 'siglas', label: 'Siglas', badge: true },
      { key: 'nombre', label: 'Ramal' },
      {
        key: 'cabecera_inicial',
        label: 'Cabeceras',
        format: (_v: any, row: Record<string, any>) => {
          const from = row.cabecera_inicial?.nombre
          const to = row.cabecera_final?.nombre
          return from && to ? `${from} → ${to}` : '—'
        },
      },
      {
        key: 'estaciones',
        label: 'Estaciones',
        align: 'right',
        format: (v: any) => (v != null ? String(v) : '—'),
      },
      {
        key: 'es_electrico',
        label: 'Tracción',
        badge: true,
        badgeColor: (v: any) => (Number(v) === 1 ? 'info' : 'neutral'),
        format: (v: any) => (Number(v) === 1 ? 'Eléctrico' : 'Diésel'),
      },
      {
        key: 'operativo',
        label: 'Estado',
        badge: true,
        badgeColor: (v: any) => (Number(v) === 1 ? 'success' : 'error'),
        format: (v: any) => (Number(v) === 1 ? 'Operativo' : 'Inactivo'),
      },
      {
        key: 'alerta',
        label: 'Alertas',
        align: 'right',
        badge: true,
        badgeColor: (v: any) => (Array.isArray(v) && v.length > 0 ? 'warning' : 'neutral'),
        format: (v: any) => `${Array.isArray(v) ? v.length : 0}`,
      },
    ]
  }
  return [
    { key: 'id_estacion', label: 'ID', badge: true },
    { key: 'nombre', label: 'Estación' },
    {
      key: 'andenes_habilitados',
      label: 'Andenes',
      align: 'right',
      format: (v: any) => (v !== null && v !== undefined && v !== '' ? String(v) : '—'),
    },
    {
      key: 'operativa_en_ramales',
      label: 'Ramales operativos',
      format: (v: any, row: Record<string, any>) => {
        const list = Array.isArray(v) && v.length ? v : (Array.isArray(row.incluida_en_ramales) ? row.incluida_en_ramales : [])
        return list.length ? list.join(', ') : '—'
      },
    },
    {
      key: 'id_tramo',
      label: 'Tramo / Orden',
      align: 'right',
      format: (v: any, row: Record<string, any>) => {
        if (v == null && row.orden == null) return '—'
        return `${v ?? '—'} / #${row.orden ?? '—'}`
      },
    },
    {
      key: 'latitud',
      label: 'Coordenadas',
      align: 'right',
      format: (v: any, row: Record<string, any>) => {
        const lat = formatCoord(v)
        const lng = formatCoord(row.longitud)
        return lat !== '—' && lng !== '—' ? `${lat}, ${lng}` : '—'
      },
    },
    {
      key: 'visibilidad',
      label: 'Visibilidad',
      badge: true,
      format: (v: any) => formatVisibility(v),
    },
  ]
})

const title = computed(() => {
  if (props.resource === 'gerencias') return 'Gerencias / Líneas ferroviarias'
  if (props.resource === 'ramales') return 'Ramales de la gerencia'
  return 'Estaciones ferroviarias'
})

const stats = computed(() => {
  if (props.resource === 'gerencias') {
    const totalAlerts = items.value.reduce((acc, item) => acc + (Array.isArray(item.alerta) ? item.alerta.length : 0), 0)
    return [
      { label: 'Gerencias / Líneas', value: items.value.length.toLocaleString('es-AR'), icon: 'i-lucide-train-front' },
      { label: 'Alertas reportadas', value: totalAlerts.toLocaleString('es-AR'), icon: 'i-lucide-alert-triangle' },
      { label: 'Empresa', value: `ID #${idEmpresa.value || '1'}`, badge: 'GET', badgeColor: 'info' as const },
    ]
  }
  if (props.resource === 'ramales') {
    const operativos = items.value.filter(i => Number(i.operativo) === 1).length
    const electricos = items.value.filter(i => Number(i.es_electrico) === 1).length
    const totalAlerts = items.value.reduce((acc, item) => acc + (Array.isArray(item.alerta) ? item.alerta.length : 0), 0)
    return [
      { label: 'Ramales', value: items.value.length.toLocaleString('es-AR'), icon: 'i-lucide-git-branch' },
      { label: 'Operativos', value: `${operativos} / ${items.value.length}`, icon: 'i-lucide-check-circle-2' },
      { label: 'Eléctricos', value: electricos.toLocaleString('es-AR'), icon: 'i-lucide-zap' },
      { label: 'Alertas activas', value: totalAlerts.toLocaleString('es-AR'), icon: 'i-lucide-alert-triangle' },
    ]
  }
  const totalAndenes = items.value.reduce((acc, item) => acc + (Number(item.andenes_habilitados) || 0), 0)
  const withCoords = items.value.filter(item => item.latitud && item.longitud).length
  return [
    { label: 'Estaciones devueltas', value: items.value.length.toLocaleString('es-AR'), icon: 'i-lucide-train-front' },
    { label: 'Andenes habilitados', value: totalAndenes.toLocaleString('es-AR'), icon: 'i-lucide-layers' },
    { label: 'Con coordenadas GPS', value: withCoords.toLocaleString('es-AR'), icon: 'i-lucide-map-pin' },
  ]
})

onMounted(fetchData)
</script>

<template>
  <div class="space-y-4">
    <UCard variant="outline" :ui="{ body: 'p-4 sm:p-5 space-y-3' }">
      <form class="flex flex-col gap-3 sm:flex-row sm:items-end" @submit.prevent="fetchData">
        <UFormField v-if="resource === 'gerencias'" label="ID Empresa" class="flex-1">
          <UInput v-model="idEmpresa" placeholder="1" class="w-full" />
        </UFormField>

        <UFormField v-else-if="resource === 'ramales'" label="Gerencia / Línea" class="flex-1">
          <USelect v-model="idGerencia" :items="GERENCIA_PRESETS" class="w-full" @update:model-value="fetchData" />
        </UFormField>

        <template v-else>
          <UFormField label="Nombre de estación (opcional)" class="flex-1">
            <UInput v-model="nombreEstacion" placeholder="Ej: Retiro, Once, Tigre..." icon="i-lucide-search" class="w-full" />
          </UFormField>
          <UFormField label="ID de Ramal (opcional)" class="sm:w-44">
            <UInput v-model="idRamal" placeholder="Ej: 9, 5, 17" icon="i-lucide-git-branch" class="w-full" />
          </UFormField>
        </template>

        <UButton type="submit" icon="i-lucide-refresh-cw" :loading="loading">
          Consultar
        </UButton>
      </form>

      <div v-if="resource === 'estaciones'" class="flex flex-wrap items-center gap-2 text-xs">
        <span class="text-[var(--vp-c-text-2,#67676c)]">Búsquedas rápidas:</span>
        <UButton
          v-for="name in ESTACION_PRESETS"
          :key="name"
          size="xs"
          :color="nombreEstacion.toLowerCase() === name.toLowerCase() ? 'primary' : 'neutral'"
          :variant="nombreEstacion.toLowerCase() === name.toLowerCase() ? 'soft' : 'outline'"
          @click="selectStationPreset(name)"
        >
          {{ name }}
        </UButton>
        <UButton
          v-if="nombreEstacion || idRamal !== '9'"
          size="xs"
          color="neutral"
          variant="ghost"
          icon="i-lucide-rotate-ccw"
          @click="resetToDefaultRamal"
        >
          Ramal #9 (Mitre)
        </UButton>
      </div>
    </UCard>

    <ExamplesExampleLoading v-if="loading" />
    <ExamplesExampleError v-else-if="error" :message="error" @retry="fetchData" />
    <template v-else>
      <ExamplesExampleStatsGrid :items="stats" :columns="stats.length === 4 ? 4 : 3" />

      <UCard v-if="activeAlerts.length" variant="outline" :ui="{ body: 'p-4 space-y-2.5' }">
        <div class="flex items-center gap-2 text-sm font-semibold">
          <UIcon name="i-lucide-alert-triangle" class="size-4 text-amber-500" />
          <span>Alertas vigentes ({{ activeAlerts.length }})</span>
        </div>
        <div class="space-y-2">
          <div
            v-for="(alert, idx) in activeAlerts"
            :key="idx"
            class="rounded-md border border-[var(--vp-c-divider,#e2e2e3)] bg-[var(--vp-c-bg-soft,#f6f6f7)] p-3 text-xs space-y-1.5"
          >
            <div class="flex flex-wrap items-center gap-1.5">
              <UBadge
                v-for="src in alert.sources"
                :key="src"
                size="xs"
                color="neutral"
                variant="subtle"
              >
                {{ src }}
              </UBadge>
              <span v-if="alert.vigenciaHasta" class="text-[var(--vp-c-text-2,#67676c)]">
                Hasta {{ alert.vigenciaHasta }}
              </span>
            </div>
            <p class="leading-relaxed text-[var(--vp-c-text-1,#3c3c43)]">
              {{ alert.contenido }}
            </p>
          </div>
        </div>
      </UCard>

      <ExamplesExampleDataTable
        :title="title"
        :rows="items"
        :columns="columns"
        search-placeholder="Filtrar en la tabla..."
      />
    </template>
  </div>
</template>
