<script setup lang="ts">
import type { GeorefMapMarker } from './GeorefMap.vue'

const PRESETS = [
  {
    label: 'Av. Corrientes 1000 (CABA)',
    direccion: 'Av. Corrientes 1000',
    provincia: '02',
    departamento: '',
  },
  {
    label: 'Av. Santa Fe 260 2° C entre Santa Rosa y Colón (Córdoba)',
    direccion: 'Av. Santa Fe nro 260 2ndo C, entre Santa Rosa y Colón',
    provincia: 'Córdoba',
    departamento: 'Capital',
  },
  {
    label: 'Bv. Oroño 800 (Rosario)',
    direccion: 'Bv. Oroño 800',
    provincia: 'Santa Fe',
    departamento: 'Rosario',
  },
  {
    label: 'Av. San Martín 1200 (Mendoza)',
    direccion: 'Av. San Martín 1200',
    provincia: 'Mendoza',
    departamento: 'Capital',
  },
]

const direccionInput = ref(PRESETS[0].direccion)
const provinciaInput = ref(PRESETS[0].provincia)
const departamentoInput = ref(PRESETS[0].departamento)
const direcciones = ref<Record<string, any>[]>([])
const loading = ref(false)
const error = ref<string | null>(null)

async function fetchDirecciones() {
  if (!direccionInput.value.trim()) {
    direcciones.value = []
    return
  }
  loading.value = true
  error.value = null
  try {
    const params = new URLSearchParams({
      direccion: direccionInput.value.trim(),
      aplanar: 'true',
      campos: 'completo',
      max: '10',
      formato: 'json',
    })
    if (provinciaInput.value.trim()) params.set('provincia', provinciaInput.value.trim())
    if (departamentoInput.value.trim()) params.set('departamento', departamentoInput.value.trim())

    const res = await fetch(`https://apis.datos.gob.ar/georef/api/direcciones?${params.toString()}`)
    const data = await res.json()
    if (!res.ok) throw new Error(data?.errores?.[0]?.mensaje || `HTTP ${res.status}`)
    direcciones.value = data.direcciones || []
  }
  catch (e: any) {
    error.value = e?.message || 'Error al normalizar la dirección'
    direcciones.value = []
  }
  finally {
    loading.value = false
  }
}

function selectPreset(preset: typeof PRESETS[number]) {
  direccionInput.value = preset.direccion
  provinciaInput.value = preset.provincia
  departamentoInput.value = preset.departamento
  fetchDirecciones()
}

const markers = computed<GeorefMapMarker[]>(() =>
  direcciones.value
    .filter(d => typeof d.ubicacion_lat === 'number' && typeof d.ubicacion_lon === 'number')
    .map(d => ({
      lat: d.ubicacion_lat,
      lon: d.ubicacion_lon,
      title: d.nomenclatura || `${d.calle_nombre} ${d.altura_valor ?? ''}`.trim(),
      badge: `${d.provincia_nombre || ''}${d.departamento_nombre ? ` · ${d.departamento_nombre}` : ''}`,
      subtitle: d.piso ? `Piso: ${d.piso}` : undefined,
      color: '#16a34a',
    })),
)

onMounted(fetchDirecciones)
</script>

<template>
  <div class="space-y-4">
    <ExamplesExampleToolbar :sticky="false">
      <div class="space-y-3">
        <div class="flex flex-wrap items-center gap-1.5">
          <span class="text-xs font-medium text-muted">Ejemplos reales:</span>
          <UButton
            v-for="preset in PRESETS"
            :key="preset.label"
            size="xs"
            color="neutral"
            variant="subtle"
            @click="selectPreset(preset)"
          >
            {{ preset.label }}
          </UButton>
        </div>

        <form class="grid grid-cols-1 gap-3 sm:grid-cols-12 sm:items-end" @submit.prevent="fetchDirecciones">
          <UFormField label="Dirección" class="sm:col-span-5">
            <UInput v-model="direccionInput" placeholder="Ej: Av. Corrientes 1000" class="w-full" />
          </UFormField>
          <UFormField label="Provincia (opcional)" class="sm:col-span-3">
            <UInput v-model="provinciaInput" placeholder="Ej: 02, Córdoba" class="w-full" />
          </UFormField>
          <UFormField label="Departamento (opcional)" class="sm:col-span-2">
            <UInput v-model="departamentoInput" placeholder="Ej: Capital" class="w-full" />
          </UFormField>
          <div class="sm:col-span-2">
            <UButton type="submit" label="Normalizar" icon="i-lucide-search" :loading="loading" block />
          </div>
        </form>
      </div>
    </ExamplesExampleToolbar>

    <SitesGeorefGeorefMap
      v-if="markers.length > 0"
      :markers="markers"
      caption="Direcciones normalizadas y geocodificadas en el mapa"
      height="340px"
    />

    <ExamplesExampleError v-if="error" :message="error" @retry="fetchDirecciones" />

    <ExamplesExampleDataTable
      v-else
      title="Direcciones normalizadas"
      :rows="direcciones"
      :loading="loading"
      :columns="[
        { key: 'nomenclatura', label: 'Nomenclatura' },
        { key: 'calle_nombre', label: 'Calle' },
        { key: 'altura_valor', label: 'Altura', align: 'right' },
        { key: 'piso', label: 'Piso' },
        { key: 'departamento_nombre', label: 'Departamento' },
        { key: 'provincia_nombre', label: 'Provincia', badge: true },
        { key: 'ubicacion_lat', label: 'Lat', align: 'right', format: (v: any) => (typeof v === 'number' ? v.toFixed(5) : '—') },
        { key: 'ubicacion_lon', label: 'Lon', align: 'right', format: (v: any) => (typeof v === 'number' ? v.toFixed(5) : '—') },
      ]"
      search-placeholder="Filtrar direcciones..."
      empty-message="No se encontraron direcciones para la búsqueda actual."
    />
  </div>
</template>
