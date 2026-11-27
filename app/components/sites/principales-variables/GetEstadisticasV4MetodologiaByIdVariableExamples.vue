<script setup>
import { onMounted, ref } from 'vue'

const metodologiaData = ref(null)
const loading = ref(false)
const error = ref(null)
const idVariable = ref(1)

async function fetchMetodologiaData(id) {
  if (!id) return
  loading.value = true
  error.value = null
  try {
    const response = await fetch(`https://api.bcra.gob.ar/estadisticas/v4.0/Metodologia/${id}`)
    const data = await response.json()
    if (data.status === 200 && data.results?.length > 0) {
      metodologiaData.value = data.results[0]
    }
    else {
      error.value = 'Respuesta inválida de la API'
      metodologiaData.value = null
    }
  }
  catch (err) {
    error.value = err.message
    metodologiaData.value = null
  }
  finally {
    loading.value = false
  }
}

function handleIdChange() {
  if (idVariable.value) fetchMetodologiaData(idVariable.value)
}

onMounted(() => fetchMetodologiaData(idVariable.value))
</script>

<template>
  <div class="relative">
    <ExamplesExampleToolbar>
      <div class="flex flex-col gap-3 sm:flex-row sm:items-end">
        <UFormField label="ID Variable" class="flex-1">
          <UInput
            v-model.number="idVariable"
            type="number"
            min="1"
            class="w-full"
            @keyup.enter="handleIdChange"
          />
        </UFormField>
        <UButton
          label="Buscar"
          icon="i-lucide-search"
          :loading="loading"
          @click="handleIdChange"
        />
      </div>
    </ExamplesExampleToolbar>

    <ExamplesExampleLoading v-if="loading" />
    <ExamplesExampleError v-else-if="error" :message="error" @retry="handleIdChange" />

    <UCard v-else-if="metodologiaData" variant="subtle">
      <div class="mb-2">
        <UBadge color="primary" variant="subtle">
          ID: {{ metodologiaData.id }}
        </UBadge>
      </div>
      <p class="!m-0 text-sm">
        {{ metodologiaData.detalle }}
      </p>
    </UCard>

    <ExamplesExampleEmpty v-else message="No hay datos disponibles" />
  </div>
</template>
