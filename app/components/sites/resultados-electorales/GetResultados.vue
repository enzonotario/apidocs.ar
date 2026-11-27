<script setup>
import { ref, computed, watch, onMounted } from 'vue'
import { Bar, Pie, Doughnut } from 'vue-chartjs'
import { Chart as ChartJS, ArcElement, BarElement, CategoryScale, LinearScale, Title, Tooltip, Legend } from 'chart.js'
import ChartDataLabels from 'chartjs-plugin-datalabels'
import colors from 'tailwind-colors';

ChartJS.register(Title, Tooltip, Legend, CategoryScale, LinearScale, BarElement, ArcElement, ChartDataLabels)

const { isDark } = useColorTheme()

const anioEleccion = ref('2023')
const tipoRecuento = ref('1')
const tipoEleccion = ref('1')
const categoriaId = ref('1')
const distritoId = ref('')
const seccionProvincialId = ref('')
const seccionId = ref('')
const circuitoId = ref('')
const mesaId = ref('')

const loading = ref(false)
const error = ref(null)
const resultados = ref(null)

async function fetchResultados() {
  loading.value = true
  error.value = null

  try {
    const params = new URLSearchParams()
    if (anioEleccion.value) params.append('anioEleccion', anioEleccion.value)
    if (tipoRecuento.value) params.append('tipoRecuento', tipoRecuento.value)
    if (tipoEleccion.value) params.append('tipoEleccion', tipoEleccion.value)
    if (categoriaId.value) params.append('categoriaId', categoriaId.value)
    if (distritoId.value) params.append('distritoId', distritoId.value)
    if (seccionProvincialId.value) params.append('seccionProvincialId', seccionProvincialId.value)
    if (seccionId.value) params.append('seccionId', seccionId.value)
    if (circuitoId.value) params.append('circuitoId', circuitoId.value)
    if (mesaId.value) params.append('mesaId', mesaId.value)

    const url = `https://resultados.mininterior.gob.ar/api/resultados/getResultados?${params.toString()}`
    const response = await fetch(url)

    if (!response.ok) {
      throw new Error(`Error en la respuesta: ${response.status} ${response.statusText}`)
    }

    const data = await response.json()

    resultados.value = data
  } catch (e) {
    error.value = e.message || 'Error al obtener resultados'
  } finally {
    loading.value = false
  }
}

const chartOptionsBar = computed(() => ({
  responsive: true,
  maintainAspectRatio: false,
  indexAxis: 'y',
  plugins: {
    legend: { display: false },
    tooltip: {
      callbacks: {
        label: function(context) {
          return `${context.raw.toLocaleString()} votos (${context.dataset.percentages[context.dataIndex]}%)`
        }
      }
    },
    datalabels: {
      color: isDark.value ? 'white' : 'black',
      font: { weight: 'bold' },
      formatter: function(value, context) {
        return `${value.toLocaleString()} (${context.dataset.percentages[context.dataIndex]}%)`
      },
      anchor: 'end',
      align: 'end'
    }
  },
  scales: {
    x: {
      title: {
        display: true,
        text: 'Votos'
      }
    }
  }
}))

const chartDataBar = computed(() => {
  if (!resultados.value?.valoresTotalizadosPositivos) {
    return { labels: [], datasets: [] }
  }

  const totales = resultados.value.valoresTotalizadosPositivos
      .sort((a, b) => b.votos - a.votos)

  const labels = totales.map(v => v.nombreAgrupacion)
  const data = totales.map(v => v.votos)
  const percentages = totales.map(v => v.votosPorcentaje.toFixed(1))

  return {
    labels,
    datasets: [
      {
        data,
        percentages,
        backgroundColor: [
          colors.indigo[500],
          colors.blue[500],
          colors.teal[500],
          colors.yellow[500],
          colors.orange[500],
          colors.red[500],
          colors.purple[500],
          colors.pink[500],
        ]
      }
    ]
  }
})

const chartOptionsPie = computed(() => ({
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: {
      position: 'right'
    },
    tooltip: {
      callbacks: {
        label: function(context) {
          return `${context.label}: ${context.raw.toLocaleString()} votos (${context.dataset.percentages[context.dataIndex]}%)`
        }
      }
    },
    datalabels: {
      color: 'white',
      font: { weight: 'bold' },
      formatter: function(value, context) {
        return context.dataset.percentages[context.dataIndex] + '%'
      }
    }
  }
}))

