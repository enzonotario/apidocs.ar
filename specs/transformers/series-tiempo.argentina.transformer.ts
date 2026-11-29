const INTRO_DESCRIPTION = `API de Series de Tiempo de la República Argentina.

Permite consultar, filtrar, agregar temporalmente, transformar y descargar en **JSON** o **CSV** series de tiempo económicas y estadísticas publicadas por organismos de la Administración Pública Nacional.

### Características principales
- **Hasta 40 series por consulta** en \`GET /series\` con filtros de fecha (\`start_date\`, \`end_date\`, \`last\`), agregación temporal (\`collapse\`, \`collapse_aggregation\`) y transformaciones (\`representation_mode\`).
- **Búsqueda full-text y facetada** en \`GET /search\` y listas de valores válidos en \`GET /search/{listas}\`.
- **Descarga de la base completa** en **CSV**, **XLSX**, **SQLite** y **DTA** (global o por catálogo) vía \`GET /dump/{filename}\`.
- **Validador para publicadores** vía \`POST /validate/\`.

### Cuotas de uso (por IP, sin autenticación)
| Ventana | Límite |
| --- | --- |
| Por segundo | 60 consultas |
| Por minuto | 2.000 consultas |
| Por hora | 40.000 consultas |
| Por día | 200.000 consultas |

### Licencias y enlaces oficiales
Los datos se disponibilizan bajo la licencia definida por cada organismo publicador (en general **CC BY 4.0**), consultable con \`metadata=full\` o en \`series-tiempo-metadatos.csv\`.

- [Documentación oficial](https://datosgobar.github.io/series-tiempo-ar-api/)
- [Código fuente en GitHub](https://github.com/datosgobar/series-tiempo-ar-api)
- Contacto: [datosargentina@sicyt.gob.ar](mailto:datosargentina@sicyt.gob.ar)`

