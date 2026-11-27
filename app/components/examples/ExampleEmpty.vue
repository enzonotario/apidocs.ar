<script setup lang="ts">
withDefaults(defineProps<{
  message?: string
}>(), {
  message: 'No se encontraron resultados',
})
</script>

<template>
  <UCard variant="subtle" class="my-4 text-center">
    <p class="py-4 text-sm text-muted">
      {{ message }}
    </p>
  </UCard>
</template>
