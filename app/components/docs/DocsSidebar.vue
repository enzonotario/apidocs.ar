<script setup lang="ts">
import type { SidebarItem } from 'v-openapi'
import type { SiteConfig } from '~~/shared/types/site'
import { createOpenApiSpec, useSidebar } from 'v-openapi'

const props = defineProps<{
  site: SiteConfig
  spec: Record<string, any>
}>()

const emit = defineEmits<{
  navigate: []
}>()

const route = useRoute()
const collapsedGroups = reactive<Record<string, boolean>>({})

const groups = computed<SidebarItem[]>(() => {
  const sidebar = useSidebar({
    spec: props.spec as any,
    linkPrefix: '/operations/',
  })

  if (props.site.sidebar === 'georef') {
    const openapi = createOpenApiSpec({ spec: props.spec as any })
    const tags = openapi.getOperationsTags() ?? []

    const regularGroups = tags
      .filter(tag => !tag.startsWith('Búsquedas masivas / '))
      .map(tag => ({
        ...sidebar.generateSidebarGroup({ tag }),
        text: tag,
      }))

    const bulkGroups = tags
      .filter(tag => tag.startsWith('Búsquedas masivas / '))
      .map(tag => ({
        ...sidebar.generateSidebarGroup({ tag }),
        text: tag.substring(tag.indexOf('/') + 1).trim(),
      }))

    const result: SidebarItem[] = [...regularGroups]
    if (bulkGroups.length > 0) {
      result.push({
        text: 'Búsquedas masivas',
        collapsed: true,
        items: bulkGroups,
      })
    }
    return result
  }

  return sidebar.generateSidebarGroups()
})

function buildLink(path: string) {
  const querySite = route.query.__site
  if (typeof querySite === 'string') {
    return { path, query: { __site: querySite } }
  }
  return path
}

function isGroupCollapsed(key: string, defaultCollapsed?: boolean) {
  if (key in collapsedGroups) {
    return collapsedGroups[key]
  }
  return Boolean(defaultCollapsed)
}

function toggleGroup(key: string, defaultCollapsed?: boolean) {
  collapsedGroups[key] = !isGroupCollapsed(key, defaultCollapsed)
}

function isActive(link?: string) {
  if (!link) {
    return false
  }
  return route.path === link
}
</script>

<template>
  <nav class="space-y-4 px-4 py-5 text-sm" aria-label="Navegación de endpoints">
    <div>
      <NuxtLink
        :to="buildLink('/')"
        class="block rounded-md px-2.5 py-1.5 font-medium transition-colors"
        :class="route.path === '/'
          ? 'bg-[var(--vp-c-brand-soft,rgba(100,108,255,0.14))] text-[var(--vp-c-brand-1,#3451b2)]'
          : 'text-[var(--vp-c-text-1,#3c3c43)] hover:bg-[var(--vp-c-default-soft,rgba(142,150,170,0.14))]'"
        @click="emit('navigate')"
      >
        Introducción
      </NuxtLink>
    </div>

    <div
      v-for="(group, groupIdx) in groups"
      :key="`${group.text}-${groupIdx}`"
      class="border-t border-[var(--vp-c-divider,#e2e2e3)] pt-3"
    >
      <button
        type="button"
        class="flex w-full items-center justify-between px-2 py-1 text-left text-xs font-semibold uppercase tracking-wider text-[var(--vp-c-text-2,#67676c)] hover:text-[var(--vp-c-text-1,#3c3c43)]"
        @click="toggleGroup(`${group.text}-${groupIdx}`, group.collapsed)"
      >
        <span>{{ group.text }}</span>
        <span class="text-[10px]">
          {{ isGroupCollapsed(`${group.text}-${groupIdx}`, group.collapsed) ? '▸' : '▾' }}
        </span>
      </button>

      <ul
        v-show="!isGroupCollapsed(`${group.text}-${groupIdx}`, group.collapsed)"
        class="mt-1.5 space-y-1"
      >
        <li
          v-for="(item, itemIdx) in group.items"
          :key="`${item.link || item.text}-${itemIdx}`"
        >
          <!-- Nested subgroup (e.g. Georef Búsquedas masivas) -->
          <template v-if="item.items && item.items.length > 0">
            <div class="mt-2 px-2 py-1 text-xs font-semibold text-[var(--vp-c-text-2,#67676c)]">
              {{ item.text }}
            </div>
            <ul class="space-y-1 pl-2">
              <li
                v-for="(sub, subIdx) in item.items"
                :key="`${sub.link || sub.text}-${subIdx}`"
              >
                <NuxtLink
                  v-if="sub.link"
                  :to="buildLink(sub.link)"
                  class="apidocs-sidebar-link block rounded-md px-2.5 py-1.5 transition-colors"
                  :class="isActive(sub.link)
                    ? 'bg-[var(--vp-c-brand-soft,rgba(100,108,255,0.14))] font-medium text-[var(--vp-c-brand-1,#3451b2)]'
                    : 'text-[var(--vp-c-text-2,#67676c)] hover:bg-[var(--vp-c-default-soft,rgba(142,150,170,0.14))] hover:text-[var(--vp-c-text-1,#3c3c43)]'"
                  @click="emit('navigate')"
                >
                  <span v-html="sub.text" />
                </NuxtLink>
              </li>
            </ul>
          </template>

          <NuxtLink
            v-else-if="item.link"
            :to="buildLink(item.link)"
            class="apidocs-sidebar-link block rounded-md px-2.5 py-1.5 transition-colors"
            :class="isActive(item.link)
              ? 'bg-[var(--vp-c-brand-soft,rgba(100,108,255,0.14))] font-medium text-[var(--vp-c-brand-1,#3451b2)]'
              : 'text-[var(--vp-c-text-2,#67676c)] hover:bg-[var(--vp-c-default-soft,rgba(142,150,170,0.14))] hover:text-[var(--vp-c-text-1,#3c3c43)]'"
            @click="emit('navigate')"
          >
            <span v-html="item.text" />
          </NuxtLink>
        </li>
      </ul>
    </div>
  </nav>
</template>
