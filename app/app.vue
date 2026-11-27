<script setup lang="ts">
const { isDocs } = useTenant()
useColorTheme()

const layoutName = computed(() => (isDocs.value ? 'docs' : 'portal'))
</script>

<template>
  <NuxtLayout :name="layoutName">
    <NuxtPage />
  </NuxtLayout>
</template>
