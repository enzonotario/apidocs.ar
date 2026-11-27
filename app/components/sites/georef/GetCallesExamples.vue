<script setup>
import { computed, onMounted, ref, watch } from 'vue'

const provincias = ref([])
const selectedProvincia = ref('Salta')
const departamentos = ref([])
const selectedDepartamento = ref('General José de San Martín')
const localidadesCensales = ref([])
const selectedLocalidadCensal = ref('Tartagal')
const calles = ref([])

const perPage = 10
const currentPage = ref(1)
const totalPages = ref(1)
const totalCalles = ref(0)

const provinciaItems = computed(() => provincias.value.map(p => p.nombre))
const departamentoItems = computed(() => departamentos.value.map(d => d.nombre))
const localidadItems = computed(() => localidadesCensales.value.map(l => l.nombre))

async function fetchProvincias() {
  const provData = await (await fetch('https://apis.datos.gob.ar/georef/api/provincias?orden=id&aplanar=true&campos=estandar&max=30&inicio=0&exacto=true&formato=json')).json()
  provincias.value = provData.provincias
}

async function fetchDepartamentos(provinciaNombre) {
  const depData = await (await fetch(`https://apis.datos.gob.ar/georef/api/departamentos?provincia=${encodeURIComponent(provinciaNombre)}&orden=id&aplanar=true&campos=completo&max=100&inicio=0&exacto=true&formato=json`)).json()
  departamentos.value = depData.departamentos
  if (!departamentos.value.some(d => d.nombre === selectedDepartamento.value)) {
    selectedDepartamento.value = departamentos.value[0]?.nombre || ''
  }
}

async function fetchLocalidadesCensales(provinciaNombre, departamentoNombre) {
  const locCensalData = await (await fetch(`https://apis.datos.gob.ar/georef/api/localidades-censales?provincia=${encodeURIComponent(provinciaNombre)}&departamento=${encodeURIComponent(departamentoNombre)}&orden=id&aplanar=true&campos=completo&max=100&inicio=0&exacto=true&formato=json`)).json()
  localidadesCensales.value = locCensalData.localidades_censales
  if (!localidadesCensales.value.some(l => l.nombre === selectedLocalidadCensal.value)) {
    selectedLocalidadCensal.value = localidadesCensales.value[0]?.nombre || ''
  }
}

async function fetchCalles(page = 1) {
  if (!selectedProvincia.value || !selectedDepartamento.value || !selectedLocalidadCensal.value) {
    calles.value = []
    totalPages.value = 1
    totalCalles.value = 0
    return
  }
  const inicio = (page - 1) * perPage
  const url = `https://apis.datos.gob.ar/georef/api/calles?categoria=calle&provincia=${encodeURIComponent(selectedProvincia.value)}&departamento=${encodeURIComponent(selectedDepartamento.value)}&localidad_censal=${encodeURIComponent(selectedLocalidadCensal.value)}&orden=id&aplanar=true&campos=completo&max=${perPage}&inicio=${inicio}&exacto=true&formato=json`
  const data = await (await fetch(url)).json()
  calles.value = data.calles || []
  totalCalles.value = data.total || 0
  totalPages.value = Math.max(1, Math.ceil(totalCalles.value / perPage))
}

onMounted(fetchProvincias)

watch(selectedProvincia, async (prov) => {
  if (prov) {
    currentPage.value = 1
    await fetchDepartamentos(prov)
  }
}, { immediate: true })

watch(selectedDepartamento, async (dep) => {
  if (selectedProvincia.value && dep) {
    currentPage.value = 1
    await fetchLocalidadesCensales(selectedProvincia.value, dep)
  }
}, { immediate: true })

watch(selectedLocalidadCensal, async (loc) => {
  if (selectedProvincia.value && selectedDepartamento.value && loc) {
    currentPage.value = 1
    await fetchCalles(currentPage.value)
  }
}, { immediate: true })

watch(currentPage, page => fetchCalles(page))
</script>

<template>
  <div class="relative space-y-4">
    <ExamplesExampleToolbar>
      <div class="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3">
        <UFormField label="Provincia">
          <USelect v-model="selectedProvincia" :items="provinciaItems" class="w-full" />
        </UFormField>
        <UFormField v-if="departamentos.length" label="Departamento">
          <USelect v-model="selectedDepartamento" :items="departamentoItems" class="w-full" />
        </UFormField>
        <UFormField v-if="localidadesCensales.length" label="Localidad Censal">
          <USelect v-model="selectedLocalidadCensal" :items="localidadItems" class="w-full" />
        </UFormField>
      </div>
    </ExamplesExampleToolbar>

    <h3>Calles de {{ selectedLocalidadCensal }}, {{ selectedDepartamento }}, {{ selectedProvincia }}</h3>

    <div v-if="calles.length" class="overflow-x-auto">
      <table>
        <thead>
          <tr>
            <th>Nombre</th>
            <th>Nomenclatura</th>
            <th>Categoría</th>
            <th>Fuente</th>
            <th>Altura Inicio Izq</th>
            <th>Altura Inicio Der</th>
            <th>Altura Fin Izq</th>
            <th>Altura Fin Der</th>
            <th>Departamento</th>
            <th>Provincia</th>
            <th>Localidad Censal</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="c in calles" :key="c.id">
            <td>{{ c.nombre }}</td>
            <td>{{ c.nomenclatura }}</td>
            <td>{{ c.categoria }}</td>
            <td>{{ c.fuente }}</td>
            <td>{{ c.altura_inicio_izquierda }}</td>
            <td>{{ c.altura_inicio_derecha }}</td>
            <td>{{ c.altura_fin_izquierda }}</td>
            <td>{{ c.altura_fin_derecha }}</td>
            <td>{{ c.departamento_nombre }}</td>
            <td>{{ c.provincia_nombre }}</td>
            <td>{{ c.localidad_censal_nombre }}</td>
          </tr>
        </tbody>
      </table>
    </div>
    <ExamplesExampleEmpty v-else message="No hay calles para la selección actual." />

    <div v-if="totalPages > 1" class="flex items-center justify-end gap-3">
      <UButton
        label="Anterior"
        icon="i-lucide-chevron-left"
        color="neutral"
        variant="subtle"
        size="sm"
        :disabled="currentPage === 1"
        @click="currentPage--"
      />
      <span class="text-sm text-muted">Página {{ currentPage }} de {{ totalPages }}</span>
      <UButton
        label="Siguiente"
        trailing-icon="i-lucide-chevron-right"
        color="neutral"
        variant="subtle"
        size="sm"
        :disabled="currentPage === totalPages"
        @click="currentPage++"
      />
    </div>
  </div>
</template>
