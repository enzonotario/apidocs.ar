const INTRO_DESCRIPTION = `API del Servicio de Normalización de Datos Geográficos de Argentina (Georef).

Permite **normalizar** nombres de unidades territoriales y direcciones (por ejemplo, \`Sgo. del Estero\` → \`Santiago del Estero\`, ID \`86\`) y **enriquecer** conjuntos de datos con identificadores oficiales de INDEC, coordenadas y georreferenciación inversa.

### Versiones disponibles
- **v1 (\`/georef/api\`)**: jurisdicciones, localidades, calles, normalización de direcciones, ubicación inversa y descargas completas.
- **v2.0 (\`/georef/api/v2.0\`)**: agrega **aglomerados**, **fracciones censales**, **radios censales**, **gobiernos locales**, **cuadras**, **establecimientos educativos**, **instituciones universitarias** y **establecimientos cercanos** por coordenadas.

### Formatos y descargas
- Todos los endpoints \`GET\` (excepto \`/direcciones\` y \`/ubicacion\`) soportan \`formato=shp\` para descargar geometrías en **ESRI Shapefile** (\`.zip\` con \`.shp\`, \`.shx\`, \`.dbf\`, \`.prj\` en **WGS84 / EPSG:4326**, listo para QGIS).
- También existen descargas completas en \`.json\`, \`.csv\` y \`.geojson\` vía \`GET /{filename}\`.

### Autenticación (JWT) y condiciones de uso
- **Uso abierto**: no requiere autenticación para uso estándar (sujeto a cuotas por IP).
- **Token JWT (opcional)**: organismos de la APN que requieran cuotas mayores pueden solicitar un token a [datosargentina@sicyt.gob.ar](mailto:datosargentina@sicyt.gob.ar) y enviarlo en el header \`Authorization: Bearer <token>\`.
- **Licencia**: [Creative Commons Attribution 4.0 (CC BY 4.0)](https://creativecommons.org/licenses/by/4.0/deed.es) — apto para uso comercial.

### Enlaces oficiales
- [Documentación oficial de Georef](https://datosgobar.github.io/georef-ar-api/)
- [Código fuente en GitHub](https://github.com/datosgobar/georef-ar-api)
- [Guía de entidades interoperables](https://datosgobar.github.io/paquete-apertura-datos/guia-interoperables/)`

const COMMUNES_TABLE = `

### Comunas de CABA
Las comunas de la Ciudad Autónoma de Buenos Aires se consultan en este recurso (\`provincia=02\`). Según la [Resolución 55/2019 de INDEC](https://www.boletinoficial.gob.ar/detalleAviso/primera/203487/20190318), sus IDs oficiales son:

| ID | Nombre oficial | ID | Nombre oficial | ID | Nombre oficial |
| --- | --- | --- | --- | --- | --- |
| \`02007\` | Comuna 1 | \`02042\` | Comuna 6 | \`02077\` | Comuna 11 |
| \`02014\` | Comuna 2 | \`02049\` | Comuna 7 | \`02084\` | Comuna 12 |
| \`02021\` | Comuna 3 | \`02056\` | Comuna 8 | \`02091\` | Comuna 13 |
| \`02028\` | Comuna 4 | \`02063\` | Comuna 9 | \`02098\` | Comuna 14 |
| \`02035\` | Comuna 5 | \`02070\` | Comuna 10 | \`02105\` | Comuna 15 |

### Ejemplo de descarga de geometrías (Shapefile)
\`GET /departamentos?provincia=chaco&formato=shp&max=1000\` devuelve un archivo \`.zip\` en proyección **WGS84 (EPSG:4326)**.`

