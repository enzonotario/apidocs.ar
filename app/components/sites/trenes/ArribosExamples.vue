<script setup lang="ts">
const PRESETS = [
  { label: 'Retiro (Mitre)', id: '1' },
  { label: 'Belgrano C', id: '6' },
  { label: 'Once', id: '50' },
  { label: 'Constitución', id: '100' },
]

const stationId = ref('1')
const loading = ref(true)
const error = ref<string | null>(null)
const arrivals = ref<Record<string, any>[]>([])

async function fetchArrivals() {
  if (!stationId.value.trim()) return
  loading.value = true
  error.value = null
  try {
    const res = await fetch(`https://ariedro.dev/api-trenes/arribos/estacion/${encodeURIComponent(stationId.value.trim())}?cantidad=10`)
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    const json = await res.json()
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

const columns = computed(() => {
  const sample = arrivals.value[0]
  if (!sample) {
    return [
      { key: 'ramal', label: 'Ramal' },
      { key: 'sentido', label: 'Sentido' },
      { key: 'minutos', label: 'Minutos', badge: true },
    ]
  }
  return Object.keys(sample)
    .slice(0, 6)
    .map(key => ({
      key,
      label: key,
      format: (v: any) => (typeof v === 'object' && v !== null ? JSON.stringify(v) : String(v ?? '—')),
    }))
})

onMounted(fetchArrivals)
</script>

<template>
  <div class="space-y-4">
    <UCard variant="outline" :ui="{ body: 'p-4 sm:p-5 space-y-3' }">
      <form class="flex flex-col gap-3 sm:flex-row sm:items-end" @submit.prevent="fetchArrivals">
        <UFormField label="ID de Estación" class="flex-1">
          <UInput v-model="stationId" placeholder="Ej: 1" icon="i-lucide-train-front" class="w-full" />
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
    <ExamplesExampleDataTable
      v-else
      :title="`Próximos arribos — Estación #${stationId}`"
      :rows="arrivals"
      :columns="columns"
      empty-message="No hay arribos informados en este momento para esta estación."
    />
  </div>
</template>
