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
const DeudoresExplorer = defineAsyncComponent(() => import('~/components/sites/deudores/DeudoresExplorer.vue'))
const TransparenciaProduct = defineAsyncComponent(() => import('~/components/sites/regimen-transparencia/TransparenciaProductExamples.vue'))
const TrenesInfra = defineAsyncComponent(() => import('~/components/sites/trenes/TrenesInfraExamples.vue'))
const GeorefBulkPost = defineAsyncComponent(() => import('~/components/sites/georef/GeorefBulkPostExamples.vue'))
const GeorefV2 = defineAsyncComponent(() => import('~/components/sites/georef/GeorefV2Examples.vue'))
const IolExplorer = defineAsyncComponent(() => import('~/components/sites/iol/IolOperationExplorer.vue'))
const DatosCatalogo = defineAsyncComponent(() => import('~/components/sites/datos-argentina/DatosCatalogoExamples.vue'))
const TransporteBaExplorer = defineAsyncComponent(() => import('~/components/sites/transporte-ba/TransporteBaExplorer.vue'))

const fmtArs = (v: any) => (v != null && v !== '' ? `$${Number(v).toLocaleString('es-AR')}` : '—')
const fmtPct = (v: any) => (v != null && v !== '' ? `${Number(v).toLocaleString('es-AR', { maximumFractionDigits: 2 })}%` : '—')
const fmtMeses = (v: any) => (v != null && v !== '' ? `${Number(v).toLocaleString('es-AR')} meses` : '—')
const fmtDias = (v: any) => (v != null && v !== '' ? `${Number(v).toLocaleString('es-AR')} días` : '—')

