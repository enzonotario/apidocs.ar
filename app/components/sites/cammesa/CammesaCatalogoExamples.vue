<script setup lang="ts">
const props = defineProps<{
  kind: 'regiones' | 'agentes' | 'estaciones' | 'tensiones' | 'feriados' | 'habiles' | 'es-feriado' | 'es-habil' | 'embalses'
}>()

const desde = ref('2026-01-01')
const hasta = ref('2026-12-31')
const fecha = ref('2026-12-25')
const idsCuencas = ref('1')
const rows = ref<Record<string, any>[]>([])
const scalar = ref<string | null>(null)
const loading = ref(false)
const error = ref<string | null>(null)

const titles: Record<string, string> = {
  regiones: 'Regiones de demanda',
  agentes: 'Agentes del MEM',
  estaciones: 'Estaciones transformadoras',
  tensiones: 'Tensiones nominales',
  feriados: 'Feriados',
  habiles: 'Días hábiles',
  'es-feriado': '¿Es feriado?',
  'es-habil': '¿Es día hábil?',
  embalses: 'Embalses y cuencas',
}

const columns = computed(() => {
  if (props.kind === 'regiones') {
    return [
      { key: 'id', label: 'ID', badge: true },
      { key: 'nombre', label: 'Región' },
      { key: 'idPadre', label: 'ID padre', align: 'right' as const },
    ]
  }
  if (props.kind === 'agentes') {
    return [
      { key: 'razonSocial', label: 'Razón social' },
      { key: 'cuit', label: 'CUIT', badge: true },
      { key: 'nemo', label: 'Nemo', badge: true },
      { key: 'tagNemo', label: 'Tipo', badge: true },
      { key: 'provincia', label: 'Provincia' },
      { key: 'localidad', label: 'Localidad' },
    ]
  }
  if (props.kind === 'estaciones') {
    return [
      { key: 'id', label: 'ID', badge: true },
      { key: 'nemo', label: 'Nemo', badge: true },
      { key: 'descripcion', label: 'Descripción' },
    ]
  }
  if (props.kind === 'tensiones') {
    return [
      { key: 'id', label: 'ID', badge: true },
      { key: 'valor', label: 'kV', align: 'right' as const },
    ]
  }
  if (props.kind === 'feriados') {
    return [{ key: 'fecha', label: 'Fecha' }]
  }
  return [
    { key: 'emb_id', label: 'Embalse', badge: true },
    { key: 'fecha', label: 'Fecha' },
    { key: 'cota', label: 'Cota', align: 'right' as const },
    { key: 'caudal_entrante', label: 'Caudal entrante', align: 'right' as const },
    { key: 'caudal_turbinado', label: 'Turbinado', align: 'right' as const },
  ]
})

async function fetchData() {
  loading.value = true
  error.value = null
  scalar.value = null
  try {
    let url = 'https://api.cammesa.com/demanda-svc'
    if (props.kind === 'regiones') url += '/demanda/RegionesDemanda'
    else if (props.kind === 'agentes') url += '/demanda/Agentes'
    else if (props.kind === 'estaciones') url += '/demanda/EstacionesTransformadoras'
    else if (props.kind === 'tensiones') url += '/demanda/TensionesNominales'
    else if (props.kind === 'feriados') url += `/demanda/DiasFeriados?desde=${desde.value}&hasta=${hasta.value}`
    else if (props.kind === 'habiles') url += `/demanda/CantDiasHabiles?desde=${desde.value}&hasta=${hasta.value}`
    else if (props.kind === 'es-feriado') url += `/demanda/EsDiaFeriado?fecha=${fecha.value}`
    else if (props.kind === 'es-habil') url += `/demanda/EsDiaHabil?fecha=${fecha.value}`
    else {
      const ids = idsCuencas.value.split(/[,\s]+/).map(s => s.trim()).filter(Boolean)
      if (!ids.length) throw new Error('Indicá al menos un id de cuenca')
      const params = new URLSearchParams()
      for (const id of ids) params.append('ids_cuencas', id)
      url += `/demanda/EmbalsesyCuencas?${params.toString()}`
    }

    const res = await fetch(url)
    const data = await res.json()
    if (!res.ok) throw new Error(data?.message || `HTTP ${res.status}`)

    if (props.kind === 'habiles') {
      scalar.value = `${data} días hábiles entre ${desde.value} y ${hasta.value}`
      rows.value = []
    }
    else if (props.kind === 'es-feriado' || props.kind === 'es-habil') {
      scalar.value = data === true ? 'Sí' : 'No'
      rows.value = []
    }
    else if (props.kind === 'feriados') {
      rows.value = (Array.isArray(data) ? data : []).map((f: string) => ({ fecha: f }))
    }
    else {
      rows.value = Array.isArray(data) ? data : []
    }
  }
  catch (e: any) {
    error.value = e?.message || 'Error al consultar CAMMESA'
    rows.value = []
  }
  finally {
    loading.value = false
  }
}

onMounted(fetchData)
</script>

<template>
  <div class="space-y-4">
    <ExamplesExampleToolbar
      v-if="['feriados', 'habiles', 'es-feriado', 'es-habil', 'embalses'].includes(kind)"
      :sticky="false"
    >
      <form class="flex flex-wrap items-end gap-2" @submit.prevent="fetchData">
        <UFormField v-if="kind === 'feriados' || kind === 'habiles'" label="Desde" class="w-44">
          <UInput v-model="desde" type="date" class="w-full" />
        </UFormField>
        <UFormField v-if="kind === 'feriados' || kind === 'habiles'" label="Hasta" class="w-44">
          <UInput v-model="hasta" type="date" class="w-full" />
        </UFormField>
        <UFormField v-if="kind === 'es-feriado' || kind === 'es-habil'" label="Fecha" class="w-44">
          <UInput v-model="fecha" type="date" class="w-full" />
        </UFormField>
        <UFormField v-if="kind === 'embalses'" label="IDs de cuenca" class="min-w-56 flex-1">
          <UInput v-model="idsCuencas" placeholder="1, 2" class="w-full" />
        </UFormField>
        <UButton type="submit" label="Consultar" icon="i-lucide-search" :loading="loading" />
      </form>
    </ExamplesExampleToolbar>

    <ExamplesExampleError v-if="error" :message="error" @retry="fetchData" />

    <UAlert
      v-else-if="scalar"
      color="neutral"
      variant="subtle"
      :title="titles[kind]"
      :description="scalar"
    />

    <ExamplesExampleDataTable
      v-else
      :title="titles[kind]"
      :rows="rows"
      :loading="loading"
      :columns="columns"
      search-placeholder="Filtrar..."
    />
  </div>
</template>
