<script setup lang="ts">
const { opinaEnabled, openOpinaFeedback } = useOpinaFeedback()
</script>

<template>
  <div class="relative flex min-h-screen flex-col">
    <div class="apidocs-glow pointer-events-none fixed inset-0 z-[-1]" />

    <header class="sticky top-0 z-30 h-[var(--apidocs-nav-height)] overflow-hidden border-b border-[var(--vp-c-divider,#e2e2e3)] bg-[var(--vp-c-bg,#ffffff)]/85 backdrop-blur">
      <div class="mx-auto flex h-full max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
        <NuxtLink to="/" class="shrink-0 text-base font-bold tracking-tight text-[var(--vp-c-text-1,#3c3c43)] no-underline">
          apidocs.ar
        </NuxtLink>

        <nav class="flex shrink-0 items-center gap-3 text-sm sm:gap-5">
          <GlobalSearch />
          <NuxtLink
            to="/"
            class="hidden whitespace-nowrap text-[var(--vp-c-text-2,#67676c)] transition-colors hover:text-[var(--vp-c-text-1,#3c3c43)] sm:inline"
          >
            Inicio
          </NuxtLink>
          <NuxtLink
            to="/proponer-api"
            class="whitespace-nowrap text-[var(--vp-c-text-2,#67676c)] transition-colors hover:text-[var(--vp-c-text-1,#3c3c43)]"
          >
            Proponer API
          </NuxtLink>
          <a
            href="https://github.com/enzonotario/apidocs.ar"
            target="_blank"
            rel="noopener noreferrer"
            class="hidden whitespace-nowrap text-[var(--vp-c-text-2,#67676c)] transition-colors hover:text-[var(--vp-c-text-1,#3c3c43)] sm:inline"
          >
            GitHub
          </a>
          <ThemeToggle />
        </nav>
      </div>
    </header>

    <main class="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6">
      <slot />
    </main>

    <footer class="border-t border-[var(--vp-c-divider,#e2e2e3)] py-6 text-center text-sm text-[var(--vp-c-text-2,#67676c)]">
      <div class="mx-auto flex max-w-6xl flex-wrap items-center justify-center gap-x-4 gap-y-2 px-4">
        <span>
          Liberado bajo la
          <a
            href="https://github.com/enzonotario/apidocs.ar/blob/main/LICENSE"
            target="_blank"
            rel="noopener noreferrer"
            class="underline hover:text-[var(--vp-c-text-1,#3c3c43)]"
          >
            Licencia MIT
          </a>.
        </span>
        <UButton
          v-if="opinaEnabled"
          color="neutral"
          variant="ghost"
          size="xs"
          icon="i-lucide-message-circle-heart"
          @click="openOpinaFeedback"
        >
          Dejanos tu opinión
        </UButton>
      </div>
    </footer>
  </div>
</template>
