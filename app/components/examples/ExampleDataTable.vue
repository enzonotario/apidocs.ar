<script setup lang="ts">
import type { TableColumn as NuxtTableColumn } from '@nuxt/ui'

export interface TableColumn {
  key: string
  label: string
  align?: 'left' | 'right' | 'center'
  badge?: boolean
  badgeColor?: (value: any, row: Record<string, any>) => 'primary' | 'secondary' | 'success' | 'info' | 'warning' | 'error' | 'neutral'
  format?: (value: any, row: Record<string, any>) => string
}

const props = withDefaults(defineProps<{
  title?: string
  rows: Record<string, any>[]
  columns: TableColumn[]
  searchable?: boolean
  searchPlaceholder?: string
  pageSize?: number
  emptyMessage?: string
  loading?: boolean
}>(), {
  searchable: true,
  searchPlaceholder: 'Filtrar resultados...',
  pageSize: 10,
  emptyMessage: 'No se encontraron resultados.',
  loading: false,
})

const search = ref('')
const page = ref(1)

const filteredRows = computed(() => {
  const q = search.value.trim().toLowerCase()
  if (!q) return props.rows
  return props.rows.filter(row =>
    props.columns.some((col) => {
      const val = row[col.key]
      const formatted = col.format ? col.format(val, row) : val
      return String(formatted ?? '').toLowerCase().includes(q)
    }),
  )
})

const totalPages = computed(() => Math.max(1, Math.ceil(filteredRows.value.length / props.pageSize)))

watch([search, () => props.rows], () => {
  page.value = 1
})

const paginatedRows = computed(() => {
  const start = (page.value - 1) * props.pageSize
  return filteredRows.value.slice(start, start + props.pageSize)
})

const nuxtColumns = computed<NuxtTableColumn<Record<string, any>>[]>(() =>
  props.columns.map(col => ({
    id: col.key,
    accessorKey: col.key,
    header: col.label,
    meta: {
      class: {
        th: col.align === 'right' ? 'text-right' : col.align === 'center' ? 'text-center' : 'text-left',
        td: col.align === 'right' ? 'text-right tabular-nums' : col.align === 'center' ? 'text-center' : 'text-left',
      },
    },
  })),
)

function cellValue(col: TableColumn, row: Record<string, any>) {
  const raw = row[col.key]
  if (col.format) return col.format(raw, row)
  if (raw === null || raw === undefined || raw === '') return '—'
  return String(raw)
}
</script>

<template>
  <UCard variant="outline" :ui="{ body: 'p-0! space-y-4' }">
    <div class="p-4 sm:p-5 pb-0! flex flex-wrap items-center justify-between gap-3">
      <div class="flex items-center gap-2">
        <h3 v-if="title" class="!my-0 text-base font-semibold">
          {{ title }}
        </h3>
        <UBadge color="neutral" variant="subtle" size="sm">
          {{ filteredRows.length }} {{ filteredRows.length === 1 ? 'registro' : 'registros' }}
        </UBadge>
      </div>

      <div class="flex flex-1 items-center justify-end gap-2 sm:max-w-xs">
        <UInput
          v-if="searchable"
          v-model="search"
          icon="i-lucide-search"
          :placeholder="searchPlaceholder"
          size="sm"
          class="w-full"
        />
        <slot name="actions" />
      </div>
    </div>

    <UTable
      v-if="paginatedRows.length > 0 || loading"
      :data="paginatedRows"
      :columns="nuxtColumns"
      :loading="loading"
      :empty="emptyMessage"
      :ui="{
        root: 'overflow-x-auto mb-0',
        th: 'py-2.5 px-3 text-xs uppercase',
        td: 'py-2.5 px-3 text-sm',
      }"
    >
      <template
        v-for="col in columns"
        :key="col.key"
        #[`${col.key}-cell`]="{ row }"
      >
        <slot :name="`cell-${col.key}`" :row="row.original" :value="row.original[col.key]">
          <UBadge
            v-if="col.badge"
            :color="col.badgeColor ? col.badgeColor(row.original[col.key], row.original) : 'neutral'"
            variant="subtle"
            size="sm"
          >
            {{ cellValue(col, row.original) }}
          </UBadge>
          <span v-else>{{ cellValue(col, row.original) }}</span>
        </slot>
      </template>
    </UTable>

    <ExamplesExampleEmpty v-else :message="emptyMessage" />

    <div
      v-if="totalPages > 1"
      class="px-2 py-1! flex items-center justify-between border-t border-[var(--vp-c-divider,#e2e2e3)] pt-3 text-xs text-[var(--vp-c-text-2,#67676c)]"
    >
      <span>Página {{ page }} de {{ totalPages }}</span>
      <div class="flex items-center gap-2">
        <UButton
          size="xs"
          color="neutral"
          variant="outline"
          icon="i-lucide-chevron-left"
          :disabled="page <= 1"
          @click="page--"
        >
          Anterior
        </UButton>
        <UButton
          size="xs"
          color="neutral"
          variant="outline"
          trailing-icon="i-lucide-chevron-right"
          :disabled="page >= totalPages"
          @click="page++"
        >
          Siguiente
        </UButton>
      </div>
    </div>
  </UCard>
</template>
