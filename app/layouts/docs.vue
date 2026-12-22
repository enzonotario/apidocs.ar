<script setup lang="ts">
const { currentSite, getPortalHref } = useTenant()
const { data: spec } = await useSiteSpec()
const { opinaEnabled, openOpinaFeedback } = useOpinaFeedback()
const route = useRoute()

const mobileMenuOpen = ref(false)
const showSidebar = computed(() => currentSite.value?.mode === 'multi-page' && Boolean(spec.value))

watch(() => route.fullPath, () => {
  mobileMenuOpen.value = false
})

const homeLink = computed(() => {
  const querySite = route.query.__site
  if (typeof querySite === 'string') {
    return { path: '/', query: { __site: querySite } }
  }
  return '/'
})
</script>

<template>
  <div class="relative flex min-h-screen flex-col">
    <div class="apidocs-glow pointer-events-none fixed inset-0 z-[-1]" />

    <header class="sticky top-0 z-30 h-[var(--apidocs-nav-height)] overflow-hidden border-b border-[var(--vp-c-divider,#e2e2e3)] bg-[var(--vp-c-bg,#ffffff)]/85 backdrop-blur">
      <div class="mx-auto flex h-full max-w-[1440px] items-center gap-3 px-4 sm:px-6">
        <div class="flex min-w-0 flex-1 items-center gap-3">
          <button
            v-if="showSidebar"
            type="button"
            class="apidocs-mobile-only h-8 w-8 shrink-0 items-center justify-center rounded-md border border-[var(--vp-c-divider,#e2e2e3)]"
            aria-label="Abrir navegación"
            @click="mobileMenuOpen = !mobileMenuOpen"
          >
            ☰
          </button>

          <NuxtLink
            :to="homeLink"
            class="min-w-0 truncate text-base font-bold tracking-tight text-[var(--vp-c-text-1,#3c3c43)] no-underline"
            :title="currentSite?.name || 'apidocs.ar'"
          >
            {{ currentSite?.name || 'apidocs.ar' }}
          </NuxtLink>
        </div>

        <nav class="flex shrink-0 items-center gap-2 text-sm sm:gap-4">
          <GlobalSearch />
          <a
            :href="getPortalHref()"
            class="hidden text-[var(--vp-c-text-2,#67676c)] transition-colors hover:text-[var(--vp-c-text-1,#3c3c43)] sm:inline"
          >
            apidocs.ar
          </a>
          <a
            href="https://github.com/enzonotario/apidocs.ar"
            target="_blank"
            rel="noopener noreferrer"
            class="hidden text-[var(--vp-c-text-2,#67676c)] transition-colors hover:text-[var(--vp-c-text-1,#3c3c43)] sm:inline"
          >
            GitHub
          </a>
          <ThemeToggle />
        </nav>
      </div>
    </header>

    <div class="mx-auto flex w-full max-w-[1440px] flex-1">
      <!-- Desktop Sidebar -->
      <aside
        v-if="showSidebar && currentSite && spec"
        class="apidocs-sidebar-desktop sticky top-[var(--apidocs-nav-height)] h-[calc(100vh-var(--apidocs-nav-height))] w-[var(--apidocs-sidebar-width)] shrink-0 overflow-x-hidden overflow-y-auto border-r border-[var(--vp-c-divider,#e2e2e3)]"
      >
        <DocsSidebar :site="currentSite" :spec="spec" />
      </aside>

      <!-- Mobile Sidebar Drawer -->
      <div
        v-if="showSidebar && mobileMenuOpen && currentSite && spec"
        class="apidocs-mobile-drawer fixed inset-0 z-40"
      >
        <div
          class="fixed inset-0 bg-black/40"
          @click="mobileMenuOpen = false"
        />
        <aside class="relative z-50 flex h-full w-72 max-w-[85vw] flex-col overflow-x-hidden border-r border-[var(--vp-c-divider,#e2e2e3)] bg-[var(--vp-c-bg,#ffffff)]">
          <div class="min-h-0 flex-1 overflow-y-auto">
            <DocsSidebar
              :site="currentSite"
              :spec="spec"
              @navigate="mobileMenuOpen = false"
            />
          </div>
          <div class="flex items-center gap-4 border-t border-[var(--vp-c-divider,#e2e2e3)] px-4 py-3 text-sm">
            <a
              :href="getPortalHref()"
              class="text-[var(--vp-c-text-2,#67676c)] transition-colors hover:text-[var(--vp-c-text-1,#3c3c43)]"
            >
              apidocs.ar
            </a>
            <a
              href="https://github.com/enzonotario/apidocs.ar"
              target="_blank"
              rel="noopener noreferrer"
              class="text-[var(--vp-c-text-2,#67676c)] transition-colors hover:text-[var(--vp-c-text-1,#3c3c43)]"
            >
              GitHub
            </a>
          </div>
        </aside>
      </div>

      <main class="min-w-0 flex-1 px-4 py-8 sm:px-8">
        <div class="mx-auto max-w-5xl">
          <slot />
          <DocsPageNavigation
            v-if="showSidebar && currentSite && spec"
            :site="currentSite"
            :spec="spec"
          />
        </div>
      </main>
    </div>

    <footer class="border-t border-[var(--vp-c-divider,#e2e2e3)] py-6 text-center text-sm text-[var(--vp-c-text-2,#67676c)]">
      <div class="mx-auto flex max-w-[1440px] flex-wrap items-center justify-center gap-x-4 gap-y-2 px-4">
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
