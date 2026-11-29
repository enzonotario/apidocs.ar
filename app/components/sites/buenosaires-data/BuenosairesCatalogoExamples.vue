<script setup lang="ts">
const props = defineProps<{
  action: 'organization_list' | 'group_list'
  title: string
}>()

const rows = ref<Record<string, any>[]>([])
const loading = ref(true)
const error = ref<string | null>(null)

async function fetchList() {
  loading.value = true
  error.value = null
  try {
    const res = await fetch(`https://data.buenosaires.gob.ar/api/3/action/${props.action}?all_fields=true`)
    const data = await res.json()
    if (!res.ok || !data.success) throw new Error(data?.error?.message || `HTTP ${res.status}`)
    rows.value = (data.result || []).map((item: any) => ({
      display_name: item.display_name || item.title || item.name,
      name: item.name,
      package_count: item.package_count ?? 0,
      description: item.description || '—',
    }))
  }
  catch (e: any) {
    error.value = e?.message || 'Error al consultar data.buenosaires.gob.ar'
  }
  finally {
    loading.value = false
  }
}

onMounted(fetchList)
</script>

<template>
  <div class="space-y-4">
    <ExamplesExampleError v-if="error" :message="error" @retry="fetchList" />
    <ExamplesExampleDataTable
      v-else
      :title="title"
      :rows="rows"
      :loading="loading"
      :columns="[
        { key: 'display_name', label: 'Nombre' },
        { key: 'name', label: 'Slug', badge: true },
        { key: 'package_count', label: 'Datasets', align: 'right' },
        { key: 'description', label: 'Descripción' },
      ]"
      search-placeholder="Filtrar..."
    />
  </div>
</template>
