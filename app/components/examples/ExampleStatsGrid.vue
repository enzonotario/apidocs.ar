<script setup lang="ts">
export interface StatItem {
  label: string
  value: string | number
  icon?: string
  hint?: string
  badge?: string
  badgeColor?: 'primary' | 'secondary' | 'success' | 'info' | 'warning' | 'error' | 'neutral'
}

defineProps<{
  items: StatItem[]
  columns?: 2 | 3 | 4
}>()
</script>

<template>
  <div
    class="grid gap-3"
    :class="{
      'grid-cols-1 sm:grid-cols-2': columns === 2,
      'grid-cols-1 sm:grid-cols-3': !columns || columns === 3,
      'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4': columns === 4,
    }"
  >
    <UCard
      v-for="(item, idx) in items"
      :key="idx"
      variant="subtle"
      :ui="{ body: 'p-4 sm:p-4' }"
    >
      <div class="flex items-start justify-between gap-2">
        <div class="min-w-0">
          <p class="text-xs font-medium text-[var(--vp-c-text-2,#67676c)]">
            {{ item.label }}
          </p>
          <p class="mt-1 truncate text-xl font-bold tracking-tight text-[var(--vp-c-text-1,#3c3c43)]">
            {{ item.value }}
          </p>
          <p v-if="item.hint" class="mt-1 truncate text-xs text-[var(--vp-c-text-2,#67676c)]">
            {{ item.hint }}
          </p>
        </div>

        <UBadge
          v-if="item.badge"
          :color="item.badgeColor ?? 'neutral'"
          variant="subtle"
          size="sm"
        >
          {{ item.badge }}
        </UBadge>
        <UIcon
          v-else-if="item.icon"
          :name="item.icon"
          class="size-5 shrink-0 text-[var(--vp-c-brand-1,#3451b2)] opacity-80"
        />
      </div>
    </UCard>
  </div>
</template>
