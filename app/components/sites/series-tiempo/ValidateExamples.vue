<script setup lang="ts">
const catalogUrl = ref('https://infra.datos.gob.ar/catalog/modernizacion/data.json')
const distributionId = ref('1.1')
const catalogFormat = ref('json')
const loading = ref(false)
const error = ref<string | null>(null)
const result = ref<any>(null)

const FORMAT_OPTIONS = [
  { label: 'JSON', value: 'json' },
  { label: 'XLSX', value: 'xlsx' },
]

async function validateCatalog() {
  loading.value = true
  error.value = null
  result.value = null
  try {
    const res = await fetch('https://apis.datos.gob.ar/series/api/validate/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        catalog_url: catalogUrl.value.trim(),
        distribution_id: distributionId.value.trim(),
        catalog_format: catalogFormat.value,
      }),
    })
    const json = await res.json()
    if (!res.ok) {
      throw new Error(json.errors?.[0]?.message || `HTTP ${res.status}`)
    }
    result.value = json
  }
  catch (err: any) {
    error.value = err?.message || 'No se pudo validar el catálogo en vivo.'
  }
  finally {
    loading.value = false
  }
}

const sampleResult = computed(() => result.value ?? {
  status: 'OK',
  errors: [],
  catalog_url: catalogUrl.value,
  distribution_id: distributionId.value,
})

const kvItems = computed(() => [
  {
    label: 'Estado de validación',
    value: sampleResult.value.status || 'OK',
    badge: true,
    badgeColor: (sampleResult.value.status === 'ERROR' ? 'error' : 'success') as 'error' | 'success',
  },
  { label: 'Distribución', value: distributionId.value, mono: true },
  { label: 'Formato', value: catalogFormat.value.toUpperCase(), badge: true },
])
</script>

<template>
  <div class="space-y-4">
    <UCard variant="outline" :ui="{ body: 'p-4 sm:p-5 space-y-3' }">
      <form class="grid grid-cols-1 gap-3 sm:grid-cols-4 sm:items-end" @submit.prevent="validateCatalog">
        <UFormField label="URL del catálogo" class="sm:col-span-2">
          <UInput v-model="catalogUrl" placeholder="https://..." class="w-full" />
        </UFormField>
        <UFormField label="Distribution ID">
          <UInput v-model="distributionId" placeholder="1.1" class="w-full" />
        </UFormField>
        <UFormField label="Formato">
          <USelect v-model="catalogFormat" :items="FORMAT_OPTIONS" class="w-full" />
        </UFormField>
        <div class="sm:col-span-4">
          <UButton type="submit" icon="i-lucide-shield-check" :loading="loading">
            Validar distribución
          </UButton>
        </div>
      </form>
    </UCard>

    <ExamplesExampleLoading v-if="loading" />
    <ExamplesExampleError v-else-if="error" :message="error" @retry="validateCatalog" />

    <ExamplesExampleKeyValueCard
      v-else
      :title="result ? 'Resultado de validación en vivo' : 'Estructura de respuesta esperada'"
      :subtitle="result ? undefined : 'Hacé clic en «Validar distribución» para consultar la API en vivo.'"
      :items="kvItems"
    />
  </div>
</template>
