export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },

  modules: ['@nuxt/ui'],

  ui: {
    // Keep shared cross-subdomain cookie + v-openapi dark mode
    colorMode: false,
    fonts: false,
  },

  icon: {
    clientBundle: {
      scan: true,
    },
  },

  css: [
    'v-openapi/standalone.css',
    'v-openapi/style.css',
    '~/assets/css/main.css',
  ],

  build: {
    transpile: ['v-openapi'],
  },

  nitro: {
    preset: 'node-server',
  },

  runtimeConfig: {
    trustProxyHost: true,
    public: {
      rootDomain: 'apidocs.ar',
      allowQueryOverride: true,
      gaId: process.env.NODE_ENV === 'production' ? 'G-4RPLQ59LN8' : '',
      opinaUrl: 'https://opina.enzonotario.me',
      opinaKey: 'pk_oyceplvcjd8sp0yr',
      opinaCsatSurveyId: 'srv_pgg5jibk24n6cvju',
      cartoApiKey: 'cb1_5i4p_1_5e9cf83c791f97d0a77758b4',
    },
  },

  app: {
    head: {
      htmlAttrs: {
        lang: 'es-AR',
      },
      meta: [
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        { property: 'og:type', content: 'website' },
        { property: 'og:locale', content: 'es_AR' },
        { property: 'og:site_name', content: 'apidocs.ar' },
        { property: 'og:image', content: 'https://apidocs.ar/og.png' },
        { name: 'twitter:card', content: 'summary' },
      ],
      script: [
        {
          // Sync dark class before first paint from shared cookie -> localStorage -> system preference
          innerHTML: `(() => {
            try {
              const cookieMatch = document.cookie.match(/(?:^|;\\s*)apidocs-theme=(dark|light)(?:;|$)/);
              const cookieTheme = cookieMatch ? cookieMatch[1] : null;
              const saved = cookieTheme || localStorage.getItem('vitepress-theme-appearance');
              const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
              if (saved === 'dark' || ((!saved || saved === 'auto') && prefersDark)) {
                document.documentElement.classList.add('dark');
              } else if (saved === 'light') {
                document.documentElement.classList.remove('dark');
              }
            } catch {}
          })();`,
        },
      ],
    },
  },
})
