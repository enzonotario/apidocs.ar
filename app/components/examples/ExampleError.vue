<script setup lang="ts">
withDefaults(defineProps<{
  message: string
  title?: string
  retryable?: boolean
}>(), {
  title: 'Error al cargar datos',
  retryable: true,
})

const emit = defineEmits<{
  retry: []
}>()
</script>

<template>
  <UAlert
    color="error"
    variant="soft"
    icon="i-lucide-alert-circle"
    :title="title"
    :description="message"
    class="my-4"
  >
    <template v-if="retryable" #actions>
      <UButton
        color="error"
        variant="outline"
        size="sm"
        label="Reintentar"
        icon="i-lucide-refresh-cw"
        @click="emit('retry')"
      />
    </template>
  </UAlert>
</template>
