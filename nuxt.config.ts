import tailwindcss from '@tailwindcss/vite'

export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },

  css: [
    'v-openapi/standalone.css',
    'v-openapi/style.css',
    '~/assets/css/main.css',
  ],

  build: {
    transpile: ['v-openapi', 'vitepress-openapi'],
  },

  vite: {
    plugins: [tailwindcss()],
  },

  nitro: {
    preset: 'node-server',
  },

  runtimeConfig: {
    trustProxyHost: true,
    public: {
      rootDomain: 'apidocs.ar',
      allowQueryOverride: true,
      gaId: '',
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
          // Sync dark class before first paint to avoid FOUC with v-openapi
          innerHTML: `(() => {
            try {
              const saved = localStorage.getItem('vitepress-theme-appearance');
              const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
              if (saved === 'dark' || ((!saved || saved === 'auto') && prefersDark)) {
                document.documentElement.classList.add('dark');
              }
            } catch {}
          })();`,
        },
      ],
    },
  },
})
