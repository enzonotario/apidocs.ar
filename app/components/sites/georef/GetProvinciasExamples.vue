<script setup lang="ts">
import type { GeorefMapMarker } from './GeorefMap.vue'

defineProps<{
  operationId?: string
}>()

const data = await (await fetch('https://apis.datos.gob.ar/georef/api/provincias?orden=id&aplanar=true&campos=completo&max=30&inicio=0&exacto=true&formato=json')).json()

const markers = computed<GeorefMapMarker[]>(() =>
  (data.provincias || [])
    .filter((p: any) => typeof p.centroide_lat === 'number' && typeof p.centroide_lon === 'number')
    .map((p: any) => ({
      lat: p.centroide_lat,
      lon: p.centroide_lon,
      title: p.nombre_completo || p.nombre,
      badge: `ID ${p.id} · ${p.iso_id || p.categoria || 'Provincia'}`,
      subtitle: p.fuente ? `Fuente: ${p.fuente}` : undefined,
    })),
)
</script>

<template>
  <div class="space-y-4">
    <SitesGeorefGeorefMap
      :markers="markers"
      caption="Centroides oficiales de las 24 jurisdicciones de Argentina"
      height="400px"
    />

    <ExamplesExampleDataTable
      title="Provincias de Argentina"
      :rows="data.provincias"
      :columns="[
        { key: 'id', label: 'ID', badge: true },
        { key: 'nombre', label: 'Nombre' },
        { key: 'nombre_completo', label: 'Nombre Completo' },
        { key: 'categoria', label: 'Categoría', badge: true },
        { key: 'centroide_lat', label: 'Latitud', align: 'right', format: (v: any) => (typeof v === 'number' ? v.toFixed(4) : '—') },
        { key: 'centroide_lon', label: 'Longitud', align: 'right', format: (v: any) => (typeof v === 'number' ? v.toFixed(4) : '—') },
        { key: 'iso_nombre', label: 'ISO Nombre' },
        { key: 'fuente', label: 'Fuente', badge: true },
      ]"
      :page-size="25"
      search-placeholder="Filtrar provincias..."
    />
  </div>
</template>
