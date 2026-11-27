<script setup>
import { computed, onMounted, ref } from 'vue'

const metodologiaData = ref([])
const loading = ref(false)
const error = ref(null)
const filterText = ref('')

async function fetchMetodologiaData() {
  loading.value = true
  error.value = null
  try {
    const response = await fetch('https://api.bcra.gob.ar/estadisticas/v4.0/Metodologia?Limit=250&Offset=0')
    const data = await response.json()
    if (data.status === 200 && data.results) {
      metodologiaData.value = data.results
    }
    else {
      error.value = 'Respuesta inválida de la API'
    }
  }
  catch (err) {
    error.value = err.message
  }
  finally {
    loading.value = false
  }
}

const filteredMetodologiaData = computed(() => {
  if (!filterText.value) return metodologiaData.value
  const searchTerm = filterText.value.toLowerCase()
  return metodologiaData.value.filter(item => item.detalle.toLowerCase().includes(searchTerm))
})

onMounted(fetchMetodologiaData)
</script>

<template>
  <div class="relative">
    <ExamplesExampleLoading v-if="loading" />
    <ExamplesExampleError v-else-if="error" :message="error" @retry="fetchMetodologiaData" />

    <div v-else>
      <ExamplesExampleToolbar>
        <UInput
          v-model="filterText"
          icon="i-lucide-search"
          placeholder="Filtrar por detalle..."
          class="w-full"
        />
      </ExamplesExampleToolbar>

      <h3>Metodología</h3>

      <div class="space-y-3">
        <UCard v-for="item in filteredMetodologiaData" :key="item.id" variant="subtle">
          <div class="mb-2">
            <UBadge color="neutral" variant="outline">
              ID: {{ item.id }}
            </UBadge>
          </div>
          <p class="!m-0 text-sm">
            {{ item.detalle }}
          </p>
        </UCard>
      </div>

      <ExamplesExampleEmpty
        v-if="filteredMetodologiaData.length === 0 && filterText"
        :message="`No se encontraron resultados para &quot;${filterText}&quot;`"
      />
    </div>
  </div>
</template>
