<script setup lang="ts">
import type { NuxtError } from '#app'

defineProps<{
  error: NuxtError
}>()

useColorTheme()
</script>

<template>
  <UApp>
    <NuxtLayout name="portal">
      <NotFoundView />
    </NuxtLayout>
  </UApp>
</template>
