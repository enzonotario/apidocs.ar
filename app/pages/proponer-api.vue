<script setup lang="ts">
const { isPortal } = useTenant()

if (!isPortal.value) {
  throw createError({ statusCode: 404, statusMessage: 'Page not found' })
}

useSeoMeta({
  title: 'Proponer nuevas APIs | apidocs.ar',
  description: 'Proponé nuevas APIs públicas para sumar a apidocs.ar.',
})
</script>

<template>
  <div class="mx-auto max-w-3xl space-y-4">
    <h1 class="text-3xl font-bold tracking-tight">
      Proponer nuevas APIs
    </h1>
    <p class="text-[var(--vp-c-text-2,#67676c)]">
      Si querés proponer nuevas APIs para ser documentadas, dejá un comentario en la siguiente sección. Asegurate de incluir:
    </p>
    <ul class="list-disc space-y-1 pl-6 text-sm text-[var(--vp-c-text-2,#67676c)]">
      <li>Nombre de la API</li>
      <li>Descripción breve</li>
      <li>URL del OpenAPI o documentación oficial</li>
    </ul>

    <ClientOnly>
      <PortalUtterancesComments />
    </ClientOnly>
  </div>
</template>
