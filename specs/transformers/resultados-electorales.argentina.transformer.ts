export function transform(spec) {
  spec.info.description = 'API de Publicación de Resultados Electorales de Elecciones Nacionales, desde 2011. '
    + 'La especificación oficial indica que puede requerirse autenticación mediante token del tipo JWT, '
    + 'pero actualmente la API responde sin token.'

  Object.values(spec.paths).forEach((methods) => {
    Object.values(methods).forEach((operation) => {
      // Empty object makes auth optional: the API currently answers without a token.
      operation.security = [{}, { bearer_auth: ['read'] }]
    })
  })

  return spec
}
