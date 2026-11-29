<script setup lang="ts">
import type { DataTableColumn } from '~/components/examples/ExampleDataTable.vue'

const props = defineProps<{
  endpoint: string
  resultKey: string
  title: string
  defaultQuery: string
  columns: DataTableColumn[]
}>()

const query = ref(props.defaultQuery)
const rows = ref<Record<string, any>[]>([])
const total = ref<number | null>(null)
const loading = ref(false)
const error = ref<string | null>(null)

function flattenItem(item: Record<string, any>) {
  return {
    ...item,
    provincia_nombre: item.provincia?.nombre ?? '—',
    departamento_nombre: item.departamento?.nombre ?? '—',
    calle_nombre: item.calle?.nombre ?? '—',
    altura_rango: item.altura
      ? `${item.altura.inicio?.izquierda ?? item.altura.inicio?.derecha ?? '—'}–${item.altura.fin?.derecha ?? item.altura.fin?.izquierda ?? '—'}`
      : '—',
    distancia_m: typeof item.distancia === 'number' ? `${Math.round(item.distancia)} m` : '—',
  }
}

async function fetchData() {
  loading.value = true
  error.value = null
  try {
    const qs = query.value.trim().replace(/^\?/, '')
    const url = `https://apis.datos.gob.ar/georef/api/v2.0/${props.endpoint}${qs ? `?${qs}` : ''}`
    const res = await fetch(url)
    const data = await res.json()
    if (!res.ok) {
      throw new Error(data?.errores?.[0]?.mensaje || data?.message || `HTTP ${res.status}`)
    }
    const list = Array.isArray(data?.[props.resultKey]) ? data[props.resultKey] : []
    rows.value = list.map(flattenItem)
    total.value = typeof data?.total === 'number' ? data.total : list.length
  }
  catch (e: any) {
    error.value = e?.message || 'Error al consultar Georef v2.0'
    rows.value = []
    total.value = null
  }
  finally {
    loading.value = false
  }
}

onMounted(fetchData)
</script>

<template>
  <div class="space-y-4">
    <form class="flex flex-wrap items-center gap-2" @submit.prevent="fetchData">
      <UInput
        v-model="query"
        size="sm"
        class="min-w-64 flex-1 font-mono"
        placeholder="max=20&campos=completo"
      />
      <UButton
        type="submit"
        size="sm"
        icon="i-lucide-play"
        :loading="loading"
      >
        Consultar v2.0
      </UButton>
    </form>

    <UAlert
      v-if="error"
      color="error"
      variant="soft"
      icon="i-lucide-triangle-alert"
      :title="error"
    />

    <ExamplesExampleDataTable
      v-else
      :title="total != null ? `${title} (${total.toLocaleString('es-AR')} totales)` : title"
      :columns="columns"
      :rows="rows"
      :loading="loading"
    />
  </div>
</template>
