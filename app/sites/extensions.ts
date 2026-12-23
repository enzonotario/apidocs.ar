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
const IndicadoresCambiariosArbol = defineAsyncComponent(() => import('~/components/sites/indicadores-cambiarios/ArbolPeriodoExamples.vue'))
const CiudadCatalogo = defineAsyncComponent(() => import('~/components/sites/buenosaires-data/BuenosairesCatalogoExamples.vue'))
const ArcgisFeature = defineAsyncComponent(() => import('~/components/sites/provincias/ArcgisFeatureExamples.vue'))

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

  'indicadores-cambiarios.bcra': {
    examples: {
      'get-balance': { component: IndicadoresCambiariosArbol, props: { endpoint: 'balance', title: 'Balance Cambiario' } },
      'get-concepto': asyncEntry(() => import('~/components/sites/indicadores-cambiarios/ConceptoExamples.vue')),
      'get-mercado': { component: IndicadoresCambiariosArbol, props: { endpoint: 'mercado', title: 'Mercado de Cambios' } },
      'get-sectores': { component: IndicadoresCambiariosArbol, props: { endpoint: 'sectores', title: 'Mercado de Cambios por sector' } },
      'get-sectores-maestro': asyncEntry(() => import('~/components/sites/indicadores-cambiarios/SectoresMaestroExamples.vue')),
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

  'smn.argentina': {
    examples: {
      'get-smn-weather': asyncEntry(() => import('~/components/sites/smn/SmnWeatherExamples.vue')),
      'get-smn-forecast': asyncEntry(() => import('~/components/sites/smn/SmnForecastExamples.vue')),
    },
  },

  cammesa: {
    examples: {
      'get-cammesa-regiones': {
        component: defineAsyncComponent(() => import('~/components/sites/cammesa/CammesaCatalogoExamples.vue')),
        props: { kind: 'regiones' },
      },
      'get-cammesa-demanda': {
        component: defineAsyncComponent(() => import('~/components/sites/cammesa/CammesaDemandaExamples.vue')),
        props: { mode: 'hoy' },
      },
      'get-cammesa-demanda-fecha': {
        component: defineAsyncComponent(() => import('~/components/sites/cammesa/CammesaDemandaExamples.vue')),
        props: { mode: 'fecha' },
      },
      'get-cammesa-generacion': {
        component: defineAsyncComponent(() => import('~/components/sites/cammesa/CammesaGeneracionExamples.vue')),
        props: { mode: 'serie' },
      },
      'get-cammesa-participacion': {
        component: defineAsyncComponent(() => import('~/components/sites/cammesa/CammesaGeneracionExamples.vue')),
        props: { mode: 'ultimo' },
      },
      'get-cammesa-corredores': asyncEntry(() => import('~/components/sites/cammesa/CammesaCorredoresExamples.vue')),
      'get-cammesa-agentes': {
        component: defineAsyncComponent(() => import('~/components/sites/cammesa/CammesaCatalogoExamples.vue')),
        props: { kind: 'agentes' },
      },
      'get-cammesa-estaciones': {
        component: defineAsyncComponent(() => import('~/components/sites/cammesa/CammesaCatalogoExamples.vue')),
        props: { kind: 'estaciones' },
      },
      'get-cammesa-tensiones': {
        component: defineAsyncComponent(() => import('~/components/sites/cammesa/CammesaCatalogoExamples.vue')),
        props: { kind: 'tensiones' },
      },
      'get-cammesa-embalses': {
        component: defineAsyncComponent(() => import('~/components/sites/cammesa/CammesaCatalogoExamples.vue')),
        props: { kind: 'embalses' },
      },
      'get-cammesa-feriados': {
        component: defineAsyncComponent(() => import('~/components/sites/cammesa/CammesaCatalogoExamples.vue')),
        props: { kind: 'feriados' },
      },
      'get-cammesa-dias-habiles': {
        component: defineAsyncComponent(() => import('~/components/sites/cammesa/CammesaCatalogoExamples.vue')),
        props: { kind: 'habiles' },
      },
      'get-cammesa-es-feriado': {
        component: defineAsyncComponent(() => import('~/components/sites/cammesa/CammesaCatalogoExamples.vue')),
        props: { kind: 'es-feriado' },
      },
      'get-cammesa-es-habil': {
        component: defineAsyncComponent(() => import('~/components/sites/cammesa/CammesaCatalogoExamples.vue')),
        props: { kind: 'es-habil' },
      },
    },
  },

  'usig.buenosaires': {
    examples: {
      'get-usig-normalizar': asyncEntry(() => import('~/components/sites/usig/UsigNormalizarExamples.vue')),
      'get-usig-datos-utiles': asyncEntry(() => import('~/components/sites/usig/UsigDatosUtilesExamples.vue')),
    },
  },

  'data.buenosaires': {
    examples: {
      'get-ciudad-package-search': asyncEntry(() => import('~/components/sites/buenosaires-data/BuenosairesSearchExamples.vue')),
      'get-ciudad-organization-list': {
        component: CiudadCatalogo,
        props: { action: 'organization_list', title: 'Organismos publicadores de la Ciudad' },
      },
      'get-ciudad-group-list': {
        component: CiudadCatalogo,
        props: { action: 'group_list', title: 'Temáticas del portal de la Ciudad' },
      },
    },
  },

  'ide-mendoza': {
    examples: {
      'get-mza-efectores-salud': {
        component: ArcgisFeature,
        props: {
          endpointUrl: 'https://ide.mendoza.gov.ar/server/rest/services/Hosted/Efectores_de_salud/FeatureServer/0/query',
          title: 'Efectores de salud de Mendoza',
          titleField: 'nombre',
          subtitleField: 'direccion',
          badgeField: 'tipo',
          defaultCenter: [-32.89, -68.84],
          defaultZoom: 8,
          presets: [
            { label: 'Todos (40)', where: '1=1' },
            { label: 'Las Heras', where: "departamen='LAS HERAS'" },
            { label: 'Guaymallén', where: "departamen='GUAYMALLEN'" },
            { label: 'San Rafael', where: "departamen='SAN RAFAEL'" },
          ],
          columns: [
            { key: 'nombre', label: 'Nombre' },
            { key: 'tipo', label: 'Tipo', badge: true },
            { key: 'departamen', label: 'Departamento', badge: true },
            { key: 'distrito', label: 'Distrito' },
            { key: 'direccion', label: 'Dirección' },
          ],
        },
      },
      'get-mza-establecimientos-educativos': {
        component: ArcgisFeature,
        props: {
          endpointUrl: 'https://ide.mendoza.gov.ar/server/rest/services/Hosted/Establecimientos_Educativos_2025/FeatureServer/0/query',
          title: 'Establecimientos educativos de Mendoza (2025)',
          titleField: 'escnom',
          subtitleField: 'escdom',
          badgeField: 'kml_folder',
          defaultCenter: [-32.89, -68.84],
          defaultZoom: 9,
          presets: [
            { label: 'Primeros 40', where: '1=1' },
            { label: 'Escuelas', where: "kml_folder='ESCUELAS'" },
          ],
          columns: [
            { key: 'escnom', label: 'Establecimiento' },
            { key: 'kml_folder', label: 'Categoría', badge: true },
            { key: 'escanexo', label: 'Anexo', badge: true },
            { key: 'escdom', label: 'Domicilio' },
          ],
        },
      },
      'get-mza-transporte-paradas': {
        component: ArcgisFeature,
        props: {
          endpointUrl: 'https://ide.mendoza.gov.ar/server/rest/services/Hosted/Transporte/FeatureServer/0/query',
          title: 'Paradas de transporte de Mendoza',
          titleField: 'descripci',
          subtitleField: 'vereda',
          badgeField: 'servicio',
          defaultCenter: [-33.5, -68.6],
          defaultZoom: 7,
          presets: [
            { label: 'Primeras 40', where: '1=1' },
            { label: 'Servicio 511H', where: "servicio='511H'" },
          ],
          columns: [
            { key: 'código', label: 'Código', badge: true },
            { key: 'servicio', label: 'Servicio', badge: true },
            { key: 'descripci', label: 'Descripción' },
            { key: 'vereda', label: 'Vereda' },
          ],
        },
      },
      'get-mza-departamentos': {
        component: ArcgisFeature,
        props: {
          endpointUrl: 'https://ide.mendoza.gov.ar/server/rest/services/Hosted/Departamentos_Mendoza/FeatureServer/0/query',
          title: 'Departamentos de Mendoza',
          titleField: 'departamen',
          badgeField: 'codigo_dep',
          defaultLimit: 25,
          defaultCenter: [-34.6, -68.5],
          defaultZoom: 6,
          columns: [
            { key: 'codigo_dep', label: 'Código', badge: true },
            { key: 'departamen', label: 'Departamento' },
          ],
        },
      },
    },
  },

  'ide-rionegro': {
    examples: {
      'get-rn-departamentos': {
        component: ArcgisFeature,
        props: {
          endpointUrl: 'https://mapasagencia.rionegro.gov.ar/server/rest/services/Hosted/DEPARTAMENTOS_POLITICOS/FeatureServer/0/query',
          title: 'Departamentos políticos de Río Negro',
          titleField: 'fna',
          badgeField: 'cde',
          defaultLimit: 25,
          defaultCenter: [-40.4, -67.2],
          defaultZoom: 6,
          columns: [
            { key: 'cde', label: 'Código', badge: true },
            { key: 'nam', label: 'Nombre' },
            { key: 'fna', label: 'Denominación completa' },
            { key: 'sag', label: 'Fuente', badge: true },
          ],
        },
      },
      'get-rn-ejidos-urbanos': {
        component: ArcgisFeature,
        props: {
          endpointUrl: 'https://mapasagencia.rionegro.gov.ar/server/rest/services/Hosted/EJIDOS_URBANOS/FeatureServer/0/query',
          title: 'Ejidos urbanos de Río Negro',
          titleField: 'fna',
          badgeField: 'cmu',
          defaultLimit: 50,
          defaultCenter: [-40.4, -67.2],
          defaultZoom: 6,
          presets: [
            { label: 'Todos', where: '1=1' },
            { label: 'Bariloche', where: "nam LIKE '%BARILOCHE%'" },
            { label: 'Cipolletti', where: "nam LIKE '%CIPOLLETTI%'" },
            { label: 'Viedma', where: "nam LIKE '%VIEDMA%'" },
          ],
          columns: [
            { key: 'cmu', label: 'Código', badge: true },
            { key: 'nam', label: 'Municipio' },
            { key: 'fna', label: 'Denominación' },
          ],
        },
      },
      'get-rn-secciones-catastrales': {
        component: ArcgisFeature,
        props: {
          endpointUrl: 'https://mapasagencia.rionegro.gov.ar/server/rest/services/Hosted/SECCIONES_CATASTRALES/FeatureServer/0/query',
          title: 'Secciones catastrales de Río Negro',
          titleField: 'sec_nom',
          badgeField: 'dep_cat',
          defaultLimit: 30,
          defaultCenter: [-39.5, -67.5],
          defaultZoom: 6,
          presets: [
            { label: 'Primeras 30', where: '1=1' },
            { label: 'Depto catastral 01', where: "dep_cat='01'" },
            { label: 'Depto catastral 04', where: "dep_cat='04'" },
          ],
          columns: [
            { key: 'sec_nom', label: 'Sección', badge: true },
            { key: 'dep_cat', label: 'Depto', badge: true },
            { key: 'cir_cat', label: 'Circunscripción' },
            { key: 'sec_cat', label: 'Código sección' },
          ],
        },
      },
      'get-rn-parcelario': {
        component: ArcgisFeature,
        props: {
          endpointUrl: 'https://mapasagencia.rionegro.gov.ar/server/rest/services/Hosted/PARCELARIO/FeatureServer/0/query',
          title: 'Parcelario de Río Negro',
          titleField: 'cca',
          badgeField: 'tpa',
          defaultWhere: "tpa='URBANO'",
          defaultLimit: 25,
          defaultCenter: [-39.03, -67.84],
          defaultZoom: 12,
          presets: [
            { label: 'Urbanas', where: "tpa='URBANO'" },
            { label: 'Rurales', where: "tpa='RURAL'" },
          ],
          columns: [
            { key: 'cca', label: 'Nomenclatura', badge: true },
            { key: 'tpa', label: 'Tipo', badge: true },
            { key: 'ara', label: 'Superficie', align: 'right' },
            { key: 'und_ara', label: 'Unidad' },
          ],
        },
      },
    },
  },

  'catastro-neuquen': {
    examples: {
      'get-nqn-departamentos': {
        component: ArcgisFeature,
        props: {
          endpointUrl: 'https://dpcatastro.neuquen.gov.ar/server/rest/services/Hosted/IDE_Departamentos/FeatureServer/0/query',
          title: 'Departamentos de Neuquén',
          titleField: 'dep_nombre',
          defaultLimit: 25,
          defaultCenter: [-38.9, -70.1],
          defaultZoom: 6,
          columns: [
            { key: 'objectid', label: 'ID', badge: true },
            { key: 'dep_nombre', label: 'Departamento' },
          ],
        },
      },
      'get-nqn-localidades': {
        component: ArcgisFeature,
        props: {
          endpointUrl: 'https://dpcatastro.neuquen.gov.ar/server/rest/services/EditFeatures/FeatureServer/16/query',
          title: 'Localidades de Neuquén',
          titleField: 'LCD_NOMBRE',
          badgeField: 'LCD_TIPO',
          defaultLimit: 60,
          defaultCenter: [-38.9, -70.1],
          defaultZoom: 6,
          presets: [
            { label: 'Primeras 60', where: '1=1' },
            { label: 'San Martín', where: "LCD_NOMBRE LIKE '%SAN MARTIN%'" },
            { label: 'Neuquén', where: "LCD_NOMBRE LIKE '%NEUQUEN%'" },
          ],
          columns: [
            { key: 'LCD_NOMBRE', label: 'Localidad' },
            { key: 'LCD_TIPO', label: 'Tipo', badge: true },
            { key: 'ID_CATA21', label: 'ID Catastral', align: 'right' },
          ],
        },
      },
      'get-nqn-ejidos': {
        component: ArcgisFeature,
        props: {
          endpointUrl: 'https://dpcatastro.neuquen.gov.ar/server/rest/services/EditFeatures/FeatureServer/17/query',
          title: 'Ejidos municipales de Neuquén',
          titleField: 'EJL_NOMBRE',
          subtitleField: 'EJL_NORMA_CREA',
          badgeField: 'EJL_CATEGORIA',
          defaultLimit: 50,
          defaultCenter: [-38.9, -70.1],
          defaultZoom: 6,
          presets: [
            { label: 'Todos', where: '1=1' },
            { label: 'Categoría 1', where: 'EJL_CATEGORIA=1' },
          ],
          columns: [
            { key: 'EJL_NOMBRE', label: 'Ejido' },
            { key: 'EJL_CATEGORIA', label: 'Categoría', badge: true },
            { key: 'EJL_NORMA_CREA', label: 'Norma de creación' },
          ],
        },
      },
      'get-nqn-barrios': {
        component: ArcgisFeature,
        props: {
          endpointUrl: 'https://dpcatastro.neuquen.gov.ar/server/rest/services/EditFeatures/FeatureServer/19/query',
          title: 'Barrios de Neuquén',
          titleField: 'BAR_NOMBRE',
          defaultLimit: 40,
          defaultCenter: [-38.95, -68.06],
          defaultZoom: 11,
          presets: [
            { label: 'Primeros 40', where: '1=1' },
            { label: 'Centro', where: "BAR_NOMBRE LIKE '%CENTRO%'" },
            { label: 'Río', where: "BAR_NOMBRE LIKE '%RIO%'" },
          ],
          columns: [
            { key: 'BAR_NOMBRE', label: 'Barrio' },
            { key: 'ID_CATA29', label: 'ID Catastral', badge: true },
            { key: 'RELA_CATA21', label: 'Localidad ID', align: 'right' },
          ],
        },
      },
      'get-nqn-parcelas': {
        component: ArcgisFeature,
        props: {
          endpointUrl: 'https://dpcatastro.neuquen.gov.ar/server/rest/services/EditFeatures/FeatureServer/7/query',
          title: 'Parcelas catastrales de Neuquén',
          titleField: 'PAR_NOMENCLATURA',
          defaultWhere: 'PAR_NOMENCLATURA IS NOT NULL',
          defaultLimit: 25,
          defaultCenter: [-39.5, -70.5],
          defaultZoom: 7,
          columns: [
            { key: 'OBJECTID', label: 'ID', badge: true },
            { key: 'PAR_NOMENCLATURA', label: 'Nomenclatura', badge: true },
            { key: 'RELA_CATA23', label: 'Depto ID', align: 'right' },
          ],
        },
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