const chartDataPie = computed(() => {
  if (!resultados.value?.valoresTotalizadosPositivos) return { labels: [], datasets: [] }

  const labels = resultados.value.valoresTotalizadosPositivos.map(v => v.nombreAgrupacion)
  const data = resultados.value.valoresTotalizadosPositivos.map(v => v.votos)
  const percentages = resultados.value.valoresTotalizadosPositivos.map(v => v.votosPorcentaje.toFixed(1))

  return {
    labels,
    datasets: [
      {
        data,
        percentages,
        backgroundColor: [
          colors.indigo[500],
          colors.blue[500],
          colors.teal[500],
          colors.yellow[500],
          colors.orange[500],
          colors.red[500],
          colors.purple[500],
          colors.pink[500],
        ],
        borderColor: isDark.value ? colors.gray[800] : colors.gray[200],
      }
    ]
  }
})

const chartOptionsOtros = computed(() => ({
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: {
      position: 'right'
    },
    tooltip: {
      callbacks: {
        label: function(context) {
          return `${context.label}: ${context.raw.toLocaleString()} votos (${context.dataset.percentages[context.dataIndex]}%)`
        }
      }
    },
    datalabels: {
      color: isDark.value ? 'white' : 'black',
      font: { weight: 'bold' },
      formatter: function(value, context) {
        return context.dataset.percentages[context.dataIndex] + '%'
      }
    }
  }
}))

const chartDataOtros = computed(() => {
  if (!resultados.value?.valoresTotalizadosOtros) return { labels: [], datasets: [] }

  const otros = resultados.value?.valoresTotalizadosOtros

  const labels = [
    'Votos Nulos',
    'Votos en Blanco',
    'Votos Recurridos/Impugnados'
  ]

  const data = [
    otros?.votosNulos,
    otros?.votosEnBlanco,
    otros?.votosRecurridosComandoImpugnados
  ]

  const percentages = [
    otros?.votosNulosPorcentaje?.toFixed(1),
    otros?.votosEnBlancoPorcentaje?.toFixed(1),
    otros?.votosRecurridosComandoImpugnadosPorcentaje?.toFixed(1)
  ]

  return {
    labels,
    datasets: [
      {
        data,
        percentages,
        backgroundColor: isDark.value ? [
          colors.gray[800],
          colors.gray[700],
          colors.gray[600],
        ] : [
          colors.gray[500],
          colors.gray[400],
          colors.gray[300],
        ],
        borderColor: isDark.value ? colors.gray[800] : colors.gray[200],
      }
    ]
  }
})

onMounted(() => {
  fetchResultados()
})

watch([anioEleccion, tipoRecuento, tipoEleccion, categoriaId, distritoId, seccionProvincialId, seccionId, circuitoId, mesaId], () => {
  fetchResultados()
}, { deep: true })
</script>

