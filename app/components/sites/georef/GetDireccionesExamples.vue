<script setup>
import { ref, watch, onMounted } from 'vue'
const { isDark } = useColorTheme()

const provincias = ref([])
const selectedProvincia = ref('Santa Fe')
const departamentos = ref([])
const selectedDepartamento = ref('Rosario')
const localidadesCensales = ref([])
const selectedLocalidadCensal = ref('Granadero Baigorria')
const calles = ref([])

const perPage = 10
const currentPage = ref(1)
const totalPages = ref(1)
const totalCalles = ref(0)

const direcciones = ref([])
const direccionInput = ref('Urquiza 400')
const totalDirecciones = ref(0)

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

async function fetchDirecciones() {
  if (!direccionInput.value || !selectedProvincia.value || !selectedDepartamento.value || !selectedLocalidadCensal.value) {
    direcciones.value = []
    totalDirecciones.value = 0
    return
  }
  const params = new URLSearchParams({
    direccion: direccionInput.value,
    provincia: selectedProvincia.value,
    departamento: selectedDepartamento.value,
    localidad_censal: selectedLocalidadCensal.value,
    localidad: selectedLocalidadCensal.value,
    orden: 'id',
    aplanar: 'true',
    campos: 'completo',
    max: '10',
    inicio: '0',
    exacto: 'true',
    formato: 'json'
  })
  const url = `https://apis.datos.gob.ar/georef/api/direcciones?${params.toString()}`
  const data = await (await fetch(url)).json()
  direcciones.value = data.direcciones || []
  totalDirecciones.value = data.total || 0
}

onMounted(async () => {
  await fetchProvincias()
})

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
    await fetchDirecciones()
  }
}, { immediate: true })

watch(currentPage, async (page) => {
  await fetchCalles(page)
})
</script>

<template>
  <div class="relative space-y-4">
    <ExamplesExampleToolbar>
      <div class="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3">
        <UFormField label="Provincia">
          <USelect v-model="selectedProvincia" :items="provincias.map(p => p.nombre)" class="w-full" />
        </UFormField>
        <UFormField v-if="departamentos.length" label="Departamento">
          <USelect v-model="selectedDepartamento" :items="departamentos.map(d => d.nombre)" class="w-full" />
        </UFormField>
        <UFormField v-if="localidadesCensales.length" label="Localidad Censal">
          <USelect v-model="selectedLocalidadCensal" :items="localidadesCensales.map(l => l.nombre)" class="w-full" />
        </UFormField>
      </div>
    </ExamplesExampleToolbar>

    <h3>Calles de {{ selectedLocalidadCensal }}, {{ selectedDepartamento }}, {{ selectedProvincia }}</h3>
    <table v-if="calles.length">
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
    <div v-else>No hay calles para la selección actual.</div>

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

    <h3>Buscar Direcciones</h3>
    <div class="flex flex-row items-center gap-2">
      <UInput
        v-model="direccionInput"
        placeholder="Ej: Urquiza 400"
        class="max-w-sm flex-1"
        @keyup.enter="fetchDirecciones"
      />
      <UButton
        label="Buscar"
        icon="i-lucide-search"
        @click="fetchDirecciones"
      />
    </div>
    <table v-if="direcciones.length">
      <thead>
      <tr>
        <th>Nomenclatura</th>
        <th>Calle</th>
        <th>Altura</th>
        <th>Departamento</th>
        <th>Provincia</th>
        <th>Localidad Censal</th>
        <th>Lat</th>
        <th>Lon</th>
        <th>Fuente</th>
      </tr>
      </thead>
      <tbody>
      <tr v-for="d in direcciones" :key="d.nomenclatura">
        <td>{{ d.nomenclatura }}</td>
        <td>{{ d.calle_nombre }}</td>
        <td>{{ d.altura_valor }}</td>
        <td>{{ d.departamento_nombre }}</td>
        <td>{{ d.provincia_nombre }}</td>
        <td>{{ d.localidad_censal_nombre }}</td>
        <td>{{ d.ubicacion_lat }}</td>
        <td>{{ d.ubicacion_lon }}</td>
        <td>{{ d.fuente }}</td>
      </tr>
      </tbody>
    </table>
    <div v-else>No hay direcciones para la búsqueda actual.</div>
  </div>
</template>
