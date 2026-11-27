<script setup lang="ts">
import { useTheme } from 'v-openapi'

const props = withDefaults(defineProps<{
  repo?: string
  issueTerm?: string
}>(), {
  repo: 'enzonotario/apidocs.ar',
  issueTerm: 'Propuestas de nuevas APIs a documentar',
})

const containerRef = ref<HTMLElement | null>(null)
const isDark = useTheme().isDark

function mountUtterances() {
  if (!containerRef.value) {
    return
  }

  containerRef.value.innerHTML = ''
  const script = document.createElement('script')
  script.src = 'https://utteranc.es/client.js'
  script.async = true
  script.crossOrigin = 'anonymous'
  script.setAttribute('repo', props.repo)
  script.setAttribute('issue-term', props.issueTerm)
  script.setAttribute('theme', isDark.value ? 'github-dark' : 'github-light')
  containerRef.value.appendChild(script)
}

onMounted(() => {
  mountUtterances()
})

watch(isDark, () => {
  if (import.meta.client) {
    mountUtterances()
  }
})
</script>

<template>
  <div ref="containerRef" class="mt-6" />
</template>
