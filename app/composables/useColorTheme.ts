import { useTheme } from 'v-openapi'

const COOKIE_NAME = 'apidocs-theme'
const ONE_YEAR_SECONDS = 60 * 60 * 24 * 365

export function resolveThemeCookieDomain(hostname: string, rootDomain: string): string | undefined {
  const host = hostname.split(':')[0].toLowerCase()
  const root = rootDomain.toLowerCase()

  if (host === `staging.${root}` || host.endsWith(`.staging.${root}`)) {
    return `.staging.${root}`
  }

  if (host === root || host.endsWith(`.${root}`)) {
    return `.${root}`
  }

  // lvh.me allows cross-subdomain cookies in local dev (unlike *.localhost)
  if (host === 'lvh.me' || host.endsWith('.lvh.me')) {
    return '.lvh.me'
  }

  return undefined
}

export function useColorTheme() {
  const config = useRuntimeConfig()
  const url = useRequestURL()
  const domain = resolveThemeCookieDomain(url.hostname, String(config.public.rootDomain || 'apidocs.ar'))

  const themeCookie = useCookie<'dark' | 'light' | null>(COOKIE_NAME, {
    default: () => null,
    domain,
    path: '/',
    maxAge: ONE_YEAR_SECONDS,
    sameSite: 'lax',
  })

  const isDark = import.meta.client
    ? useTheme().isDark
    : computed({
        get: () => themeCookie.value === 'dark',
        set: (val: boolean) => {
          themeCookie.value = val ? 'dark' : 'light'
        },
      })

  useHead({
    htmlAttrs: {
      class: () => (themeCookie.value === 'dark' ? 'dark' : undefined),
    },
  })

  function setDark(value: boolean) {
    const mode = value ? 'dark' : 'light'
    themeCookie.value = mode

    if (import.meta.client) {
      const vpDark = useTheme().isDark
      vpDark.value = value
      document.documentElement.classList.toggle('dark', value)
      try {
        localStorage.setItem('vitepress-theme-appearance', mode)
      }
      catch {}
    }
  }

  function toggle() {
    setDark(!isDark.value)
  }

  return {
    isDark,
    themeCookie,
    setDark,
    toggle,
  }
}