export function transform(spec: Record<string, any>) {
  spec.info = {
    ...spec.info,
    title: 'API de Series de Tiempo (Argentina)',
    description: INTRO_DESCRIPTION,
  }

  const p = spec.paths ?? {}

  if (p['/series']?.get) {
    p['/series'].get.description = `Consulta una o varias series de tiempo (hasta **40 series simultáneas** separadas por coma en \`ids\`) con filtros de fechas, agregación temporal y transformaciones estadísticas.

### Sintaxis inline por serie individual
Además de los parámetros globales \`collapse_aggregation\` y \`representation_mode\`, se puede especificar agregación y/o transformación **por cada serie** usando \`:\`:

\`<id>:<funcion_agregacion>:<transformacion>\` *(siempre se aplica primero la agregación y luego la transformación)*

### Ejemplos útiles
- **IPC interanual en CSV**: \`GET /series?ids=101.1_I2NG_2016_M_22:percent_change_a_year_ago&format=csv\`
- **Tipo de cambio mensual (mín, prom, máx y cierre)**: \`GET /series?ids=168.1_T_CAMBIOR_D_0_0_26:min,168.1_T_CAMBIOR_D_0_0_26:avg,168.1_T_CAMBIOR_D_0_0_26:max,168.1_T_CAMBIOR_D_0_0_26:end_of_period&collapse=month\`
- **Variación porcentual mensual del cierre**: \`GET /series?ids=168.1_T_CAMBIOR_D_0_0_26:end_of_period:percent_change&collapse=month\`
- **Nivel + variación mensual + interanual juntas**: \`GET /series?ids=103.1_I2N_2016_M_15,103.1_I2N_2016_M_15:percent_change,103.1_I2N_2016_M_15:percent_change_a_year_ago&start_date=2016-01\`

### Modos de representación (\`representation_mode\`)
- \`value\` (default): valor original de la serie
- \`change\` / \`change_a_year_ago\`: diferencia absoluta vs período anterior / mismo período del año anterior
- \`percent_change\` / \`percent_change_a_year_ago\`: variación porcentual vs período anterior / interanual
- \`change_since_beginning_of_year\` / \`percent_change_since_beginning_of_year\`: acumulada desde inicio de año`
  }

  if (p['/search']?.get) {
    p['/search'].get.description = `Busca series de tiempo por texto libre (\`q\`) y filtros facetados sobre metadatos. Soporta hasta \`limit=1000\` resultados por página (\`start\` para paginar).

### Filtros disponibles y dónde obtener sus valores válidos
| Parámetro | Valores válidos | Ejemplo |
| --- | --- | --- |
| \`dataset_theme\` | \`GET /search/dataset_theme\` | \`Finanzas Públicas\` |
| \`units\` | \`GET /search/field_units\` | \`Millones de pesos\` |
| \`dataset_publisher_name\` | \`GET /search/dataset_publisher_name\` | \`Subsecretaría de Programación Macroeconómica.\` |
| \`dataset_source\` | \`GET /search/dataset_source\` | \`Ministerio de Hacienda\` |
| \`catalog_id\` | \`GET /search/catalog_id\` | \`sspm\` |

### Ejemplo
\`GET /search?q=ipc&catalog_id=sspm&limit=20\``
  }

  if (p['/search/{listas}']?.get) {
    p['/search/{listas}'].get.description = `Devuelve la lista completa de valores disponibles para usar como filtros en \`GET /search\`.

### Valores aceptados en \`{listas}\`
- \`dataset_theme\` — temas de los datasets
- \`field_units\` — unidades de medida (para filtrar \`units\` en \`/search\`)
- \`dataset_publisher_name\` — organismos publicadores
- \`dataset_source\` — fuentes de datos
- \`catalog_id\` — identificadores de catálogos (también útiles para \`GET /dump/{catalog_id}/{filename}\`)`
  }

  if (p['/dump/{filename}']?.get) {
    p['/dump/{filename}'].get.description = `Descarga la **base completa de series de tiempo** en un único archivo, en 4 formatos y 4 niveles de detalle (*Valores y metadatos*, *Sólo valores*, *Metadatos*, *Fuentes*).

### Archivos disponibles en \`{filename}\`
| Formato | Archivos |
| --- | --- |
| **CSV** | \`series-tiempo-csv.zip\`, \`series-tiempo-valores-csv.zip\`, \`series-tiempo-metadatos.csv\`, \`series-tiempo-fuentes.csv\` |
| **XLSX** | \`series-tiempo.xlsx\`, \`series-tiempo-valores.xlsx\`, \`series-tiempo-metadatos.xlsx\`, \`series-tiempo-fuentes.xlsx\` |
| **SQLite** | \`series-tiempo-sqlite.zip\` (contiene todos los paquetes como tablas) |
| **DTA (Stata)** | \`series-tiempo-valores-dta.zip\`, \`series-tiempo-metadatos.dta\`, \`series-tiempo-fuentes.dta\` |

### Ejemplo
\`GET /dump/series-tiempo-metadatos.csv\``
  }

  if (p['/dump/{catalog_id}/{filename}']?.get) {
    p['/dump/{catalog_id}/{filename}'].get.description = `Descarga los archivos de dump filtrados a un **catálogo de origen específico** (\`catalog_id\`).

Los identificadores de catálogos disponibles se consultan en \`GET /search/catalog_id\` (por ejemplo \`sspm\`, \`energia\`, \`salud\`, \`modernizacion\`).

### Ejemplo
\`GET /dump/sspm/series-tiempo-fuentes.xlsx\` — fuentes del catálogo de la Subsecretaría de Programación Macroeconómica.`
  }

  if (p['/validate/']?.post) {
    p['/validate/'].post.description = `Valida una distribución de series de tiempo de un catálogo antes de ser cargada en la API. Útil para organismos publicadores que necesitan verificar formato, fechas y campos requeridos.

### Parámetros
- \`catalog_url\` *(obligatorio)*: URL del catálogo (\`data.json\` o \`.xlsx\`).
- \`distribution_id\` *(obligatorio)*: \`identifier\` de la distribución a validar (ej. \`192.1\`).
- \`catalog_format\` *(opcional)*: fuerza \`json\` o \`xlsx\` (por defecto se infiere automáticamente).

### Ejemplo de respuesta
\`\`\`json
{
  "catalog_url": "http://infra.datos.gob.ar/catalog/sspm/data.json",
  "distribution_id": "192.1",
  "found_issues": 2,
  "detail": [
    "Datos inconsistentes en la distribución 192.1: ...",
    "Campo subtotal_agricola_60 faltante en la distribución 192.1"
  ]
}
\`\`\``
  }

  return spec
}
