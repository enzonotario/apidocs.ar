<script setup lang="ts">
withDefaults(defineProps<{
  label?: string
}>(), {
  label: 'Cargando ejemplo...',
})
</script>

<template>
  <div class="flex flex-col items-center justify-center gap-3 py-10 text-sm text-[var(--vp-c-text-2,#67676c)]">
    <div class="h-8 w-8 animate-spin rounded-full border-2 border-[var(--vp-c-divider,#e2e2e3)] border-t-[var(--vp-c-brand-1,#3451b2)]" />
    <span>{{ label }}</span>
  </div>
</template>
