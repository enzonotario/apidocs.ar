<script setup lang="ts">
import type { TableColumn } from '~/components/examples/ExampleDataTable.vue'
import type { GeorefMapMarker } from './GeorefMap.vue'

const props = defineProps<{
  resource: string
  title: string
  resultKey: string
  defaultPayload: Record<string, any>
  columns: TableColumn[]
}>()

const payloadText = ref(JSON.stringify(props.defaultPayload, null, 2))
const loading = ref(true)
const error = ref<string | null>(null)
const batches = ref<Record<string, any>[]>([])

async function runBulkQuery() {
  loading.value = true
  error.value = null
  try {
    const parsed = JSON.parse(payloadText.value)
    const res = await fetch(`https://apis.datos.gob.ar/georef/api/${props.resource}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(parsed),
    })
    const json = await res.json()
    if (!res.ok) {
      throw new Error(json.errores?.[0]?.mensaje || `HTTP ${res.status}`)
    }
    batches.value = json.resultados ?? []
  }
  catch (err: any) {
    error.value = err?.message || 'Error al ejecutar la consulta masiva en Georef.'
  }
  finally {
    loading.value = false
  }
}

function fmtCoord(v: unknown) {
  const num = Number(v)
  return Number.isFinite(num) && v !== null && v !== '' ? num.toFixed(5) : '—'
}

const flatRows = computed(() =>
  batches.value.flatMap((batch, idx) => {
    const val = batch[props.resultKey]
    const list = Array.isArray(val) ? val : (val ? [val] : [])
    return list.map((item: any) => ({
      _consulta: `#${idx + 1}`,
      ...item,
      provincia_nombre: item.provincia?.nombre ?? item.ubicacion?.provincia?.nombre,
      departamento_nombre: item.departamento?.nombre ?? item.ubicacion?.departamento?.nombre,
      municipio_nombre: item.municipio?.nombre ?? item.ubicacion?.municipio?.nombre,
      lat: fmtCoord(item.centroide?.lat ?? item.ubicacion?.lat ?? item.lat),
      lon: fmtCoord(item.centroide?.lon ?? item.ubicacion?.lon ?? item.lon),
    }))
  }),
)

const tableColumns = computed<TableColumn[]>(() => [
  { key: '_consulta', label: 'Consulta', badge: true },
  ...props.columns,
])

const markers = computed<GeorefMapMarker[]>(() =>
  flatRows.value
    .map((r) => {
      const lat = Number(r.lat)
      const lon = Number(r.lon)
      if (!Number.isFinite(lat) || !Number.isFinite(lon)) return null
      return {
        lat,
        lon,
        title: r.nomenclatura || r.nombre_completo || r.nombre || r.provincia_nombre || r._consulta,
        badge: `${r._consulta}${r.provincia_nombre ? ` · ${r.provincia_nombre}` : ''}`,
        subtitle: r.departamento_nombre || r.municipio_nombre || undefined,
      }
    })
    .filter((m): m is GeorefMapMarker => m !== null),
)

const stats = computed(() => [
  { label: 'Consultas en el lote', value: batches.value.length, icon: 'i-lucide-layers' },
  { label: 'Resultados totales', value: flatRows.value.length, icon: 'i-lucide-map-pin' },
])

onMounted(runBulkQuery)
</script>

<template>
  <div class="space-y-4">
    <UCard variant="outline" :ui="{ body: 'p-4 sm:p-5 space-y-3' }">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 class="!my-0 text-base font-semibold">
            Consulta masiva (POST /{{ resource }})
          </h3>
          <p class="mt-0.5 text-xs text-[var(--vp-c-text-2,#67676c)]">
            Editá el cuerpo JSON y ejecutá múltiples búsquedas en una sola solicitud.
          </p>
        </div>
        <UButton icon="i-lucide-play" size="sm" :loading="loading" @click="runBulkQuery">
          Ejecutar lote
        </UButton>
      </div>

      <UTextarea
        v-model="payloadText"
        :rows="5"
        class="w-full font-mono text-xs"
      />
    </UCard>

    <ExamplesExampleLoading v-if="loading" />
    <ExamplesExampleError v-else-if="error" :message="error" @retry="runBulkQuery" />

    <template v-else>
      <ExamplesExampleStatsGrid :items="stats" :columns="2" />
      <SitesGeorefGeorefMap
        v-if="markers.length > 0"
        :markers="markers"
        :caption="`Resultados georreferenciados del lote (POST /${resource})`"
        height="340px"
      />
      <ExamplesExampleDataTable
        :title="title"
        :rows="flatRows"
        :columns="tableColumns"
        search-placeholder="Filtrar resultados del lote..."
      />
    </template>
  </div>
</template>
