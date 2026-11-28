<script setup lang="ts">
interface Entidad {
  codigoEntidad: number
  denominacion: string
}

const entidades = ref<Entidad[]>([])
const selectedEntidad = ref('11')
const numeroCheque = ref('12345678')
const loading = ref(false)
const error = ref<string | null>(null)
const result = ref<any>(null)

const entidadItems = computed(() =>
  entidades.value.map(e => ({
    label: `${e.codigoEntidad} — ${e.denominacion}`,
    value: String(e.codigoEntidad),
  })),
)

async function loadEntidades() {
  try {
    const res = await fetch('https://api.bcra.gob.ar/cheques/v1.0/entidades')
    if (res.ok) {
      const json = await res.json()
      entidades.value = json.results ?? []
    }
  }
  catch {}
}

async function lookupCheque() {
  if (!selectedEntidad.value || !numeroCheque.value.trim()) return
  loading.value = true
  error.value = null
  result.value = null
  try {
    const res = await fetch(`https://api.bcra.gob.ar/cheques/v1.0/denunciados/${encodeURIComponent(selectedEntidad.value)}/${encodeURIComponent(numeroCheque.value.trim())}`)
    const json = await res.json()
    if (!res.ok) {
      throw new Error(json.errorMessages?.join(', ') || `HTTP ${res.status}`)
    }
    result.value = json.results
  }
  catch (err: any) {
    error.value = err?.message || 'Error al consultar el cheque.'
  }
  finally {
    loading.value = false
  }
}

const kvItems = computed(() => {
  if (!result.value) return []
  return [
    { label: 'Número de cheque', value: result.value.numeroCheque, mono: true },
    {
      label: 'Estado',
      value: result.value.denunciado ? 'Denunciado' : 'No denunciado',
      badge: true,
      badgeColor: result.value.denunciado ? ('error' as const) : ('success' as const),
    },
    { label: 'Entidad', value: result.value.denominacionEntidad },
    { label: 'Fecha procesamiento', value: result.value.fechaProcesamiento },
  ]
})

const detalleColumns = [
  { key: 'sucursal', label: 'Sucursal', badge: true },
  { key: 'numeroCuenta', label: 'N° Cuenta' },
  { key: 'causal', label: 'Causal' },
]

onMounted(async () => {
  await loadEntidades()
  await lookupCheque()
})
</script>

<template>
  <div class="space-y-4">
    <UCard variant="outline" :ui="{ body: 'p-4 sm:p-5' }">
      <form class="grid grid-cols-1 gap-3 sm:grid-cols-3 sm:items-end" @submit.prevent="lookupCheque">
        <UFormField label="Entidad financiera">
          <USelect
            v-if="entidadItems.length"
            v-model="selectedEntidad"
            :items="entidadItems"
            class="w-full"
          />
          <UInput v-else v-model="selectedEntidad" placeholder="11" class="w-full" />
        </UFormField>

        <UFormField label="Número de cheque">
          <UInput v-model="numeroCheque" placeholder="Ej: 12345678" class="w-full" />
        </UFormField>

        <div>
          <UButton type="submit" icon="i-lucide-search" :loading="loading" class="w-full sm:w-auto">
            Consultar cheque
          </UButton>
        </div>
      </form>
    </UCard>

    <ExamplesExampleLoading v-if="loading" />
    <ExamplesExampleError v-else-if="error" :message="error" @retry="lookupCheque" />

    <template v-else-if="result">
      <ExamplesExampleKeyValueCard
        title="Resultado de la consulta"
        :items="kvItems"
      />
      <ExamplesExampleDataTable
        v-if="Array.isArray(result.detalles) && result.detalles.length > 0"
        title="Detalles de denuncia"
        :rows="result.detalles"
        :columns="detalleColumns"
        :searchable="false"
      />
    </template>
  </div>
</template>
