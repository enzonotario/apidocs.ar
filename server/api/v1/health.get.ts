import { sites } from '~~/shared/sites/registry'

export default defineEventHandler((event) => {
  setResponseHeader(event, 'Content-Type', 'application/json; charset=utf-8')
  setResponseHeader(event, 'Cache-Control', 'public, max-age=60')
  setResponseHeader(event, 'Access-Control-Allow-Origin', '*')

  return {
    status: 'ok',
    service: 'apidocs.ar',
    sitesCount: sites.length,
  }
})
