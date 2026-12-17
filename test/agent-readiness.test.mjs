import assert from 'node:assert/strict'
import { execFileSync, spawn } from 'node:child_process'
import { existsSync } from 'node:fs'
import http from 'node:http'
import { dirname, join } from 'node:path'
import test, { after, before, describe } from 'node:test'
import { fileURLToPath } from 'node:url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const rootDir = join(__dirname, '..')

function request(port, path, { host = 'apidocs.ar', accept } = {}) {
  return new Promise((resolve, reject) => {
    const headers = { host }
    if (accept) headers.accept = accept
    const req = http.request(
      { hostname: '127.0.0.1', port, path, method: 'GET', headers },
      (res) => {
        const chunks = []
        res.on('data', c => chunks.push(Buffer.isBuffer(c) ? c : Buffer.from(c)))
        res.on('end', () => {
          resolve({
            status: res.statusCode ?? 0,
            headers: res.headers,
            body: Buffer.concat(chunks).toString('utf8'),
          })
        })
      },
    )
    req.on('error', reject)
    req.end()
  })
}

async function waitUntilReady(port, path = '/healthz') {
  for (let i = 0; i < 60; i++) {
    try {
      const res = await request(port, path)
      if (res.status > 0) return
    }
    catch {}
    await new Promise(r => setTimeout(r, 150))
  }
  throw new Error(`Server on port ${port} did not become ready`)
}

function hasDocker() {
  try {
    execFileSync('docker', ['info'], { stdio: 'ignore' })
    return true
  }
  catch {
    return false
  }
}

