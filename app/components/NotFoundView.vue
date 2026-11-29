<script setup lang="ts">
const { getPortalHref } = useTenant()
const searchOpen = useState('global-search-open', () => false)
const config = useRuntimeConfig()

const requestedHost = ref('')
const requestedPath = ref('')

onMounted(() => {
  requestedHost.value = window.location.hostname
  requestedPath.value = window.location.pathname
})

const isUnknownSubdomain = computed(() => {
  const host = requestedHost.value.toLowerCase()
  const root = String(config.public.rootDomain || 'apidocs.ar').toLowerCase()
  return Boolean(host && host !== root && host !== `www.${root}` && host.endsWith(`.${root}`))
})
</script>

<template>
  <div class="mx-auto flex max-w-2xl flex-col items-center justify-center py-16 text-center">
    <UBadge
      color="neutral"
      variant="subtle"
      size="lg"
      class="mb-4 font-mono"
    >
      Error 404
    </UBadge>

    <h1 class="text-3xl font-bold tracking-tight text-highlighted sm:text-4xl">
      <template v-if="isUnknownSubdomain">
        Esta documentación no está disponible
      </template>
      <template v-else>
        Página no encontrada
      </template>
    </h1>

    <p class="mt-3 text-base text-muted">
      <template v-if="isUnknownSubdomain">
        El subdominio <code class="rounded bg-elevated px-1.5 py-0.5 font-mono text-sm">{{ requestedHost }}</code> no corresponde a una API activa en apidocs.ar (puede haber sido dada de baja o movida).
      </template>
      <template v-else>
        No pudimos encontrar el recurso solicitado<template v-if="requestedPath && requestedPath !== '/404'">
          (<code class="rounded bg-elevated px-1.5 py-0.5 font-mono text-sm">{{ requestedPath }}</code>)
        </template>.
      </template>
    </p>

    <div class="mt-8 flex flex-wrap items-center justify-center gap-3">
      <UButton
        :to="getPortalHref()"
        external
        size="md"
        icon="i-lucide-house"
      >
        Ir a apidocs.ar
      </UButton>

      <UButton
        color="neutral"
        variant="outline"
        size="md"
        icon="i-lucide-search"
        @click="searchOpen = true"
      >
        Buscar APIs y endpoints
      </UButton>

      <UButton
        :to="`${getPortalHref().replace(/\/$/, '')}/proponer-api`"
        external
        color="neutral"
        variant="ghost"
        size="md"
        icon="i-lucide-plus-circle"
      >
        Proponer API
      </UButton>
    </div>
  </div>
</template>
