<script setup lang="ts">
import {
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  Legend,
  LinearScale,
  Title,
  Tooltip,
} from 'chart.js'
import { Bar } from 'vue-chartjs'

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend)

const props = withDefaults(defineProps<{
  title: string
  subtitle?: string
  labels: string[]
  values: number[]
  datasetLabel: string
  horizontal?: boolean
  height?: number
  valueSuffix?: string
}>(), {
  horizontal: false,
  height: 280,
  valueSuffix: '',
})

const { isDark } = useColorTheme()

const chartData = computed(() => ({
  labels: props.labels,
  datasets: [
    {
      label: props.datasetLabel,
      data: props.values,
      backgroundColor: isDark.value ? 'rgba(56, 189, 248, 0.72)' : 'rgba(2, 132, 199, 0.78)',
      borderColor: isDark.value ? 'rgba(125, 211, 252, 1)' : 'rgba(3, 105, 161, 1)',
      borderWidth: 1,
      borderRadius: 4,
    },
  ],
}))

const chartOptions = computed(() => {
  const tickColor = isDark.value ? '#e4e4e7' : '#3f3f46'
  const gridColor = isDark.value ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.06)'
  return {
    responsive: true,
    maintainAspectRatio: false,
    indexAxis: props.horizontal ? ('y' as const) : ('x' as const),
    plugins: {
      legend: {
        display: false,
      },
      tooltip: {
        callbacks: {
          label: (ctx: any) => {
            const v = props.horizontal ? ctx.parsed.x : ctx.parsed.y
            return `${props.datasetLabel}: ${Number(v).toLocaleString('es-AR')}${props.valueSuffix}`
          },
        },
      },
    },
    scales: {
      x: {
        ticks: { color: tickColor },
        grid: { color: gridColor },
      },
      y: {
        beginAtZero: true,
        ticks: { color: tickColor },
        grid: { color: gridColor },
      },
    },
  }
})
</script>

<template>
  <UCard variant="outline" :ui="{ body: 'p-4 sm:p-5 space-y-3' }">
    <div>
      <h3 class="!my-0 text-base font-semibold">
        {{ title }}
      </h3>
      <p v-if="subtitle" class="mt-0.5 text-xs text-[var(--vp-c-text-2,#67676c)]">
        {{ subtitle }}
      </p>
    </div>

    <div v-if="labels.length > 0" :style="{ height: `${height}px` }">
      <Bar :data="chartData" :options="chartOptions" />
    </div>
    <ExamplesExampleEmpty v-else />
  </UCard>
</template>