const PARAM_DEFS: Record<string, Record<string, any>> = {
  formato: {
    name: 'formato',
    in: 'query',
    description: 'Formato de respuesta (`json`, `csv`, `xml`, `geojson` o `shp` para ESRI Shapefile ZIP en WGS84).',
    schema: { type: 'string', enum: ['json', 'csv', 'xml', 'geojson', 'shp'], default: 'json' },
  },
  id: {
    name: 'id',
    in: 'query',
    description: 'Filtrar por uno o más IDs separados por coma.',
    schema: { type: 'string' },
  },
  nombre: {
    name: 'nombre',
    in: 'query',
    description: 'Filtrar por nombre (búsqueda aproximada por defecto; usar `exacto=true` para coincidencia exacta).',
    schema: { type: 'string' },
  },
  interseccion: {
    name: 'interseccion',
    in: 'query',
    description: 'Intersección geométrica con otra entidad en formato `<entidad>:<id>` (ej. `provincia:06`, `departamento:18105`, `municipio:141372`).',
    schema: { type: 'string' },
  },
  provincia: {
    name: 'provincia',
    in: 'query',
    description: 'Filtrar por ID o nombre de provincia (ej. `02`, `06`, `Córdoba`).',
    schema: { type: 'string' },
  },
  departamento: {
    name: 'departamento',
    in: 'query',
    description: 'Filtrar por ID o nombre de departamento o comuna (ej. `06270`, `Capital`).',
    schema: { type: 'string' },
  },
  fraccion_censal: {
    name: 'fraccion_censal',
    in: 'query',
    description: 'Filtrar por ID de fracción censal (ej. `9004203`).',
    schema: { type: 'string' },
  },
  localidad_censal: {
    name: 'localidad_censal',
    in: 'query',
    description: 'Filtrar por ID o nombre de localidad censal.',
    schema: { type: 'string' },
  },
  localidad: {
    name: 'localidad',
    in: 'query',
    description: 'Filtrar por ID o nombre de localidad.',
    schema: { type: 'string' },
  },
  calle: {
    name: 'calle',
    in: 'query',
    description: 'Filtrar por ID numérico de calle de 15 dígitos (ej. `020210100101185`). Para buscar por nombre de calle usá `nombre`.',
    schema: { type: 'string' },
  },
  altura: {
    name: 'altura',
    in: 'query',
    description: 'Filtrar por altura numérica de la cuadra (ej. `1050`).',
    schema: { type: 'integer' },
  },
  categoria: {
    name: 'categoria',
    in: 'query',
    description: 'Filtrar por categoría de la entidad.',
    schema: { type: 'string' },
  },
  gestion: {
    name: 'gestion',
    in: 'query',
    description: 'Tipo de gestión del establecimiento (`Estatal`, `Privado`, `Social/cooperativa`).',
    schema: { type: 'string' },
  },
  universidad: {
    name: 'universidad',
    in: 'query',
    description: 'Filtrar por nombre de la universidad (ej. `Universidad de Buenos Aires`).',
    schema: { type: 'string' },
  },
  lat: {
    name: 'lat',
    in: 'query',
    required: true,
    description: 'Latitud en grados decimales (WGS84), ej. `-34.6037`.',
    schema: { type: 'number', example: -34.6037 },
  },
  lon: {
    name: 'lon',
    in: 'query',
    required: true,
    description: 'Longitud en grados decimales (WGS84), ej. `-58.3816`.',
    schema: { type: 'number', example: -58.3816 },
  },
  tipo: {
    name: 'tipo',
    in: 'query',
    description: 'Filtrar por tipo de establecimiento (`establecimientos_educativos` o `instituciones_universitarias`).',
    schema: { type: 'string', enum: ['establecimientos_educativos', 'instituciones_universitarias'] },
  },
  distancia: {
    name: 'distancia',
    in: 'query',
    description: 'Radio máximo de búsqueda en metros alrededor del punto `(lat, lon)`.',
    schema: { type: 'number', example: 2000 },
  },
  orden: {
    name: 'orden',
    in: 'query',
    description: 'Campo por el cual ordenar los resultados (`id` o `nombre`).',
    schema: { type: 'string', enum: ['id', 'nombre'] },
  },
  aplanar: {
    name: 'aplanar',
    in: 'query',
    description: 'Si se incluye, aplana objetos anidados usando `_` (ej. `provincia_nombre`).',
    schema: { type: 'boolean' },
  },
  campos: {
    name: 'campos',
    in: 'query',
    description: 'Lista de campos a devolver separados por coma, o presets `basico`, `estandar`, `completo`.',
    schema: { type: 'string', example: 'completo' },
  },
  max: {
    name: 'max',
    in: 'query',
    description: 'Cantidad máxima de resultados a retornar (por defecto 10, máximo 5000).',
    schema: { type: 'integer', default: 10, maximum: 5000 },
  },
  inicio: {
    name: 'inicio',
    in: 'query',
    description: 'Desplazamiento inicial para paginación.',
    schema: { type: 'integer', default: 0 },
  },
  exacto: {
    name: 'exacto',
    in: 'query',
    description: 'Si es `true`, exige coincidencia exacta en los filtros de texto.',
    schema: { type: 'boolean' },
  },
}

