<script setup lang="ts">
const { isDocs } = useTenant()
useColorTheme()

const layoutName = computed(() => (isDocs.value ? 'docs' : 'portal'))
</script>

<template>
  <UApp>
    <NuxtLayout :name="layoutName">
      <NuxtPage />
    </NuxtLayout>
  </UApp>
</template>
