<script setup lang="ts">
withDefaults(defineProps<{
  label?: string
}>(), {
  label: 'Cargando ejemplo...',
})
</script>

<template>
  <UCard variant="subtle" class="my-4">
    <div class="flex flex-col gap-3 py-2">
      <div class="flex items-center gap-3 text-sm text-muted">
        <UIcon name="i-lucide-loader-circle" class="size-4 animate-spin text-primary" />
        <span>{{ label }}</span>
      </div>
      <USkeleton class="h-4 w-3/4" />
      <USkeleton class="h-4 w-1/2" />
    </div>
  </UCard>
</template>
