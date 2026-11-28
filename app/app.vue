<script setup lang="ts">
const { isDocs } = useTenant()
const config = useRuntimeConfig()
const route = useRoute()
useColorTheme()

const gaId = config.public.gaId

if (gaId) {
  useHead({
    script: [
      {
        key: 'gtag-src',
        src: `https://www.googletagmanager.com/gtag/js?id=${gaId}`,
        async: true,
      },
      {
        key: 'gtag-init',
        innerHTML: `window.dataLayer = window.dataLayer || []; function gtag(){dataLayer.push(arguments);} gtag('js', new Date()); gtag('config', '${gaId}');`,
      },
    ],
  })
}

if (import.meta.client && gaId) {
  watch(
    () => route.fullPath,
    (path) => {
      const gtag = (window as unknown as { gtag?: (...args: unknown[]) => void }).gtag
      gtag?.('config', gaId, { page_path: path })
    },
  )
}

const layoutName = computed(() => (isDocs.value ? 'docs' : 'portal'))
</script>

<template>
  <UApp>
    <NuxtLayout :name="layoutName">
      <NuxtPage />
    </NuxtLayout>
  </UApp>
</template>
