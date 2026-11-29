<script setup lang="ts">
const PRESETS = ['colectivos', 'calidad aire', 'arbolado', 'salud', 'movilidad', 'presupuesto']

const query = ref('colectivos')
const rows = ref<Record<string, any>[]>([])
const total = ref<number | null>(null)
const loading = ref(false)
const error = ref<string | null>(null)

async function fetchDatasets() {
  loading.value = true
  error.value = null
  try {
    const params = new URLSearchParams({
      q: query.value.trim(),
      rows: '20',
      sort: 'score desc, metadata_modified desc',
    })
    const res = await fetch(`https://data.buenosaires.gob.ar/api/3/action/package_search?${params.toString()}`)
    const data = await res.json()
    if (!res.ok || !data.success) throw new Error(data?.error?.message || `HTTP ${res.status}`)
    total.value = data.result?.count ?? 0
    rows.value = (data.result?.results || []).map((ds: any) => ({
      title: ds.title,
      name: ds.name,
      organization: ds.organization?.title || '—',
      resources: Array.isArray(ds.resources) ? ds.resources.length : 0,
      formats: Array.from(new Set((ds.resources || []).map((r: any) => r.format).filter(Boolean))).slice(0, 4).join(', ') || '—',
      modified: ds.metadata_modified ? ds.metadata_modified.slice(0, 10) : '—',
    }))
  }
  catch (e: any) {
    error.value = e?.message || 'Error al consultar data.buenosaires.gob.ar'
    rows.value = []
  }
  finally {
    loading.value = false
  }
}

function selectPreset(q: string) {
  query.value = q
  fetchDatasets()
}

onMounted(fetchDatasets)
</script>

<template>
  <div class="space-y-4">
    <ExamplesExampleToolbar :sticky="false">
      <div class="space-y-3">
        <div class="flex flex-wrap items-center gap-1.5">
          <span class="text-xs font-medium text-muted">Búsquedas sugeridas:</span>
          <UButton
            v-for="p in PRESETS"
            :key="p"
            size="xs"
            color="neutral"
            variant="subtle"
            @click="selectPreset(p)"
          >
            {{ p }}
          </UButton>
        </div>

        <form class="flex flex-wrap items-end gap-2" @submit.prevent="fetchDatasets">
          <UFormField label="Buscar en data.buenosaires.gob.ar" class="min-w-64 flex-1">
            <UInput v-model="query" placeholder="Ej: colectivos, arbolado, salud..." class="w-full" />
          </UFormField>
          <UButton type="submit" label="Buscar" icon="i-lucide-search" :loading="loading" />
        </form>
      </div>
    </ExamplesExampleToolbar>

    <ExamplesExampleError v-if="error" :message="error" @retry="fetchDatasets" />

    <ExamplesExampleDataTable
      v-else
      :title="total != null ? `Datasets encontrados (${total.toLocaleString('es-AR')} totales)` : 'Datasets'"
      :rows="rows"
      :loading="loading"
      :columns="[
        { key: 'title', label: 'Título' },
        { key: 'organization', label: 'Organismo', badge: true },
        { key: 'resources', label: 'Recursos', align: 'right' },
        { key: 'formats', label: 'Formatos', badge: true },
        { key: 'modified', label: 'Actualizado', align: 'right' },
      ]"
      search-placeholder="Filtrar resultados..."
    />
  </div>
</template>
