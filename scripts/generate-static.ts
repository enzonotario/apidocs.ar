import { spawn } from 'node:child_process'
import http from 'node:http'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import fs from 'fs-extra'
import { useSidebar } from 'v-openapi'
import { generateLlmsFiles } from 'vitepress-openapi'
import { sites } from '../shared/sites/registry.ts'

const __dirname = dirname(fileURLToPath(import.meta.url))
const rootDir = join(__dirname, '..')
const outputDir = join(rootDir, '.output')
const specsDir = join(rootDir, 'server', 'assets', 'specs')
const distDir = join(rootDir, 'dist-static')
const sharedDir = join(distDir, 'shared')
const sitesOutDir = join(distDir, 'sites')

const PORT = Number(process.env.PRERENDER_PORT || 4199)
const ROOT_DOMAIN = (process.env.NUXT_PUBLIC_ROOT_DOMAIN || 'apidocs.ar').toLowerCase()

function fetchRoute(path: string, host: string): Promise<{ status: number, body: Buffer }> {
  return new Promise((resolve, reject) => {
    const req = http.request(
      {
        hostname: '127.0.0.1',
        port: PORT,
        path,
        method: 'GET',
        headers: { host },
      },
      (res) => {
        const chunks: Buffer[] = []
        res.on('data', chunk => chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk)))
        res.on('end', () => resolve({
          status: res.statusCode ?? 500,
          body: Buffer.concat(chunks),
        }))
      },
    )
    req.on('error', reject)
    req.end()
  })
}

async function waitForServer(host: string) {
  for (let i = 0; i < 60; i++) {
    try {
      const res = await fetchRoute('/', host)
      if (res.status > 0) return
    }
    catch {}
    await new Promise(r => setTimeout(r, 150))
  }
  throw new Error('Nitro server did not start in time for static prerendering')
}

function collectOperationLinks(items: any[], acc = new Set<string>()): Set<string> {
  for (const item of items ?? []) {
    if (typeof item.link === 'string' && item.link.startsWith('/operations/')) {
      acc.add(item.link)
    }
    if (Array.isArray(item.items)) {
      collectOperationLinks(item.items, acc)
    }
  }
  return acc
}

async function writeRoute(tenantDir: string, routePath: string, host: string, outFile: string) {
  const res = await fetchRoute(routePath, host)
  if (res.status !== 200) {
    throw new Error(`Prerender failed (${res.status}) for https://${host}${routePath}`)
  }
  const dest = join(tenantDir, outFile)
  await fs.ensureDir(dirname(dest))
  await fs.writeFile(dest, res.body)
}

async function main() {
  const startedAt = Date.now()
  const serverEntry = join(outputDir, 'server', 'index.mjs')
  if (!await fs.pathExists(serverEntry)) {
    throw new Error(`Missing ${serverEntry}. Run "pnpm build" first.`)
  }

  await fs.remove(distDir)
  await fs.ensureDir(sharedDir)
  await fs.ensureDir(sitesOutDir)

  // Copy shared Nuxt assets (_nuxt/*, og.png, etc.) once
  await fs.copy(join(outputDir, 'public'), sharedDir)

  const srv = spawn('node', [serverEntry], {
    env: {
      ...process.env,
      NITRO_HOST: '127.0.0.1',
      NITRO_PORT: String(PORT),
      NUXT_PUBLIC_ROOT_DOMAIN: ROOT_DOMAIN,
      NUXT_PUBLIC_ALLOW_QUERY_OVERRIDE: 'false',
    },
    stdio: ['ignore', 'pipe', 'pipe'],
  })

  let stderr = ''
  srv.stderr.on('data', (d) => { stderr += d.toString() })

  let totalPages = 0

  try {
    await waitForServer(ROOT_DOMAIN)

    // 1. Prerender portal
    const portalDir = join(sitesOutDir, 'portal')
    await writeRoute(portalDir, '/', ROOT_DOMAIN, 'index.html')
    await writeRoute(portalDir, '/proponer-api', ROOT_DOMAIN, 'proponer-api/index.html')
    await writeRoute(portalDir, '/lista', ROOT_DOMAIN, 'lista/index.html')
    await writeRoute(portalDir, '/llms.txt', ROOT_DOMAIN, 'llms.txt')
    totalPages += 4
    console.log(`✓ portal (${ROOT_DOMAIN}) — 4 files`)

    // 2. Prerender each docs subdomain
    for (const site of sites) {
      const host = `${site.subdomain}.${ROOT_DOMAIN}`
      const tenantDir = join(sitesOutDir, site.subdomain)
      let count = 0

      await writeRoute(tenantDir, '/', host, 'index.html')
      await writeRoute(tenantDir, '/openapi.json', host, 'openapi.json')
      await writeRoute(tenantDir, '/api/spec', host, 'api/spec')
      count += 3

      const spec = await fs.readJson(join(specsDir, site.specFile))
      const opLinks: string[] = []

      if (site.mode === 'multi-page') {
        const groups = useSidebar({ spec, linkPrefix: '/operations/' }).generateSidebarGroups()
        opLinks.push(...collectOperationLinks(groups))

        for (const link of opLinks) {
          const opId = link.slice('/operations/'.length)
          const encodedPath = `/operations/${encodeURIComponent(opId)}`
          await writeRoute(tenantDir, encodedPath, host, join('operations', opId, 'index.html'))
          count++
        }
      }

      const llmsFiles = await generateLlmsFiles(
        {
          outDir: tenantDir,
          pages: ['index', ...opLinks.map(link => link.slice(1))],
          site: { base: '/' },
        },
        {
          spec,
          operationRoute: 'operations/{operationId}',
          introductionRoute: 'index',
          openapiUrl: `https://${host}/openapi.json`,
        },
      )
      count += llmsFiles.length

      totalPages += count
      console.log(`✓ ${site.subdomain} (${host}) — ${count} files`)
    }

    const elapsed = ((Date.now() - startedAt) / 1000).toFixed(2)
    console.log(`\n✓ Static generation complete: ${totalPages} files across ${sites.length + 1} sites in ${elapsed}s → dist-static/`)
  }
  finally {
    srv.kill('SIGTERM')
    if (stderr.trim()) {
      console.error(stderr)
    }
  }
}

main().catch((err) => {
  console.error('Static generation failed:', err)
  process.exit(1)
})
