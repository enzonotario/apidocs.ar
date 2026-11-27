import { useShiki, VOpenapi } from 'v-openapi'

export default defineNuxtPlugin((nuxtApp) => {
  // Never pass a global `spec` here in SSR: each page passes `:spec="spec"`
  // so v-openapi scopes the instance via Vue provide/inject (OPENAPI_LOCAL_KEY)
  // without cross-request pollution between subdomains.
  nuxtApp.vueApp.use(VOpenapi, {
    copyCode: import.meta.client,
    vpDoc: true,
    config: {
      i18n: {
        locale: 'es',
      },
      playground: {
        jsonEditor: {
          mode: 'text',
        },
      },
    },
  })

  if (import.meta.client) {
    useShiki().initShiki()
  }
})
