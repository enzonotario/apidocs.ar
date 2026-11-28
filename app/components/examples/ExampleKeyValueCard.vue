<script setup lang="ts">
export interface KeyValueItem {
  label: string
  value: string | number | boolean | null | undefined
  badge?: boolean
  badgeColor?: 'primary' | 'secondary' | 'success' | 'info' | 'warning' | 'error' | 'neutral'
  mono?: boolean
}

defineProps<{
  title?: string
  subtitle?: string
  items: KeyValueItem[]
}>()

function displayVal(val: KeyValueItem['value']) {
  if (val === null || val === undefined || val === '') return '—'
  if (typeof val === 'boolean') return val ? 'Sí' : 'No'
  return String(val)
}
</script>

<template>
  <UCard variant="outline" :ui="{ body: 'p-4 sm:p-5 space-y-4' }">
    <div v-if="title || subtitle" class="flex flex-wrap items-center justify-between gap-2">
      <div>
        <h3 v-if="title" class="!my-0 text-base font-semibold">
          {{ title }}
        </h3>
        <p v-if="subtitle" class="mt-0.5 text-xs text-[var(--vp-c-text-2,#67676c)]">
          {{ subtitle }}
        </p>
      </div>
      <slot name="header-extra" />
    </div>

    <dl class="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
      <div
        v-for="(item, idx) in items"
        :key="idx"
        class="rounded-md border border-[var(--vp-c-divider,#e2e2e3)]/70 p-3"
      >
        <dt class="text-xs font-medium text-[var(--vp-c-text-2,#67676c)]">
          {{ item.label }}
        </dt>
        <dd class="mt-1 text-sm font-medium text-[var(--vp-c-text-1,#3c3c43)]">
          <UBadge
            v-if="item.badge"
            :color="item.badgeColor ?? 'neutral'"
            variant="subtle"
            size="sm"
          >
            {{ displayVal(item.value) }}
          </UBadge>
          <code v-else-if="item.mono" class="text-xs">{{ displayVal(item.value) }}</code>
          <span v-else>{{ displayVal(item.value) }}</span>
        </dd>
      </div>
    </dl>
  </UCard>
</template>