describe('Nitro server agent readiness', () => {
  const port = 4291
  let srv

  before(async () => {
    const entry = join(rootDir, '.output', 'server', 'index.mjs')
    assert.ok(existsSync(entry), 'Missing .output/server/index.mjs — run pnpm generate first')

    srv = spawn('node', [entry], {
      env: {
        ...process.env,
        NITRO_HOST: '127.0.0.1',
        NITRO_PORT: String(port),
        NUXT_PUBLIC_ROOT_DOMAIN: 'apidocs.ar',
      },
      stdio: 'ignore',
    })
    await waitUntilReady(port, '/api/v1/health')
  })

  after(() => {
    srv?.kill('SIGTERM')
  })

  test('GET / with Accept: text/markdown returns Markdown and Vary: Accept', async () => {
    const res = await request(port, '/', { accept: 'text/markdown' })
    assert.equal(res.status, 200)
    assert.match(String(res.headers['content-type']), /text\/markdown/i)
    assert.match(String(res.headers.vary), /accept/i)
    assert.match(res.body, /^# apidocs\.ar/m)
    assert.match(res.body, /\/llms\.txt/)
  })

  test('GET / with Accept: text/html returns HTML and Vary: Accept', async () => {
    const res = await request(port, '/', { accept: 'text/html' })
    assert.equal(res.status, 200)
    assert.match(String(res.headers['content-type']), /text\/html/i)
    assert.match(String(res.headers.vary), /accept/i)
    assert.match(res.body, /<html/i)
  })

  test('GET /api/v1/health returns 200 JSON', async () => {
    const res = await request(port, '/api/v1/health')
    assert.equal(res.status, 200)
    assert.match(String(res.headers['content-type']), /application\/json/i)
    const data = JSON.parse(res.body)
    assert.equal(data.status, 'ok')
    assert.ok(data.sitesCount >= 12)
  })

  test('GET /api/v1/sites returns catalog JSON with all documented APIs', async () => {
    const res = await request(port, '/api/v1/sites')
    assert.equal(res.status, 200)
    const data = JSON.parse(res.body)
    assert.equal(data.service, 'apidocs.ar')
    assert.ok(Array.isArray(data.sites) && data.sites.length >= 12)
    const data912 = data.sites.find(s => s.id === 'data912')
    assert.ok(data912)
    assert.equal(data912.openapiUrl, 'https://data912.apidocs.ar/openapi.json')
    assert.equal(data912.llmsUrl, 'https://data912.apidocs.ar/llms.txt')

    const iol = data.sites.find(s => s.id === 'iol')
    assert.ok(iol)
    assert.equal(iol.external, true)
    assert.equal(iol.url, 'https://api.iolinversiones.com/')
    assert.equal(iol.openapiUrl, 'https://api.iolinversiones.com/openapi.json')
    assert.equal(iol.llmsUrl, 'https://api.iolinversiones.com/llms.txt')
  })

  test('iol.apidocs.ar redirects pages home and machine files to the official docs', async () => {
    for (const path of ['/', '/operations/Token_Token', '/api/spec']) {
      const res = await request(port, path, { host: 'iol.apidocs.ar' })
      assert.equal(res.status, 301, path)
      assert.equal(res.headers.location, 'https://api.iolinversiones.com/')
    }

    const spec = await request(port, '/openapi.json', { host: 'iol.apidocs.ar' })
    assert.equal(spec.status, 301)
    assert.equal(spec.headers.location, 'https://api.iolinversiones.com/openapi.json')

    for (const path of ['/llms.txt', '/llms-full.txt', '/index.md']) {
      const res = await request(port, path, { host: 'iol.apidocs.ar' })
      assert.equal(res.status, 301, path)
      assert.equal(res.headers.location, 'https://api.iolinversiones.com/llms.txt')
    }
  })

  test('GET /api/v1/sites/data912 returns site detail with operations', async () => {
    const res = await request(port, '/api/v1/sites/data912')
    assert.equal(res.status, 200)
    const data = JSON.parse(res.body)
    assert.equal(data.id, 'data912')
    assert.ok(data.operationsCount > 0)
    assert.ok(data.operations.some(op => op.operationId === 'getLiveMep'))
  })

  test('GET /api/v1/sites/nonexistent returns 404 structured JSON error', async () => {
    const res = await request(port, '/api/v1/sites/nonexistent')
    assert.equal(res.status, 404)
    assert.match(String(res.headers['content-type']), /application\/json/i)
    const data = JSON.parse(res.body)
    assert.equal(data.error.code, 'SITE_NOT_FOUND')
    assert.equal(data.error.status, 404)
    assert.ok(data.error.message.length > 10)
    assert.ok(data.error.hint.length > 10)
  })

  test('GET /api/unknown-endpoint returns 404 structured JSON error', async () => {
    const res = await request(port, '/api/unknown-endpoint')
    assert.equal(res.status, 404)
    assert.match(String(res.headers['content-type']), /application\/json/i)
    const data = JSON.parse(res.body)
    assert.equal(data.error.code, 'ENDPOINT_NOT_FOUND')
    assert.ok(data.error.hint.includes('/api/v1/sites'))
  })

  test('GET /openapi.json on portal returns OpenAPI 3.1.0 spec', async () => {
    const res = await request(port, '/openapi.json')
    assert.equal(res.status, 200)
    assert.match(String(res.headers['content-type']), /application\/json/i)
    const spec = JSON.parse(res.body)
    assert.equal(spec.openapi, '3.1.0')
    assert.ok(spec.paths['/api/v1/sites'])
    assert.ok(spec.paths['/api/v1/sites/{subdomain}'])
    assert.ok(spec.paths['/api/v1/health'])
  })

  test('GET /llms.txt, /robots.txt, /sitemap.xml return valid machine-readable files', async () => {
    const llms = await request(port, '/llms.txt')
    assert.equal(llms.status, 200)
    assert.match(llms.body, /\/api\/v1\/sites/)
    assert.match(llms.body, /https:\/\/github\.com\/enzonotario\/apidocs\.ar/)

    const robots = await request(port, '/robots.txt')
    assert.equal(robots.status, 200)
    assert.match(robots.body, /Sitemap: https:\/\/apidocs\.ar\/sitemap\.xml/)

    const sitemap = await request(port, '/sitemap.xml')
    assert.equal(sitemap.status, 200)
    assert.match(sitemap.body, /<urlset/)
    assert.match(sitemap.body, /https:\/\/data912\.apidocs\.ar\//)
  })
})

describe('Nginx production config & static bundle agent readiness', { skip: !hasDocker() }, () => {
  const port = 4292
  const containerName = `apidocs-nginx-test-${process.pid}`

  before(async () => {
    assert.ok(existsSync(join(rootDir, 'dist-static', 'sites', 'portal', 'index.html')), 'Missing dist-static — run pnpm generate first')

    execFileSync('docker', [
      'run',
      '-d',
      '--rm',
      '--name',
      containerName,
      '-p',
      `127.0.0.1:${port}:80`,
      '-v',
      `${join(rootDir, 'docker', 'nginx.conf')}:/etc/nginx/conf.d/default.conf:ro`,
      '-v',
      `${join(rootDir, 'dist-static', 'shared')}:/srv/shared:ro`,
      '-v',
      `${join(rootDir, 'dist-static', 'sites')}:/srv/sites:ro`,
      'nginx:1.27-alpine',
    ], { stdio: 'ignore' })

    await waitUntilReady(port, '/healthz')
  })

  after(() => {
    try {
      execFileSync('docker', ['stop', containerName], { stdio: 'ignore' })
    }
    catch {}
  })

  test('Homepage Markdown negotiation: Accept: text/markdown returns 200 Markdown + Vary: Accept', async () => {
    const res = await request(port, '/', { host: 'apidocs.ar', accept: 'text/markdown' })
    assert.equal(res.status, 200)
    assert.match(String(res.headers['content-type']), /text\/markdown/i)
    assert.match(String(res.headers.vary), /accept/i)
    assert.match(res.body, /^# apidocs\.ar/m)
  })

  test('Homepage HTML negotiation: Accept: text/html returns 200 HTML + Vary: Accept', async () => {
    const res = await request(port, '/', { host: 'apidocs.ar', accept: 'text/html' })
    assert.equal(res.status, 200)
    assert.match(String(res.headers['content-type']), /text\/html/i)
    assert.match(String(res.headers.vary), /accept/i)
    assert.match(res.body, /<!DOCTYPE html>/i)
  })

  test('Subdomain Markdown negotiation on / and /operations/getLiveMep', async () => {
    const home = await request(port, '/', { host: 'data912.apidocs.ar', accept: 'text/markdown' })
    assert.equal(home.status, 200)
    assert.match(String(home.headers['content-type']), /text\/markdown/i)
    assert.match(String(home.headers.vary), /accept/i)
    assert.match(home.body, /^# Data912/m)

    const op = await request(port, '/operations/getLiveMep', { host: 'data912.apidocs.ar', accept: 'text/markdown' })
    assert.equal(op.status, 200)
    assert.match(String(op.headers['content-type']), /text\/markdown/i)
    assert.match(op.body, /GET \/live\/mep/)
  })

  test('Agent-friendly 404: Accept: text/markdown on nonexistent path returns 404 Markdown with links', async () => {
    const res = await request(port, '/__ora-404-probe-test', { host: 'apidocs.ar', accept: 'text/markdown' })
    assert.equal(res.status, 404)
    assert.match(String(res.headers['content-type']), /text\/markdown/i)
    assert.match(String(res.headers.vary), /accept/i)
    assert.ok(res.body.length >= 20)
    assert.match(res.body, /\/llms\.txt/)
    assert.doesNotMatch(res.body, /\\n/)
  })

  test('HTML 404 renders full Nuxt app for unknown paths and removed subdomains (e.g. cultura.argentina)', async () => {
    for (const [host, path] of [
      ['apidocs.ar', '/ruta-que-no-existe'],
      ['cultura.argentina.apidocs.ar', '/'],
      ['desconocido.apidocs.ar', '/operations/foo'],
    ]) {
      const res = await request(port, path, { host, accept: 'text/html' })
      assert.equal(res.status, 404, `Expected 404 for ${host}${path}`)
      assert.match(String(res.headers['content-type']), /text\/html/i)
      assert.match(res.body, /id="__nuxt"/i)
      assert.match(res.body, /Error 404/)
    }
  })

  test('JSON error responses: nonexistent /api/* and Accept: application/json 404s return structured JSON', async () => {
    const api404 = await request(port, '/api/v1/sites/does-not-exist', { host: 'apidocs.ar' })
    assert.equal(api404.status, 404)
    assert.match(String(api404.headers['content-type']), /application\/json/i)
    const parsed = JSON.parse(api404.body)
    assert.equal(parsed.error.status, 404)
    assert.ok(parsed.error.code)
    assert.ok(parsed.error.message)
    assert.ok(parsed.error.hint)

    const unknownApi = await request(port, '/api/does-not-exist', { host: 'apidocs.ar' })
    assert.equal(unknownApi.status, 404)
    assert.match(String(unknownApi.headers['content-type']), /application\/json/i)
    assert.equal(JSON.parse(unknownApi.body).error.code, 'NOT_FOUND')

    const jsonAccept404 = await request(port, '/does-not-exist', { host: 'apidocs.ar', accept: 'application/json' })
    assert.equal(jsonAccept404.status, 404)
    assert.match(String(jsonAccept404.headers['content-type']), /application\/json/i)
    assert.equal(JSON.parse(jsonAccept404.body).error.code, 'NOT_FOUND')
  })

  test('iol.apidocs.ar redirects to the official docs', async () => {
    const home = await request(port, '/operations/MiCuenta_Portafolio', { host: 'iol.apidocs.ar' })
    assert.equal(home.status, 301)
    assert.equal(home.headers.location, 'https://api.iolinversiones.com/')

    const spec = await request(port, '/openapi.json', { host: 'iol.apidocs.ar' })
    assert.equal(spec.status, 301)
    assert.equal(spec.headers.location, 'https://api.iolinversiones.com/openapi.json')

    const llms = await request(port, '/llms.txt', { host: 'iol.staging.apidocs.ar' })
    assert.equal(llms.status, 301)
    assert.equal(llms.headers.location, 'https://api.iolinversiones.com/llms.txt')
  })

  test('Public API endpoints and OpenAPI spec respond 200 JSON through Nginx', async () => {
    const health = await request(port, '/api/v1/health', { host: 'apidocs.ar' })
    assert.equal(health.status, 200)
    assert.equal(JSON.parse(health.body).status, 'ok')

    const sites = await request(port, '/api/v1/sites', { host: 'apidocs.ar' })
    assert.equal(sites.status, 200)
    assert.ok(JSON.parse(sites.body).total >= 12)

    const detail = await request(port, '/api/v1/sites/data912', { host: 'apidocs.ar' })
    assert.equal(detail.status, 200)
    assert.equal(JSON.parse(detail.body).id, 'data912')

    const detailSlash = await request(port, '/api/v1/sites/data912/', { host: 'apidocs.ar' })
    assert.equal(detailSlash.status, 200)
    assert.equal(JSON.parse(detailSlash.body).id, 'data912')

    const subSpec = await request(port, '/api/spec', { host: 'data912.apidocs.ar' })
    assert.equal(subSpec.status, 200)
    assert.ok(JSON.parse(subSpec.body).openapi)

    const openapi = await request(port, '/openapi.json', { host: 'apidocs.ar' })
    assert.equal(openapi.status, 200)
    assert.equal(JSON.parse(openapi.body).openapi, '3.1.0')

    const searchPortal = await request(port, '/search-index.json', { host: 'apidocs.ar' })
    assert.equal(searchPortal.status, 200)
    const searchData = JSON.parse(searchPortal.body)
    assert.ok(searchData.sites.length >= 12)
    assert.ok(searchData.operations.length >= 80)

    const searchSub = await request(port, '/search-index.json', { host: 'data912.apidocs.ar' })
    assert.equal(searchSub.status, 200)
    assert.equal(JSON.parse(searchSub.body).sites.length, searchData.sites.length)
  })
})
