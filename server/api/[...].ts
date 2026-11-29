import { buildJsonError } from '../utils/portalApi'

export default defineEventHandler((event) => {
  const path = event.path || '/api'
  setResponseStatus(event, 404)
  setResponseHeader(event, 'Content-Type', 'application/json; charset=utf-8')
  setResponseHeader(event, 'Access-Control-Allow-Origin', '*')

  return buildJsonError(
    'ENDPOINT_NOT_FOUND',
    404,
    `The API endpoint "${path}" does not exist.`,
    'Available endpoints: GET /api/v1/sites, GET /api/v1/sites/{subdomain}, GET /api/v1/health, and GET /openapi.json.',
    {
      sites: '/api/v1/sites',
      health: '/api/v1/health',
      openapi: '/openapi.json',
      llms: '/llms.txt',
    },
  )
})
