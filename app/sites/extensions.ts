import type { Component } from 'vue'
import { defineAsyncComponent } from 'vue'

export interface ExtensionEntry {
  component: Component
  props?: Record<string, any>
}

export interface SiteExtensions {
  examples?: Record<string, ExtensionEntry>
  playgrounds?: Record<string, ExtensionEntry>
  codeSamples?: Record<string, string>
}

function asyncEntry(loader: () => Promise<any>, props?: Record<string, any>): ExtensionEntry {
  return {
    component: defineAsyncComponent(loader),
    props,
  }
}

const Data912LiveMarket = defineAsyncComponent(() => import('~/components/sites/data912/LiveMarketExamples.vue'))
const Data912Historical = defineAsyncComponent(() => import('~/components/sites/data912/HistoricalExamples.vue'))

export const siteExtensions: Record<string, SiteExtensions> = {
  'cultura.argentina': {
    examples: {
      'get-organismos': asyncEntry(() => import('~/components/sites/cultura/GetOrganismosExamples.vue')),
      'get-tramites': asyncEntry(() => import('~/components/sites/cultura/GetTramitesExamples.vue')),
      'get-convocatorias': asyncEntry(() => import('~/components/sites/cultura/GetConvocatoriasExamples.vue')),
    },
  },

  'georef.argentina': {
    examples: {
      'get-provincias': asyncEntry(() => import('~/components/sites/georef/GetProvinciasExamples.vue')),
      'get-departamentos': asyncEntry(() => import('~/components/sites/georef/GetDepartamentosExamples.vue')),
      'get-municipios': asyncEntry(() => import('~/components/sites/georef/GetMunicipiosExamples.vue')),
      'get-localidades-censales': asyncEntry(() => import('~/components/sites/georef/GetLocalidadesCensalesExamples.vue')),
      'get-asentamientos': asyncEntry(() => import('~/components/sites/georef/GetAsentamientosExamples.vue')),
      'get-localidades': asyncEntry(() => import('~/components/sites/georef/GetLocalidadesExamples.vue')),
      'get-calles': asyncEntry(() => import('~/components/sites/georef/GetCallesExamples.vue')),
      'get-direcciones': asyncEntry(() => import('~/components/sites/georef/GetDireccionesExamples.vue')),
      'get-ubicacion': asyncEntry(() => import('~/components/sites/georef/GetUbicacionExamples.vue')),
    },
    playgrounds: {
      'get-{filename}': asyncEntry(() => import('~/components/sites/georef/GetFilenamePlayground.vue')),
    },
    codeSamples: {
      'get-{filename}': 'https://apis.datos.gob.ar/georef/api/provincias.csv',
    },
  },

  'presupuesto-abierto.argentina': {
    examples: {
      'post-credito': asyncEntry(() => import('~/components/sites/presupuesto-abierto/PostCreditoExamples.vue')),
      'post-recurso': asyncEntry(() => import('~/components/sites/presupuesto-abierto/PostRecursoExamples.vue')),
      'post-pef': asyncEntry(() => import('~/components/sites/presupuesto-abierto/PostPefExamples.vue')),
      'post-transversal_financiero': asyncEntry(() => import('~/components/sites/presupuesto-abierto/PostTransversalFinancieroExamples.vue')),
    },
  },

  'resultados-electorales.argentina': {
    examples: {
      getResultados: asyncEntry(() => import('~/components/sites/resultados-electorales/GetResultados.vue')),
    },
  },

  'series-tiempo.argentina': {
    examples: {
      series: asyncEntry(() => import('~/components/sites/series-tiempo/SeriesExamples.vue')),
      search: asyncEntry(() => import('~/components/sites/series-tiempo/SearchExamples.vue')),
      search_listas: asyncEntry(() => import('~/components/sites/series-tiempo/SearchListasExamples.vue')),
    },
    playgrounds: {
      dump: asyncEntry(() => import('~/components/sites/series-tiempo/DumpPlayground.vue')),
      dump_catalogo: asyncEntry(() => import('~/components/sites/series-tiempo/DumpCatalogoPlayground.vue')),
    },
  },

  'estadisticas-cambiarias.bcra': {
    examples: {
      'get-divisas': asyncEntry(() => import('~/components/sites/estadisticas-cambiarias/GetDivisasExamples.vue')),
      'get-cotizaciones': asyncEntry(() => import('~/components/sites/estadisticas-cambiarias/GetCotizacionesExamples.vue')),
      'get-cotizaciones-codMoneda': asyncEntry(() => import('~/components/sites/estadisticas-cambiarias/GetCotizacionesCodModExamples.vue')),
    },
  },

  'principales-variables.bcra': {
    examples: {
      getEstadisticasV4Metodologia: asyncEntry(() => import('~/components/sites/principales-variables/GetEstadisticasV4MetodologiaExamples.vue')),
      getEstadisticasV4MetodologiaByIdVariable: asyncEntry(() => import('~/components/sites/principales-variables/GetEstadisticasV4MetodologiaByIdVariableExamples.vue')),
      getEstadisticasV4Monetarias: asyncEntry(() => import('~/components/sites/principales-variables/GetEstadisticasV4MonetariasExamples.vue')),
      getEstadisticasV4MonetariasByIdVariable: asyncEntry(() => import('~/components/sites/principales-variables/GetEstadisticasV4MonetariasByIdVariableExamples.vue')),
    },
  },

  data912: {
    examples: {
      getLiveMep: asyncEntry(() => import('~/components/sites/data912/LiveMepExamples.vue')),
      getLiveCcl: asyncEntry(() => import('~/components/sites/data912/LiveCclExamples.vue')),
      getLiveArgStocks: { component: Data912LiveMarket, props: { url: 'https://data912.com/live/arg_stocks' } },
      getLiveArgOptions: { component: Data912LiveMarket, props: { url: 'https://data912.com/live/arg_options' } },
      getLiveArgCedears: { component: Data912LiveMarket, props: { url: 'https://data912.com/live/arg_cedears' } },
      getLiveArgNotes: { component: Data912LiveMarket, props: { url: 'https://data912.com/live/arg_notes' } },
      getLiveArgCorp: { component: Data912LiveMarket, props: { url: 'https://data912.com/live/arg_corp' } },
      getLiveArgBonds: { component: Data912LiveMarket, props: { url: 'https://data912.com/live/arg_bonds' } },
      getLiveUsaAdrs: { component: Data912LiveMarket, props: { url: 'https://data912.com/live/usa_adrs' } },
      getLiveUsaStocks: { component: Data912LiveMarket, props: { url: 'https://data912.com/live/usa_stocks' } },
      getHistoricalStocks: { component: Data912Historical, props: { urlBase: 'https://data912.com/historical/stocks/', defaultTicker: 'GGAL' } },
      getHistoricalCedears: { component: Data912Historical, props: { urlBase: 'https://data912.com/historical/cedears/', defaultTicker: 'AAPL' } },
      getHistoricalBonds: { component: Data912Historical, props: { urlBase: 'https://data912.com/historical/bonds/', defaultTicker: 'AL30' } },
      getEodVolatilities: asyncEntry(() => import('~/components/sites/data912/VolatilityExamples.vue')),
      getEodOptionChain: asyncEntry(() => import('~/components/sites/data912/OptionChainExamples.vue')),
    },
  },
}

export function getOperationExample(subdomain: string, operationId: string): ExtensionEntry | null {
  return siteExtensions[subdomain]?.examples?.[operationId] ?? null
}

export function getOperationPlayground(subdomain: string, operationId: string): ExtensionEntry | null {
  return siteExtensions[subdomain]?.playgrounds?.[operationId] ?? null
}

export function getOperationCodeSample(subdomain: string, operationId: string): string | null {
  return siteExtensions[subdomain]?.codeSamples?.[operationId] ?? null
}
