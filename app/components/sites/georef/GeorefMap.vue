<script setup lang="ts">
export interface GeorefMapMarker {
  lat: number
  lon: number
  title: string
  subtitle?: string
  badge?: string
  color?: string
}

export interface GeorefMapCircle {
  lat: number
  lon: number
  radiusMeters: number
}

const props = withDefaults(defineProps<{
  markers: GeorefMapMarker[]
  circle?: GeorefMapCircle | null
  interactiveClick?: boolean
  height?: string
  caption?: string
  defaultCenter?: [number, number]
  defaultZoom?: number
}>(), {
  circle: null,
  interactiveClick: false,
  height: '380px',
  caption: '',
  defaultCenter: () => [-38.4161, -63.6167],
  defaultZoom: 4,
})

const emit = defineEmits<{
  'map-click': [coords: { lat: number, lon: number }]
}>()

const { isDark } = useColorTheme()
const runtimeConfig = useRuntimeConfig()
const mapEl = ref<HTMLElement | null>(null)

let L: typeof import('leaflet') | null = null
let map: import('leaflet').Map | null = null
let tileLayer: import('leaflet').TileLayer | null = null
let markersLayer: import('leaflet').LayerGroup | null = null

function escapeHtml(value: string) {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

function getTileUrl(dark: boolean) {
  const key = runtimeConfig.public.cartoApiKey
  const qs = key ? `?key=${encodeURIComponent(key)}` : ''
  return dark
    ? `https://basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png${qs}`
    : `https://basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png${qs}`
}

function syncTiles() {
  if (!L || !map) return
  if (tileLayer) {
    tileLayer.remove()
  }
  tileLayer = L.tileLayer(getTileUrl(isDark.value), {
    attribution: '&copy; OpenStreetMap &copy; CARTO',
    maxZoom: 19,
  }).addTo(map)
}

function syncMarkers() {
  if (!L || !map || !markersLayer) return
  markersLayer.clearLayers()

  const valid = props.markers.filter(
    m => Number.isFinite(m.lat) && Number.isFinite(m.lon),
  )

  const boundsPoints: [number, number][] = []

  if (props.circle && Number.isFinite(props.circle.lat) && Number.isFinite(props.circle.lon)) {
    L.circle([props.circle.lat, props.circle.lon], {
      radius: props.circle.radiusMeters,
      color: '#2563eb',
      fillColor: '#3b82f6',
      fillOpacity: 0.12,
      weight: 1.5,
    }).addTo(markersLayer)

    L.circleMarker([props.circle.lat, props.circle.lon], {
      radius: 7,
      color: '#ffffff',
      weight: 2,
      fillColor: '#dc2626',
      fillOpacity: 1,
    })
      .bindPopup(`<strong>Punto consultado</strong><br/><code>${props.circle.lat.toFixed(5)}, ${props.circle.lon.toFixed(5)}</code>`)
      .addTo(markersLayer)

    boundsPoints.push([props.circle.lat, props.circle.lon])
  }

  for (const m of valid) {
    const color = m.color || (isDark.value ? '#60a5fa' : '#2563eb')
    const popupParts = [`<strong>${escapeHtml(m.title)}</strong>`]
    if (m.badge) {
      popupParts.push(`<div style="font-size:11px;opacity:0.75;margin-top:2px;">${escapeHtml(m.badge)}</div>`)
    }
    if (m.subtitle) {
      popupParts.push(`<div style="font-size:12px;margin-top:4px;">${escapeHtml(m.subtitle)}</div>`)
    }
    popupParts.push(`<div style="font-size:11px;font-family:monospace;opacity:0.7;margin-top:4px;">${m.lat.toFixed(5)}, ${m.lon.toFixed(5)}</div>`)

    L.circleMarker([m.lat, m.lon], {
      radius: valid.length === 1 ? 8 : 6,
      color: isDark.value ? '#09090b' : '#ffffff',
      weight: 1.5,
      fillColor: color,
      fillOpacity: 0.88,
    })
      .bindPopup(popupParts.join(''))
      .addTo(markersLayer)

    boundsPoints.push([m.lat, m.lon])
  }

  if (boundsPoints.length === 1) {
    map.setView(boundsPoints[0], props.circle ? 14 : 11)
  }
  else if (boundsPoints.length > 1) {
    map.fitBounds(boundsPoints, { padding: [28, 28], maxZoom: 15 })
  }
  else {
    map.setView(props.defaultCenter, props.defaultZoom)
  }
}

onMounted(async () => {
  if (!mapEl.value) return
  const leaflet = await import('leaflet')
  await import('leaflet/dist/leaflet.css')
  L = leaflet.default ?? leaflet

  map = L.map(mapEl.value, {
    center: props.defaultCenter,
    zoom: props.defaultZoom,
    scrollWheelZoom: false,
  })

  markersLayer = L.layerGroup().addTo(map)
  syncTiles()
  syncMarkers()

  if (props.interactiveClick) {
    map.on('click', (e) => {
      emit('map-click', {
        lat: Number(e.latlng.lat.toFixed(5)),
        lon: Number(e.latlng.lng.toFixed(5)),
      })
    })
  }
})

watch(isDark, () => {
  syncTiles()
  syncMarkers()
})

watch(
  () => [props.markers, props.circle],
  () => {
    syncMarkers()
  },
  { deep: true },
)

onBeforeUnmount(() => {
  map?.remove()
  map = null
  tileLayer = null
  markersLayer = null
})
</script>

<template>
  <div class="vp-raw overflow-hidden rounded-lg border border-default bg-default">
    <div
      v-if="caption || interactiveClick || markers.length"
      class="flex flex-wrap items-center justify-between gap-2 border-b border-default bg-elevated/50 px-3 py-2 text-xs text-muted"
    >
      <span class="inline-flex items-center gap-1.5">
        <UIcon name="i-lucide-map" class="size-3.5 shrink-0" />
        <span>{{ caption || 'Mapa interactivo (OpenStreetMap / CARTO)' }}</span>
      </span>
      <span v-if="interactiveClick" class="inline-flex items-center gap-1 font-medium text-highlighted">
        <UIcon name="i-lucide-mouse-pointer-click" class="size-3.5 shrink-0" />
        Hacé clic en el mapa para consultar un punto
      </span>
      <span v-else-if="markers.length" class="font-mono">
        {{ markers.length }} {{ markers.length === 1 ? 'punto' : 'puntos' }}
      </span>
    </div>

    <div
      ref="mapEl"
      class="z-0 w-full"
      :class="{ 'cursor-crosshair': interactiveClick }"
      :style="{ height }"
    />
  </div>
</template>
