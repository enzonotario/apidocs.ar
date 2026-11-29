type OpinaApi = {
  show: (surveyId?: string) => void
  prompt: (surveyId?: string) => void
  hide: () => void
  on: (
    event: string,
    handler: (payload?: { surveyId?: string, reason?: string }) => void,
  ) => void
}

const MIN_DISTINCT_PATHS = 3
const COOLDOWN_MS = 30 * 24 * 60 * 60 * 1000
const PATHS_COOKIE = 'apidocs_opina_paths'
const LAST_PROMPT_COOKIE = 'apidocs_opina_last'

function cookieDomainAttr(rootDomain: string): string {
  const host = window.location.hostname.toLowerCase()
  const root = rootDomain.toLowerCase()
  if (host === root || host.endsWith(`.${root}`)) {
    return `; Domain=.${root}`
  }
  return ''
}

function readCookie(name: string): string | null {
  try {
    const match = document.cookie.match(new RegExp(`(?:^|;\\s*)${name}=([^;]*)`))
    return match ? decodeURIComponent(match[1]) : null
  }
  catch {
    return null
  }
}

function writeCookie(name: string, value: string, maxAgeSeconds: number, rootDomain: string) {
  try {
    const secure = window.location.protocol === 'https:' ? '; Secure' : ''
    document.cookie = `${name}=${encodeURIComponent(value)}; Path=/; Max-Age=${maxAgeSeconds}; SameSite=Lax${cookieDomainAttr(rootDomain)}${secure}`
  }
  catch {
    /* ignore */
  }
}

function readPaths(localKey: string): string[] {
  const fromCookie = readCookie(PATHS_COOKIE)
  if (fromCookie) {
    try {
      const parsed = JSON.parse(fromCookie)
      if (Array.isArray(parsed)) return parsed.map(String)
    }
    catch {}
  }
  try {
    const raw = localStorage.getItem(localKey)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed.map(String) : []
  }
  catch {
    return []
  }
}

function writePaths(localKey: string, paths: string[], rootDomain: string) {
  const trimmed = paths.slice(-20)
  const serialized = JSON.stringify(trimmed)
  writeCookie(PATHS_COOKIE, serialized, 30 * 24 * 60 * 60, rootDomain)
  try {
    localStorage.setItem(localKey, serialized)
  }
  catch {
    /* ignore quota */
  }
}

function readLastPrompt(localKey: string): number {
  const fromCookie = Number(readCookie(LAST_PROMPT_COOKIE) || 0)
  if (fromCookie) return fromCookie
  try {
    return Number(localStorage.getItem(localKey) || 0)
  }
  catch {
    return 0
  }
}

function writeLastPrompt(localKey: string, ts: number, rootDomain: string) {
  writeCookie(LAST_PROMPT_COOKIE, String(ts), 30 * 24 * 60 * 60, rootDomain)
  try {
    localStorage.setItem(localKey, String(ts))
  }
  catch {
    /* ignore */
  }
}

function waitForOpina(timeoutMs = 8000): Promise<OpinaApi | null> {
  return new Promise((resolve) => {
    const w = window as Window & { Opina?: OpinaApi }
    if (w.Opina?.prompt) {
      resolve(w.Opina)
      return
    }
    const started = Date.now()
    const timer = window.setInterval(() => {
      if (w.Opina?.prompt) {
        window.clearInterval(timer)
        resolve(w.Opina)
      }
      else if (Date.now() - started >= timeoutMs) {
        window.clearInterval(timer)
        resolve(w.Opina || null)
      }
    }, 100)
  })
}

/**
 * Loads Opina widget across apidocs.ar and all docs subdomains, and prompts
 * CSAT after 3+ distinct page visits (shared cross-subdomain via cookie),
 * at most once every 30 days.
 */
export default defineNuxtPlugin(() => {
  const config = useRuntimeConfig()
  const base = String(config.public.opinaUrl || '').replace(/\/$/, '')
  const key = String(config.public.opinaKey || '').trim()
  const csatId = String(config.public.opinaCsatSurveyId || '').trim() || undefined
  const rootDomain = String(config.public.rootDomain || 'apidocs.ar')

  if (!base || !key) return

  useHead({
    link: [
      { rel: 'dns-prefetch', href: base },
      { rel: 'preconnect', href: base, crossorigin: '' },
    ],
    script: [
      {
        key: 'opina-widget',
        src: `${base}/widget.js?v=prompt1`,
        defer: true,
        tagPosition: 'bodyClose',
        'data-key': key,
      },
    ],
  })

  const router = useRouter()
  const localPathsKey = `opina:paths:apidocs:${key}`
  const localLastKey = `opina:last-prompt:apidocs:${key}`
  let promptedThisSession = false

  async function maybePrompt(path: string) {
    if (promptedThisSession || import.meta.server) return

    const host = window.location.hostname.toLowerCase()
    const cleanPath = `${host}${path.split('?')[0] || '/'}`
    const paths = new Set(readPaths(localPathsKey))
    paths.add(cleanPath)
    writePaths(localPathsKey, [...paths], rootDomain)

    if (paths.size < MIN_DISTINCT_PATHS) return

    const last = readLastPrompt(localLastKey)
    if (last && Date.now() - last < COOLDOWN_MS) return

    const opina = await waitForOpina()
    if (!opina?.prompt) return

    promptedThisSession = true
    opina.on('shown', (payload) => {
      if (csatId && payload?.surveyId && payload.surveyId !== csatId) return
      writeLastPrompt(localLastKey, Date.now(), rootDomain)
    })
    opina.prompt(csatId)
  }

  router.afterEach((to) => {
    void maybePrompt(to.path)
  })

  void maybePrompt(router.currentRoute.value.path)
})