<template>
  <div class="relative space-y-6">
    <ExamplesExampleToolbar :sticky="false">
      <div class="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3">
        <UFormField label="Año Elección">
          <USelect
            v-model="anioEleccion"
            :items="['2011', '2013', '2015', '2017', '2019', '2021', '2023']"
            class="w-full"
          />
        </UFormField>
        <UFormField label="Tipo Recuento">
          <USelect
            v-model="tipoRecuento"
            :items="[{ label: 'Recuento Provisional', value: '1' }]"
            value-key="value"
            class="w-full"
          />
        </UFormField>
        <UFormField label="Tipo Elección">
          <USelect
            v-model="tipoEleccion"
            :items="[
              { label: 'PASO', value: '1' },
              { label: 'Elecciones Generales', value: '2' },
              { label: 'Segunda Vuelta', value: '3' },
            ]"
            value-key="value"
            class="w-full"
          />
        </UFormField>
        <UFormField label="Categoría">
          <USelect
            v-model="categoriaId"
            :items="[
              { label: 'Presidente', value: '1' },
              { label: 'Senadores Nacionales', value: '2' },
              { label: 'Diputados Nacionales', value: '3' },
              { label: 'Gobernador', value: '4' },
              { label: 'Legisladores Provinciales', value: '5' },
            ]"
            value-key="value"
            class="w-full"
          />
        </UFormField>
        <UFormField label="Distrito">
          <UInput v-model="distritoId" placeholder="Ej: 1" class="w-full" />
        </UFormField>
        <UFormField label="Sección Provincial">
          <UInput v-model="seccionProvincialId" placeholder="Ej: 0" class="w-full" />
        </UFormField>
        <UFormField label="Sección">
          <UInput v-model="seccionId" placeholder="Ej: 3" class="w-full" />
        </UFormField>
        <UFormField label="Circuito">
          <UInput v-model="circuitoId" placeholder="Ej: 000039" class="w-full" />
        </UFormField>
        <UFormField label="Mesa">
          <UInput v-model="mesaId" placeholder="Ej: 1244" class="w-full" />
        </UFormField>
      </div>
    </ExamplesExampleToolbar>

    <ExamplesExampleLoading v-if="loading" />
    <ExamplesExampleError v-else-if="error" :message="error" :retryable="false" />

    <div v-else-if="resultados" class="flex flex-col space-y-6">
      <div class="space-y-4">
        <h3 class="!mt-0">Estado del Recuento</h3>
        <div class="grid grid-cols-1 gap-4 md:grid-cols-3">
          <UCard variant="subtle">
            <h4 class="!mt-0 text-sm text-muted">Mesas</h4>
            <div class="flex items-center justify-between">
              <div>
                <div class="text-2xl font-bold">{{ resultados.estadoRecuento.mesasTotalizadas.toLocaleString() }}</div>
                <div v-if="Number(resultados.estadoRecuento.mesasEsperadas) > 0" class="text-sm text-muted">
                  de {{ resultados.estadoRecuento.mesasEsperadas }}
                </div>
              </div>
              <UBadge v-if="Number(resultados.estadoRecuento.mesasEsperadas) > 0" color="primary" variant="subtle" size="lg">
                {{ resultados.estadoRecuento.mesasTotalizadasPorcentaje.toFixed(1) }}%
              </UBadge>
            </div>
          </UCard>
          <UCard variant="subtle">
            <h4 class="!mt-0 text-sm text-muted">Electores</h4>
            <div class="text-2xl font-bold">{{ resultados.estadoRecuento.cantidadElectores.toLocaleString() }}</div>
          </UCard>
          <UCard variant="subtle">
            <h4 class="!mt-0 text-sm text-muted">Participación</h4>
            <div class="flex items-center justify-between">
              <div>
                <div class="text-2xl font-bold">{{ resultados.estadoRecuento.cantidadVotantes.toLocaleString() }}</div>
                <div class="text-sm text-muted">votantes</div>
              </div>
              <UBadge color="primary" variant="subtle" size="lg">
                {{ resultados?.estadoRecuento?.participacionPorcentaje?.toFixed(1) }}%
              </UBadge>
            </div>
          </UCard>
        </div>
        <div class="text-sm text-muted-foreground">
          Última actualización: {{ new Date(resultados.fechaTotalizacion).toLocaleString() }}
        </div>
      </div>

      <h3>Resultados por Agrupación Política</h3>

      <div class="grid grid-cols-1 gap-6">
        <div>
          <Bar :data="chartDataBar" :options="chartOptionsBar" :height="300" />
        </div>
        <div>
          <Pie :data="chartDataPie" :options="chartOptionsPie" :height="300" />
        </div>
      </div>

      <table>
        <thead>
          <tr>
            <th>Agrupación</th>
            <th>Votos</th>
            <th>Porcentaje</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="agrupacion in resultados.valoresTotalizadosPositivos" :key="agrupacion.idAgrupacion">
            <td>{{ agrupacion.nombreAgrupacion }}</td>
            <td class="text-right font-mono">{{ agrupacion.votos?.toLocaleString() }}</td>
            <td class="text-right font-mono">{{ agrupacion.votosPorcentaje?.toFixed(1) }}%</td>
          </tr>
        </tbody>
      </table>

      <h3>Otros Resultados</h3>

      <div class="grid grid-cols-1 gap-6">
        <div>
          <Doughnut :data="chartDataOtros" :options="chartOptionsOtros" :height="250" />
        </div>
        <div v-if="resultados.valoresTotalizadosOtros">
          <table>
            <thead>
              <tr>
                <th>Tipo</th>
                <th>Votos</th>
                <th>Porcentaje</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Votos Nulos</td>
                <td class="text-right font-mono">{{ resultados.valoresTotalizadosOtros.votosNulos.toLocaleString() }}</td>
                <td class="text-right font-mono">{{ resultados.valoresTotalizadosOtros?.votosNulosPorcentaje?.toFixed(1) }}%</td>
              </tr>
              <tr>
                <td>Votos en Blanco</td>
                <td class="text-right font-mono">{{ resultados.valoresTotalizadosOtros?.votosEnBlanco?.toLocaleString() }}</td>
                <td class="text-right font-mono">{{ resultados.valoresTotalizadosOtros?.votosEnBlancoPorcentaje?.toFixed(1) }}%</td>
              </tr>
              <tr>
                <td>Votos Recurridos/Impugnados</td>
                <td class="text-right font-mono">{{ resultados.valoresTotalizadosOtros?.votosRecurridosComandoImpugnados?.toLocaleString() }}</td>
                <td class="text-right font-mono">{{ resultados.valoresTotalizadosOtros?.votosRecurridosComandoImpugnadosPorcentaje?.toFixed(1) }}%</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <div v-else class="p-4 bg-muted text-gray-700 dark:text-gray-300 rounded my-4">
      Seleccione los parámetros y haga clic en "Buscar" para ver los resultados electorales.
    </div>
  </div>
</template>
