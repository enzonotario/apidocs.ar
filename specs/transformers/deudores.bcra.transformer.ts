import { removeLetterFromVersion } from './utils/removeLetterFromVersion.ts'

export function transform(spec) {
  spec.info.version = removeLetterFromVersion(spec.info.version)

  Object.entries(spec.paths).forEach(([path, methods]) => {
    if (path === '/centraldedeudores/v1.0/Deudas/{Identificacion}') {
      if (methods.get) {
        methods.get.summary = 'Deudas por Identificación'
        methods.get.description = 'Obtener deudas de una persona por Identificación'
      }
    }

    if (path === '/centraldedeudores/v1.0/Deudas/Historicas/{Identificacion}') {
      if (methods.get) {
        methods.get.summary = 'Deudas históricas por Identificación'
        methods.get.description = 'Obtener deudas históricas de una persona por Identificación'
      }
    }

    if (path === '/centraldedeudores/v1.0/Deudas/ChequesRechazados/{Identificacion}') {
      if (methods.get) {
        methods.get.summary = 'Cheques rechazados por Identificación'
        methods.get.description = 'Obtener cheques rechazados de una persona por Identificación'
      }
    }
  })

  const chequeEntidad = spec.components?.schemas?.ChequeEntidad?.properties?.entidad
  if (chequeEntidad) {
    chequeEntidad.description = 'Valor numérico que informa el BCRA para agrupar los cheques por entidad. '
      + 'A diferencia del método Deudas, no incluye el nombre de la entidad. '
      + 'El BCRA no documenta si corresponde al código de entidad financiera.'
  }

  return spec
}
