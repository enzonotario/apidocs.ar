<script setup lang="ts">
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
}>(), {
  searchable: true,
  searchPlaceholder: 'Filtrar resultados...',
  pageSize: 10,
  emptyMessage: 'No se encontraron resultados.',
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

function cellValue(col: TableColumn, row: Record<string, any>) {
  const raw = row[col.key]
  if (col.format) return col.format(raw, row)
  if (raw === null || raw === undefined || raw === '') return '—'
  return String(raw)
}
</script>

<template>
  <UCard variant="outline" :ui="{ body: 'p-4 sm:p-5 space-y-4' }">
    <div class="flex flex-wrap items-center justify-between gap-3">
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

    <div v-if="paginatedRows.length > 0" class="overflow-x-auto">
      <table class="!my-0 w-full border-collapse text-sm">
        <thead>
          <tr class="border-b border-[var(--vp-c-divider,#e2e2e3)] text-xs uppercase text-[var(--vp-c-text-2,#67676c)]">
            <th
              v-for="col in columns"
              :key="col.key"
              class="px-3 py-2 font-semibold"
              :class="{
                'text-left': !col.align || col.align === 'left',
                'text-right': col.align === 'right',
                'text-center': col.align === 'center',
              }"
            >
              {{ col.label }}
            </th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="(row, rowIdx) in paginatedRows"
            :key="rowIdx"
            class="border-b border-[var(--vp-c-divider,#e2e2e3)]/60 transition-colors hover:bg-[var(--vp-c-default-soft,rgba(142,150,170,0.08))]"
          >
            <td
              v-for="col in columns"
              :key="col.key"
              class="px-3 py-2 align-middle"
              :class="{
                'text-left': !col.align || col.align === 'left',
                'text-right tabular-nums': col.align === 'right',
                'text-center': col.align === 'center',
              }"
            >
              <slot :name="`cell-${col.key}`" :row="row" :value="row[col.key]">
                <UBadge
                  v-if="col.badge"
                  :color="col.badgeColor ? col.badgeColor(row[col.key], row) : 'neutral'"
                  variant="subtle"
                  size="sm"
                >
                  {{ cellValue(col, row) }}
                </UBadge>
                <span v-else>{{ cellValue(col, row) }}</span>
              </slot>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <ExamplesExampleEmpty v-else :message="emptyMessage" />

    <div
      v-if="totalPages > 1"
      class="flex items-center justify-between border-t border-[var(--vp-c-divider,#e2e2e3)] pt-3 text-xs text-[var(--vp-c-text-2,#67676c)]"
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
