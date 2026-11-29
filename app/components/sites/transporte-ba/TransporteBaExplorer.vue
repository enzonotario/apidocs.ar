<script setup lang="ts">
import type { GeorefMapMarker } from '../georef/GeorefMap.vue'

const props = defineProps<{
  endpoint: string
  title: string
  extraQuery?: string
}>()

const clientId = ref('')
const clientSecret = ref('')
const rawJson = ref<any>(null)
const loading = ref(false)
const error = ref<string | null>(null)

onMounted(() => {
  try {
    clientId.value = sessionStorage.getItem('gcba_transporte_client_id') || ''
    clientSecret.value = sessionStorage.getItem('gcba_transporte_client_secret') || ''
  }
  catch {}
})

async function runQuery() {
  if (!clientId.value.trim() || !clientSecret.value.trim()) {
    error.value = 'Ingresá tus credenciales client_id y client_secret del GCBA para probar en vivo.'
    return
  }
  try {
    sessionStorage.setItem('gcba_transporte_client_id', clientId.value.trim())
    sessionStorage.setItem('gcba_transporte_client_secret', clientSecret.value.trim())
  }
  catch {}

  loading.value = true
  error.value = null
  rawJson.value = null
  try {
    const params = new URLSearchParams(props.extraQuery || '')
    params.set('client_id', clientId.value.trim())
    params.set('client_secret', clientSecret.value.trim())
    const url = `https://apitransporte.buenosaires.gob.ar${props.endpoint}?${params.toString()}`
    const res = await fetch(url)
    if (!res.ok) throw new Error(`HTTP ${res.status} — verificá client_id y client_secret`)
    rawJson.value = await res.json()
  }
  catch (e: any) {
    error.value = e?.message || 'Error al consultar apitransporte.buenosaires.gob.ar'
  }
  finally {
    loading.value = false
  }
}

const markers = computed<GeorefMapMarker[]>(() => {
  const data = rawJson.value
  if (!data) return []

  // Colectivos simple array
  if (Array.isArray(data)) {
    return data
      .filter((v: any) => typeof v.latitude === 'number' && typeof v.longitude === 'number')
      .slice(0, 150)
      .map((v: any) => ({
        lat: v.latitude,
        lon: v.longitude,
        title: `Línea ${v.route_short_name || v.route_id || '—'}`,
        badge: v.agency_name || undefined,
        subtitle: v.speed != null ? `Velocidad: ${v.speed} km/h` : undefined,
      }))
  }

  // Ecobici GBFS stations
  const stations = data?.data?.stations
  if (Array.isArray(stations)) {
    return stations
      .filter((s: any) => typeof s.lat === 'number' && typeof s.lon === 'number')
      .slice(0, 200)
      .map((s: any) => ({
        lat: s.lat,
        lon: s.lon,
        title: s.name || `Estación ${s.station_id}`,
        badge: s.capacity ? `Capacidad ${s.capacity}` : undefined,
        subtitle: s.address || undefined,
        color: '#16a34a',
      }))
  }

  return []
})
</script>

<template>
  <div class="space-y-4">
    <UCard variant="outline" :ui="{ body: 'p-4 space-y-3' }">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 class="!m-0 text-sm font-semibold">
            Probá {{ title }} en vivo con tus credenciales GCBA
          </h3>
          <p class="!m-0 text-xs text-muted">
            Las credenciales se guardan solo en tu navegador (<code>sessionStorage</code>) y se envían directo a <code>apitransporte.buenosaires.gob.ar</code>.
          </p>
        </div>
      </div>

      <form class="grid grid-cols-1 gap-3 sm:grid-cols-3 sm:items-end" @submit.prevent="runQuery">
        <UFormField label="client_id">
          <UInput v-model="clientId" placeholder="Tu client_id" class="w-full font-mono" />
        </UFormField>
        <UFormField label="client_secret">
          <UInput v-model="clientSecret" type="password" placeholder="Tu client_secret" class="w-full font-mono" />
        </UFormField>
        <UButton type="submit" label="Consultar en vivo" icon="i-lucide-play" :loading="loading" block />
      </form>
    </UCard>

    <UAlert
      v-if="error"
      color="warning"
      variant="soft"
      icon="i-lucide-key-round"
      :title="error"
    />

    <SitesGeorefMap
      v-if="markers.length > 0"
      :markers="markers"
      :default-center="[-34.60372, -58.38159]"
      :default-zoom="12"
      :caption="`${title} — ${markers.length} puntos en vivo`"
      height="380px"
    />

    <UCard v-if="rawJson" variant="outline">
      <template #header>
        <span class="text-xs font-semibold">Respuesta JSON (muestra)</span>
      </template>
      <pre class="max-h-72 overflow-auto text-xs">{{ JSON.stringify(rawJson, null, 2).slice(0, 4000) }}</pre>
    </UCard>
  </div>
</template>