export const siteExtensions: Record<string, SiteExtensions> = {
  'cheques.bcra': {
    examples: {
      'get-cheques-v1-0-entidades': asyncEntry(() => import('~/components/sites/cheques/EntidadesExamples.vue')),
      'get-cheques-v1-0-denunciados-codigoEntidad-numeroCheque': asyncEntry(() => import('~/components/sites/cheques/ChequeDenunciadoExamples.vue')),
    },
  },

  'deudores.bcra': {
    examples: {
      'get-centraldedeudores-v1-0-Deudas-Identificacion': { component: DeudoresExplorer, props: { mode: 'actual' } },
      'get-centraldedeudores-v1-0-Deudas-Historicas-Identificacion': { component: DeudoresExplorer, props: { mode: 'historicas' } },
      'get-centraldedeudores-v1-0-Deudas-ChequesRechazados-Identificacion': { component: DeudoresExplorer, props: { mode: 'cheques' } },
    },
  },

  'regimen-transparencia.bcra': {
    examples: {
      'get-transparencia-v1-0-CajasAhorros': {
        component: TransparenciaProduct,
        props: {
          endpoint: 'CajasAhorros',
          title: 'Cajas de Ahorro informadas',
          columns: [
            { key: 'codigoEntidad', label: 'Código', badge: true },
            { key: 'descripcionEntidad', label: 'Entidad financiera' },
            { key: 'fechaInformacion', label: 'Fecha' },
            { key: 'procesoSimplificadoDebidaDiligencia', label: 'Proceso simplificado', badge: true },
          ],
        },
      },
      'get-transparencia-v1-0-PaquetesProductos': {
        component: TransparenciaProduct,
        props: {
          endpoint: 'PaquetesProductos',
          title: 'Paquetes de Productos',
          metricField: 'comisionMaximaMantenimiento',
          metricLabel: 'Comisión máx. mantenimiento',
          metricSuffix: ' ARS',
          columns: [
            { key: 'descripcionEntidad', label: 'Entidad' },
            { key: 'nombreCorto', label: 'Paquete' },
            { key: 'segmento', label: 'Segmento', badge: true },
            { key: 'comisionMaximaMantenimiento', label: 'Comisión máx.', align: 'right', format: fmtArs },
            { key: 'ingresoMinimoMensual', label: 'Ingreso mín.', align: 'right', format: fmtArs },
          ],
        },
      },
      'get-transparencia-v1-0-PlazosFijos': {
        component: TransparenciaProduct,
        props: {
          endpoint: 'PlazosFijos',
          title: 'Plazos Fijos por entidad',
          metricField: 'tasaEfectivaAnualMinima',
          metricLabel: 'TEA mínima',
          metricSuffix: '%',
          columns: [
            { key: 'descripcionEntidad', label: 'Entidad' },
            { key: 'nombreCorto', label: 'Producto' },
            { key: 'denominacion', label: 'Moneda', badge: true, format: (v: any) => v || 'Pesos' },
            { key: 'canalConstitucion', label: 'Canal' },
            { key: 'plazoMinimoInvertirDias', label: 'Plazo mín.', align: 'right', format: fmtDias },
            { key: 'montoMinimoInvertir', label: 'Monto mín.', align: 'right', format: fmtArs },
            { key: 'tasaEfectivaAnualMinima', label: 'TEA mín.', align: 'right', badge: true, format: fmtPct },
          ],
        },
      },
      'get-transparencia-v1-0-Prestamos-Hipotecarios': {
        component: TransparenciaProduct,
        props: {
          endpoint: 'Prestamos/Hipotecarios',
          title: 'Préstamos Hipotecarios',
          metricField: 'tasaEfectivaAnualMaxima',
          metricLabel: 'TEA máxima',
          metricSuffix: '%',
          columns: [
            { key: 'descripcionEntidad', label: 'Entidad' },
            { key: 'nombreCorto', label: 'Producto' },
            { key: 'denominacion', label: 'Moneda', badge: true },
            { key: 'tipoTasa', label: 'Tipo tasa', badge: true },
            { key: 'plazoMaximoOtorgable', label: 'Plazo máx.', align: 'right', format: fmtMeses },
            { key: 'relacionMontoTasacion', label: 'Financ.', align: 'right', format: fmtPct },
            { key: 'tasaEfectivaAnualMaxima', label: 'TEA máx.', align: 'right', format: fmtPct },
            { key: 'costoFinancieroEfectivoTotalMaximo', label: 'CFT máx.', align: 'right', format: fmtPct },
            { key: 'montoMaximoOtorgable', label: 'Monto máx.', align: 'right', format: fmtArs },
          ],
        },
      },
      'get-transparencia-v1-0-Prestamos-Personales': {
        component: TransparenciaProduct,
        props: {
          endpoint: 'Prestamos/Personales',
          title: 'Préstamos Personales',
          metricField: 'tasaEfectivaAnualMaxima',
          metricLabel: 'TEA máxima',
          metricSuffix: '%',
          columns: [
            { key: 'descripcionEntidad', label: 'Entidad' },
            { key: 'nombreCorto', label: 'Producto' },
            { key: 'denominacion', label: 'Moneda', badge: true },
            { key: 'tipoTasa', label: 'Tipo tasa', badge: true },
            { key: 'plazoMaximoOtorgable', label: 'Plazo máx.', align: 'right', format: fmtMeses },
            { key: 'tasaEfectivaAnualMaxima', label: 'TEA máx.', align: 'right', format: fmtPct },
            { key: 'costoFinancieroEfectivoTotalMaximo', label: 'CFT máx.', align: 'right', format: fmtPct },
            { key: 'montoMaximoOtorgable', label: 'Monto máx.', align: 'right', format: fmtArs },
          ],
        },
      },
      'get-transparencia-v1-0-Prestamos-Prendarios': {
        component: TransparenciaProduct,
        props: {
          endpoint: 'Prestamos/Prendarios',
          title: 'Préstamos Prendarios',
          metricField: 'tasaEfectivaAnualMaxima',
          metricLabel: 'TEA máxima',
          metricSuffix: '%',
          columns: [
            { key: 'descripcionEntidad', label: 'Entidad' },
            { key: 'nombreCorto', label: 'Producto' },
            { key: 'denominacion', label: 'Moneda', badge: true },
            { key: 'tipoTasa', label: 'Tipo tasa', badge: true },
            { key: 'plazoMaximoOtorgable', label: 'Plazo máx.', align: 'right', format: fmtMeses },
            { key: 'tasaEfectivaAnualMaxima', label: 'TEA máx.', align: 'right', format: fmtPct },
            { key: 'costoFinancieroEfectivoTotalMaximo', label: 'CFT máx.', align: 'right', format: fmtPct },
            { key: 'montoMaximoOtorgable', label: 'Monto máx.', align: 'right', format: fmtArs },
          ],
        },
      },
      'get-transparencia-v1-0-TarjetasCredito': {
        component: TransparenciaProduct,
        props: {
          endpoint: 'TarjetasCredito',
          title: 'Tarjetas de Crédito',
          metricField: 'comisionMaximaRenovacion',
          metricLabel: 'Comisión máx. renovación',
          metricSuffix: ' ARS',
          columns: [
            { key: 'descripcionEntidad', label: 'Entidad' },
            { key: 'nombreCorto', label: 'Tarjeta' },
            { key: 'segmento', label: 'Segmento', badge: true },
            { key: 'comisionMaximaAdministracionMantenimiento', label: 'Mantenimiento', align: 'right', format: fmtArs },
            { key: 'comisionMaximaRenovacion', label: 'Renovación', align: 'right', format: fmtArs },
            { key: 'tasaEfectivaAnualMaximaFinanciacion', label: 'TEA financ.', align: 'right', format: fmtPct },
            { key: 'ingresoMinimoMensual', label: 'Ingreso mín.', align: 'right', format: fmtArs },
          ],
        },
      },
    },
  },

  'trenes.sofse': {
    examples: {
      'get-infraestructura-gerencias': { component: TrenesInfra, props: { resource: 'gerencias' } },
      'get-infraestructura-ramales': { component: TrenesInfra, props: { resource: 'ramales' } },
      'get-infraestructura-estaciones': { component: TrenesInfra, props: { resource: 'estaciones' } },
      'get-arribos-estacion-{id}': asyncEntry(() => import('~/components/sites/trenes/ArribosExamples.vue')),
    },
  },

  'georef.argentina': {
    examples: {
      'get-provincias': asyncEntry(() => import('~/components/sites/georef/GetProvinciasExamples.vue')),
      'post-provincias': {
        component: GeorefBulkPost,
        props: {
          resource: 'provincias',
          title: 'Provincias devueltas en el lote',
          resultKey: 'provincias',
          defaultPayload: { provincias: [{ nombre: 'Salta' }, { nombre: 'Córdoba' }, { nombre: 'Mendoza' }] },
          columns: [
            { key: 'id', label: 'ID', badge: true },
            { key: 'nombre', label: 'Provincia' },
            { key: 'lat', label: 'Lat', align: 'right' },
            { key: 'lon', label: 'Lon', align: 'right' },
          ],
        },
      },
      'get-departamentos': asyncEntry(() => import('~/components/sites/georef/GetDepartamentosExamples.vue')),
      'post-departamentos': {
        component: GeorefBulkPost,
        props: {
          resource: 'departamentos',
          title: 'Departamentos devueltos en el lote',
          resultKey: 'departamentos',
          defaultPayload: { departamentos: [{ provincia: 'Salta', max: 3 }, { provincia: 'Tucumán', max: 3 }] },
          columns: [
            { key: 'id', label: 'ID', badge: true },
            { key: 'nombre', label: 'Departamento' },
            { key: 'provincia_nombre', label: 'Provincia' },
          ],
        },
      },
      'get-municipios': asyncEntry(() => import('~/components/sites/georef/GetMunicipiosExamples.vue')),
      'post-municipios': {
        component: GeorefBulkPost,
        props: {
          resource: 'municipios',
          title: 'Municipios devueltos en el lote',
          resultKey: 'municipios',
          defaultPayload: { municipios: [{ provincia: 'Córdoba', max: 3 }, { provincia: 'Mendoza', max: 3 }] },
          columns: [
            { key: 'id', label: 'ID', badge: true },
            { key: 'nombre', label: 'Municipio' },
            { key: 'provincia_nombre', label: 'Provincia' },
          ],
        },
      },
      'get-localidades-censales': asyncEntry(() => import('~/components/sites/georef/GetLocalidadesCensalesExamples.vue')),
      'post-localidades-censales': {
        component: GeorefBulkPost,
        props: {
          resource: 'localidades-censales',
          title: 'Localidades censales del lote',
          resultKey: 'localidades_censales',
          defaultPayload: { localidades_censales: [{ provincia: 'Salta', max: 3 }, { provincia: 'Jujuy', max: 3 }] },
          columns: [
            { key: 'id', label: 'ID', badge: true },
            { key: 'nombre', label: 'Localidad censal' },
            { key: 'provincia_nombre', label: 'Provincia' },
          ],
        },
      },
      'get-asentamientos': asyncEntry(() => import('~/components/sites/georef/GetAsentamientosExamples.vue')),
      'post-asentamientos': {
        component: GeorefBulkPost,
        props: {
          resource: 'asentamientos',
          title: 'Asentamientos devueltos en el lote',
          resultKey: 'asentamientos',
          defaultPayload: { asentamientos: [{ provincia: 'Buenos Aires', max: 3 }, { provincia: 'Santa Fe', max: 3 }] },
          columns: [
            { key: 'id', label: 'ID', badge: true },
            { key: 'nombre', label: 'Asentamiento' },
            { key: 'provincia_nombre', label: 'Provincia' },
          ],
        },
      },
      'get-localidades': asyncEntry(() => import('~/components/sites/georef/GetLocalidadesExamples.vue')),
      'post-localidades': {
        component: GeorefBulkPost,
        props: {
          resource: 'localidades',
          title: 'Localidades devueltas en el lote',
          resultKey: 'localidades',
          defaultPayload: { localidades: [{ nombre: 'Cafayate', max: 3 }, { nombre: 'Bariloche', max: 3 }] },
          columns: [
            { key: 'id', label: 'ID', badge: true },
            { key: 'nombre', label: 'Localidad' },
            { key: 'provincia_nombre', label: 'Provincia' },
          ],
        },
      },
      'get-calles': asyncEntry(() => import('~/components/sites/georef/GetCallesExamples.vue')),
      'post-calles': {
        component: GeorefBulkPost,
        props: {
          resource: 'calles',
          title: 'Calles devueltas en el lote',
          resultKey: 'calles',
          defaultPayload: { calles: [{ nombre: 'Corrientes', provincia: '02', max: 3 }, { nombre: 'San Martín', provincia: '66', max: 3 }] },
          columns: [
            { key: 'id', label: 'ID', badge: true },
            { key: 'nombre', label: 'Calle' },
            { key: 'categoria', label: 'Categoría', badge: true },
            { key: 'provincia_nombre', label: 'Provincia' },
          ],
        },
      },
      'get-direcciones': asyncEntry(() => import('~/components/sites/georef/GetDireccionesExamples.vue')),
      'post-direcciones': {
        component: GeorefBulkPost,
        props: {
          resource: 'direcciones',
          title: 'Direcciones normalizadas en el lote',
          resultKey: 'direcciones',
          defaultPayload: { direcciones: [{ direccion: 'Av. Corrientes 1000', provincia: '02' }, { direccion: 'Av. de Mayo 500', provincia: '02' }] },
          columns: [
            { key: 'nomenclatura', label: 'Dirección normalizada' },
            { key: 'provincia_nombre', label: 'Provincia' },
          ],
        },
      },
      'get-ubicacion': asyncEntry(() => import('~/components/sites/georef/GetUbicacionExamples.vue')),
      'post-ubicacion': {
        component: GeorefBulkPost,
        props: {
          resource: 'ubicacion',
          title: 'Ubicaciones georreferenciadas en el lote',
          resultKey: 'ubicacion',
          defaultPayload: { ubicaciones: [{ lat: -34.6037, lon: -58.3816 }, { lat: -24.7821, lon: -65.4232 }] },
          columns: [
            { key: 'provincia_nombre', label: 'Provincia', badge: true },
            { key: 'departamento_nombre', label: 'Departamento' },
            { key: 'municipio_nombre', label: 'Municipio' },
            { key: 'lat', label: 'Lat', align: 'right' },
            { key: 'lon', label: 'Lon', align: 'right' },
          ],
        },
      },
      'get-v2-aglomerados': {
        component: GeorefV2,
        props: {
          endpoint: 'aglomerados',
          resultKey: 'aglomerados',
          title: 'Aglomerados urbanos (INDEC)',
          defaultQuery: 'max=20&campos=completo',
          columns: [
            { key: 'id', label: 'ID', badge: true },
            { key: 'nombre', label: 'Aglomerado' },
            { key: 'fuente', label: 'Fuente' },
          ],
        },
      },
      'get-v2-fracciones-censales': {
        component: GeorefV2,
        props: {
          endpoint: 'fracciones-censales',
          resultKey: 'fracciones_censales',
          title: 'Fracciones censales',
          defaultQuery: 'provincia=02&max=20&campos=completo',
          columns: [
            { key: 'id', label: 'ID', badge: true },
            { key: 'provincia_nombre', label: 'Provincia' },
            { key: 'departamento_nombre', label: 'Departamento / Comuna' },
            { key: 'fuente', label: 'Fuente' },
          ],
        },
      },
      'get-v2-radios-censales': {
        component: GeorefV2,
        props: {
          endpoint: 'radios-censales',
          resultKey: 'radios_censales',
          title: 'Radios censales',
          defaultQuery: 'provincia=02&max=20&campos=completo',
          columns: [
            { key: 'id', label: 'ID', badge: true },
            { key: 'categoria', label: 'Categoría', badge: true },
            { key: 'provincia_nombre', label: 'Provincia' },
            { key: 'departamento_nombre', label: 'Departamento / Comuna' },
          ],
        },
      },
      'get-v2-gobiernos-locales': {
        component: GeorefV2,
        props: {
          endpoint: 'gobiernos-locales',
          resultKey: 'gobiernos_locales',
          title: 'Gobiernos locales',
          defaultQuery: 'provincia=54&max=20&campos=completo',
          columns: [
            { key: 'id', label: 'ID', badge: true },
            { key: 'nombre_completo', label: 'Gobierno local' },
            { key: 'categoria', label: 'Categoría', badge: true },
            { key: 'provincia_nombre', label: 'Provincia' },
          ],
        },
      },
      'get-v2-cuadras': {
        component: GeorefV2,
        props: {
          endpoint: 'cuadras',
          resultKey: 'cuadras',
          title: 'Cuadras',
          defaultQuery: 'provincia=02&nombre=Corrientes&max=20&campos=completo',
          columns: [
            { key: 'id', label: 'ID', badge: true },
            { key: 'calle_nombre', label: 'Calle' },
            { key: 'altura_rango', label: 'Alturas', align: 'right' },
          ],
        },
      },
      'get-v2-establecimientos-educativos': {
        component: GeorefV2,
        props: {
          endpoint: 'establecimientos-educativos',
          resultKey: 'establecimientos_educativos',
          title: 'Establecimientos educativos',
          defaultQuery: 'provincia=02&max=20&campos=completo',
          columns: [
            { key: 'id', label: 'CUE', badge: true },
            { key: 'nombre', label: 'Establecimiento' },
            { key: 'gestion', label: 'Gestión', badge: true },
            { key: 'domicilio', label: 'Domicilio' },
            { key: 'provincia_nombre', label: 'Provincia' },
          ],
        },
      },
      'get-v2-instituciones-universitarias': {
        component: GeorefV2,
        props: {
          endpoint: 'instituciones-universitarias',
          resultKey: 'instituciones_universitarias',
          title: 'Instituciones universitarias',
          defaultQuery: 'universidad=Buenos Aires&max=20&campos=completo',
          columns: [
            { key: 'id', label: 'ID', badge: true },
            { key: 'universidad', label: 'Universidad' },
            { key: 'unidad_academica', label: 'Unidad académica' },
            { key: 'gestion', label: 'Gestión', badge: true },
            { key: 'provincia_nombre', label: 'Provincia' },
          ],
        },
      },
      'get-v2-establecimientos-cercanos': {
        component: GeorefV2,
        props: {
          endpoint: 'establecimientos-cercanos',
          resultKey: 'establecimientos_cercanos',
          title: 'Establecimientos cercanos al Obelisco',
          defaultQuery: 'lat=-34.6037&lon=-58.3816&distancia=1500&max=20&campos=completo',
          columns: [
            { key: 'nombre', label: 'Establecimiento' },
            { key: 'tipo_establecimiento', label: 'Tipo', badge: true },
            { key: 'domicilio', label: 'Domicilio' },
            { key: 'distancia_m', label: 'Distancia', align: 'right' },
          ],
        },
      },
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
      validate: asyncEntry(() => import('~/components/sites/series-tiempo/ValidateExamples.vue')),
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
      postContact: asyncEntry(() => import('~/components/sites/data912/ContactExamples.vue')),
    },
  },

  iol: {
    examples: {
      HealthCheck_Check: { component: IolExplorer, props: { kind: 'health' } },
      Token_Token: { component: IolExplorer, props: { kind: 'token' } },
      MiCuenta_Portafolio: { component: IolExplorer, props: { kind: 'portafolio' } },
      MiCuenta_EstadoCuenta: { component: IolExplorer, props: { kind: 'estadoCuenta' } },
      MiCuenta_Operaciones: { component: IolExplorer, props: { kind: 'operaciones' } },
      MiCuenta_Operacion: { component: IolExplorer, props: { kind: 'operacionDetalle' } },
      MiCuenta_Cancelar: { component: IolExplorer, props: { kind: 'operacionCancelar' } },
      Operar_Comprar: { component: IolExplorer, props: { kind: 'comprar' } },
      Operar_Vender: { component: IolExplorer, props: { kind: 'vender' } },
      Titulos_Titulos: { component: IolExplorer, props: { kind: 'titulo' } },
      Titulos_Opciones: { component: IolExplorer, props: { kind: 'opciones' } },
      Titulos_InstrumentosPorPais: { component: IolExplorer, props: { kind: 'instrumentos' } },
      Titulos_PanelCotizaciones: { component: IolExplorer, props: { kind: 'panelCotizaciones' } },
      Titulos_PanelesPorInstrumento: { component: IolExplorer, props: { kind: 'paneles' } },
      Titulos_Cotizacion: { component: IolExplorer, props: { kind: 'cotizacion' } },
      Titulos_CotizacionSerieHistorica: { component: IolExplorer, props: { kind: 'serieHistorica' } },
    },
  },

  'smn.argentina': {
    examples: {
      'get-smn-weather': asyncEntry(() => import('~/components/sites/smn/SmnWeatherExamples.vue')),
      'get-smn-forecast': asyncEntry(() => import('~/components/sites/smn/SmnForecastExamples.vue')),
    },
  },

  'usig.buenosaires': {
    examples: {
      'get-usig-normalizar': asyncEntry(() => import('~/components/sites/usig/UsigNormalizarExamples.vue')),
      'get-usig-datos-utiles': asyncEntry(() => import('~/components/sites/usig/UsigDatosUtilesExamples.vue')),
    },
  },

  'datos.argentina': {
    examples: {
      'get-datos-package-search': asyncEntry(() => import('~/components/sites/datos-argentina/DatosSearchExamples.vue')),
      'get-datos-organization-list': {
        component: DatosCatalogo,
        props: { action: 'organization_list', title: 'Organismos publicadores en datos.gob.ar' },
      },
      'get-datos-group-list': {
        component: DatosCatalogo,
        props: { action: 'group_list', title: 'Temáticas oficiales de datos.gob.ar' },
      },
    },
  },

  'transporte.buenosaires': {
    examples: {
      'get-transporte-colectivos-simple': {
        component: TransporteBaExplorer,
        props: { endpoint: '/colectivos/vehiclePositionsSimple', title: 'Posiciones de Colectivos' },
      },
      'get-transporte-colectivos-gtfs': {
        component: TransporteBaExplorer,
        props: { endpoint: '/colectivos/vehiclePositions', title: 'Colectivos GTFS-RT', extraQuery: 'json=1' },
      },
      'get-transporte-subtes-forecast': {
        component: TransporteBaExplorer,
        props: { endpoint: '/subtes/forecastGTFS', title: 'Pronóstico de Subtes', extraQuery: 'json=1' },
      },
      'get-transporte-ecobici-stations': {
        component: TransporteBaExplorer,
        props: { endpoint: '/ecobici/gbfs/stationInformation', title: 'Estaciones Ecobici' },
      },
      'get-transporte-ecobici-status': {
        component: TransporteBaExplorer,
        props: { endpoint: '/ecobici/gbfs/stationStatus', title: 'Disponibilidad Ecobici' },
      },
      'get-transporte-ecobici-system': {
        component: TransporteBaExplorer,
        props: { endpoint: '/ecobici/gbfs/systemInformation', title: 'Sistema Ecobici' },
      },
      'get-transporte-transito-cortes': {
        component: TransporteBaExplorer,
        props: { endpoint: '/transito/v1/cortes', title: 'Cortes de Tránsito' },
      },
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
