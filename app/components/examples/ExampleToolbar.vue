<script setup lang="ts">
withDefaults(defineProps<{
  sticky?: boolean
}>(), {
  sticky: true,
})
</script>

<template>
  <div
    :class="[
      'mb-4',
      sticky ? 'sticky top-[var(--vp-nav-height)] z-10' : '',
    ]"
  >
    <UCard
      variant="subtle"
      class="backdrop-blur-md"
      :ui="{ body: 'p-3 sm:p-4' }"
    >
      <slot />
    </UCard>
  </div>
</template>
