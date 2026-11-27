import { dirname, join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import fs from 'fs-extra'
import { sites } from '../shared/sites/registry.ts'

const __dirname = dirname(fileURLToPath(import.meta.url))
const rootDir = join(__dirname, '..')
const rawDir = join(rootDir, 'assets')
const transformersDir = join(rootDir, 'src', 'transformers')
const outDir = join(rootDir, 'server', 'assets', 'specs')

async function buildSpecs() {
  await fs.ensureDir(outDir)

  for (const site of sites) {
    const rawPath = join(rawDir, site.specFile)
    if (!await fs.pathExists(rawPath)) {
      throw new Error(`Missing raw OpenAPI spec for "${site.subdomain}" at ${rawPath}`)
    }

    let spec = await fs.readJson(rawPath)

    const transformerPath = join(transformersDir, `${site.subdomain}.transformer.ts`)
    if (await fs.pathExists(transformerPath)) {
      const mod = await import(pathToFileURL(transformerPath).href)
      if (typeof mod.transform === 'function') {
        spec = await mod.transform(spec)
      }
    }

    const outPath = join(outDir, site.specFile)
    await fs.writeJson(outPath, spec, { spaces: 2 })
    console.log(`✓ ${site.subdomain} → server/assets/specs/${site.specFile}`)
  }
}

buildSpecs().catch((err) => {
  console.error('Failed to build specs:', err)
  process.exit(1)
})