function buildV2Endpoint(config: {
  operationId: string
  summary: string
  description: string
  tag: string
  params: string[]
  resultKey: string
  exampleItem: Record<string, any>
}) {
  return {
    get: {
      operationId: config.operationId,
      summary: config.summary,
      description: config.description,
      tags: [config.tag],
      parameters: config.params.map(name => PARAM_DEFS[name]),
      responses: {
        200: {
          description: 'Listado de resultados',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  cantidad: { type: 'integer' },
                  inicio: { type: 'integer' },
                  total: { type: 'integer' },
                  parametros: { type: 'object' },
                  [config.resultKey]: {
                    type: 'array',
                    items: { type: 'object' },
                  },
                },
              },
              example: {
                cantidad: 1,
                inicio: 0,
                total: 1,
                parametros: { max: 1, campos: 'completo' },
                [config.resultKey]: [config.exampleItem],
              },
            },
          },
        },
        400: {
          description: 'Parámetro inválido o faltante. La respuesta incluye `errores[].ayuda` con los parámetros aceptados.',
        },
      },
    },
  }
}

export function transform(spec: Record<string, any>) {
  spec.info = {
    ...spec.info,
    title: 'API Georef (Argentina)',
    version: 'v1 / v2.0',
    description: INTRO_DESCRIPTION,
  }

  spec.components = spec.components ?? {}
  spec.components.securitySchemes = {
    ...(spec.components.securitySchemes ?? {}),
    bearerAuth: {
      type: 'http',
      scheme: 'bearer',
      bearerFormat: 'JWT',
      description: 'Opcional. Token JWT otorgado por Datos Argentina para organismos con cuotas ampliadas.',
    },
  }

  // Enrich existing v1 endpoints with official guide context & examples
  const p = spec.paths ?? {}

  if (p['/provincias']?.get) {
    p['/provincias'].get.description = `Permite realizar búsquedas sobre el listado de provincias argentinas (24 jurisdicciones).

### Ejemplos útiles
- **Normalización de abreviaturas**: \`GET /provincias?nombre=Sgo.%20del%20Estero\` → \`Santiago del Estero\` (\`id: "86"\`).
- **Reducir payload**: \`GET /provincias?campos=id,nombre\`.
- **Descarga Shapefile**: \`GET /provincias?formato=shp\`.`
  }

  if (p['/departamentos']?.get) {
    p['/departamentos'].get.description = `Permite realizar búsquedas sobre el listado de departamentos, partidos (Buenos Aires) y comunas (CABA).${COMMUNES_TABLE}`
  }

  if (p['/municipios']?.get) {
    p['/municipios'].get.description = `Permite realizar búsquedas sobre el listado de municipios argentinos.

### Ejemplos útiles
- **Respuesta aplanada**: \`GET /municipios?provincia=tucuman&aplanar\`.
- **Intersección geométrica**: \`GET /municipios?interseccion=departamento:18105\` (devuelve los municipios que intersecan la geometría del departamento \`18105\`).`
  }

  if (p['/localidades-censales']?.get) {
    p['/localidades-censales'].get.description = `Permite realizar búsquedas sobre el listado de **localidades censales** definidas por **INDEC** para los censos nacionales.

> **Diferencia clave**: las *localidades censales* son unidades geoestadísticas de INDEC. Para parajes o nombres locales de la base BAHRA, ver \`/localidades\` (subconjunto curado) o \`/asentamientos\` (base completa de BAHRA).`
  }

  if (p['/localidades']?.get) {
    p['/localidades'].get.description = `Permite realizar búsquedas sobre el listado de **localidades** provenientes de un subconjunto curado de la base **BAHRA** (Base de Asentamientos Humanos de la República Argentina).

Todas las entidades de \`/localidades\` pertenecen a una *localidad censal* (\`/localidades-censales\`). Para la base completa de BAHRA incluyendo parajes y sitios edificados, ver \`/asentamientos\`.`
  }

  if (p['/asentamientos']?.get) {
    p['/asentamientos'].get.description = `Permite realizar búsquedas sobre la **enteridad de la base BAHRA** (localidades, parajes y sitios edificados).

Incluye todas las entidades de \`/localidades\` más asentamientos que opcionalmente pueden pertenecer a una localidad censal.`
  }

  if (p['/calles']?.get) {
    p['/calles'].get.description = `Permite buscar calles, avenidas y pasajes, filtrando por provincia, departamento, localidad censal o intersección geométrica.

### Ejemplo de descarga de geometrías (Shapefile)
\`GET /calles?interseccion=municipio:141372&formato=shp&max=1000\` descarga un \`.zip\` con todas las calles del municipio Alta Gracia en **WGS84 (EPSG:4326)**.`
  }

  if (p['/direcciones']?.get) {
    p['/direcciones'].get.description = `Normaliza y geocodifica una dirección postal argentina en texto libre. El parser extrae automáticamente **calle**, **altura**, **piso**, y **calles de cruce** (\`entre X y Y\`).

### Ejemplo complejo
\`GET /direcciones?direccion=Av.%20Santa%20Fe%20nro%20260%202ndo%20C,%20entre%20Santa%20Rosa%20y%20Col%C3%B3n&departamento=capital&provincia=cordoba\`

> Conviene acotar siempre por \`provincia\` y/o \`departamento\` para desambiguar calles repetidas en distintas jurisdicciones.`
  }

  if (p['/ubicacion']?.get) {
    p['/ubicacion'].get.description = `Realiza **georreferenciación inversa**: a partir de un par de coordenadas \`(lat, lon)\` en WGS84 devuelve la provincia, departamento y municipio que contienen el punto.

### Ejemplo
\`GET /ubicacion?lat=-27.2741&lon=-66.7529\` → Catamarca, Departamento Andalgalá.`
  }

  if (p['/{filename}']?.get) {
    p['/{filename}'].get.description = `Descarga la **base completa** de cualquier entidad geográfica sin paginación ni límites de resultados.

### Formatos disponibles
Agregar \`.json\`, \`.csv\` o \`.geojson\` al nombre del recurso (todos excepto \`ubicacion\`):
- \`GET /provincias.csv\`
- \`GET /calles.json\`
- \`GET /localidades.geojson\`

Para descargar geometrías en **ESRI Shapefile** (\`.zip\` con \`.shp/.shx/.dbf/.prj\` en WGS84 / EPSG:4326), usar el parámetro \`formato=shp\` en el endpoint \`GET\` del recurso deseado.`
  }

  // Add bulk-query note to all POST operations
  for (const pathItem of Object.values(p) as Record<string, any>[]) {
    if (pathItem?.post?.description) {
      pathItem.post.description = `${pathItem.post.description}\n\n> **Consultas por lotes**: permite enviar múltiples consultas en una sola petición HTTP \`POST\` (en lugar de cientos de \`GET\` secuenciales). Cada ítem del array acepta los mismos parámetros que el endpoint \`GET\` equivalente.`
    }
  }

  // Add the 8 live Georef v2.0 endpoints
  p['/v2.0/aglomerados'] = buildV2Endpoint({
    operationId: 'get-v2-aglomerados',
    summary: 'Aglomerados (v2.0)',
    description: 'Retorna el listado de **aglomerados urbanos** definidos por INDEC (API Georef v2.0).',
    tag: 'Georef v2.0 — Censales y Territorio',
    params: ['id', 'nombre', 'interseccion', 'orden', 'aplanar', 'campos', 'max', 'inicio', 'exacto', 'formato'],
    resultKey: 'aglomerados',
    exampleItem: {
      id: '1113',
      nombre: 'Domselaar - Barrio Parque Las Acacias',
      fuente: 'INDEC',
      centroide: { lat: -35.071025356, lon: -58.285127423 },
    },
  })

  p['/v2.0/fracciones-censales'] = buildV2Endpoint({
    operationId: 'get-v2-fracciones-censales',
    summary: 'Fracciones Censales (v2.0)',
    description: 'Retorna **fracciones censales** de INDEC filtrables por provincia, departamento o intersección geométrica (API Georef v2.0).',
    tag: 'Georef v2.0 — Censales y Territorio',
    params: ['id', 'provincia', 'departamento', 'interseccion', 'orden', 'aplanar', 'campos', 'max', 'inicio', 'exacto', 'formato'],
    resultKey: 'fracciones_censales',
    exampleItem: {
      id: '9004203',
      fuente: 'INDEC',
      provincia: { id: '90', nombre: 'Tucumán' },
      departamento: { id: '90042', nombre: 'Juan Bautista Alberdi' },
      centroide: { lat: -27.539322376, lon: -65.596756047 },
    },
  })

  p['/v2.0/radios-censales'] = buildV2Endpoint({
    operationId: 'get-v2-radios-censales',
    summary: 'Radios Censales (v2.0)',
    description: 'Retorna **radios censales** de INDEC filtrables por provincia, departamento, fracción censal o intersección geométrica (API Georef v2.0).',
    tag: 'Georef v2.0 — Censales y Territorio',
    params: ['id', 'provincia', 'departamento', 'fraccion_censal', 'interseccion', 'orden', 'aplanar', 'campos', 'max', 'inicio', 'exacto', 'formato'],
    resultKey: 'radios_censales',
    exampleItem: {
      id: '221402203',
      categoria: 'Mixto',
      fuente: 'INDEC',
      provincia: { id: '22', nombre: 'Chaco' },
      departamento: { id: '22140', nombre: 'San Fernando' },
      centroide: { lat: -27.65121747, lon: -58.962357395 },
    },
  })

  p['/v2.0/gobiernos-locales'] = buildV2Endpoint({
    operationId: 'get-v2-gobiernos-locales',
    summary: 'Gobiernos Locales (v2.0)',
    description: 'Retorna **gobiernos locales** (municipios, comunas, comisiones de fomento, etc.) con su categoría y provincia (API Georef v2.0).',
    tag: 'Georef v2.0 — Censales y Territorio',
    params: ['id', 'nombre', 'provincia', 'categoria', 'interseccion', 'orden', 'aplanar', 'campos', 'max', 'inicio', 'exacto', 'formato'],
    resultKey: 'gobiernos_locales',
    exampleItem: {
      id: '540504',
      nombre: 'San Pedro',
      nombre_completo: 'Municipio San Pedro',
      categoria: 'Municipio',
      fuente: 'DPE - INDEC',
      provincia: { id: '54', nombre: 'Misiones' },
      centroide: { lat: -26.710300045, lon: -53.943330341 },
    },
  })

  p['/v2.0/cuadras'] = buildV2Endpoint({
    operationId: 'get-v2-cuadras',
    summary: 'Cuadras (v2.0)',
    description: 'Retorna **cuadras** con rangos de altura izquierda/derecha por calle, altura, localidad, departamento o provincia (API Georef v2.0).',
    tag: 'Georef v2.0 — Censales y Territorio',
    params: ['id', 'calle', 'nombre', 'categoria', 'altura', 'localidad_censal', 'localidad', 'departamento', 'provincia', 'orden', 'aplanar', 'campos', 'max', 'inicio', 'exacto', 'formato'],
    resultKey: 'cuadras',
    exampleItem: {
      id: '3802106000074903599249',
      calle: { id: '380210600007490', nombre: 'ESTADOS UNIDOS' },
      altura: {
        inicio: { derecha: 1002, izquierda: 1001 },
        fin: { derecha: 1098, izquierda: 1059 },
      },
    },
  })

  p['/v2.0/establecimientos-educativos'] = buildV2Endpoint({
    operationId: 'get-v2-establecimientos-educativos',
    summary: 'Establecimientos Educativos (v2.0)',
    description: 'Retorna **establecimientos educativos** del Mapa Educativo Nacional (DIEE), filtrables por nombre, provincia, departamento, categoría y gestión (`Estatal`, `Privado`) (API Georef v2.0).',
    tag: 'Georef v2.0 — Educación',
    params: ['id', 'nombre', 'categoria', 'gestion', 'provincia', 'departamento', 'orden', 'aplanar', 'campos', 'max', 'inicio', 'exacto', 'formato'],
    resultKey: 'establecimientos_educativos',
    exampleItem: {
      id: '062068500',
      nombre: 'HUMANOS',
      domicilio: 'CHAMPAGNAT 4579',
      gestion: 'Privado',
      fuente: 'Mapa Educativo Nacional - DIEE',
      provincia: { id: '06', nombre: 'Buenos Aires' },
      departamento: { id: '06270', nombre: 'Ezeiza' },
      centroide: { lat: -34.888583139, lon: -58.509377125 },
    },
  })

  p['/v2.0/instituciones-universitarias'] = buildV2Endpoint({
    operationId: 'get-v2-instituciones-universitarias',
    summary: 'Instituciones Universitarias (v2.0)',
    description: 'Retorna **sedes e instituciones universitarias** de Argentina, filtrables por universidad, nombre, provincia, departamento y gestión (API Georef v2.0).',
    tag: 'Georef v2.0 — Educación',
    params: ['id', 'nombre', 'universidad', 'categoria', 'gestion', 'provincia', 'departamento', 'orden', 'aplanar', 'campos', 'max', 'inicio', 'exacto', 'formato'],
    resultKey: 'instituciones_universitarias',
    exampleItem: {
      id: '70600928',
      nombre: 'Centro Universitario Regional Lobos - Universidad de Buenos Aires',
      universidad: 'Universidad de Buenos Aires',
      unidad_academica: 'Centro Universitario Regional Lobos',
      niveles: 'Pregrado - Grado',
      gestion: 'Estatal',
      domicilio: 'Buenos Aires 541',
      localidad: 'Lobos',
      provincia: { id: '06', nombre: 'Buenos Aires' },
      departamento: { id: '06483', nombre: 'Lobos' },
      centroide: { lat: -35.1809247, lon: -59.0973812 },
    },
  })

  p['/v2.0/establecimientos-cercanos'] = buildV2Endpoint({
    operationId: 'get-v2-establecimientos-cercanos',
    summary: 'Establecimientos Cercanos (v2.0)',
    description: 'Busca **establecimientos educativos y/o universitarios cercanos** a un par de coordenadas `(lat, lon)` en WGS84, ordenados por distancia en metros (API Georef v2.0).',
    tag: 'Georef v2.0 — Educación',
    params: ['lat', 'lon', 'tipo', 'gestion', 'distancia', 'orden', 'aplanar', 'max', 'campos', 'formato'],
    resultKey: 'establecimientos_cercanos',
    exampleItem: {
      id: '020003300',
      nombre: 'INSTITUTO CONSTANZA RAMOS MEJIA DE BUNGE',
      tipo_establecimiento: 'establecimientos_educativos',
      domicilio: 'PARAGUAY 1252 RETIRO',
      distancia: 676.6,
      fuente: 'Mapa Educativo Nacional - DIEE',
      centroide: { lat: -34.598222699, lon: -58.384819723 },
    },
  })

  return spec
}
