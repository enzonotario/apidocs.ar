<script setup lang="ts">
export type IolExampleKind
  = | 'health'
    | 'token'
    | 'portafolio'
    | 'estadoCuenta'
    | 'operaciones'
    | 'operacionDetalle'
    | 'operacionCancelar'
    | 'comprar'
    | 'vender'
    | 'titulo'
    | 'opciones'
    | 'instrumentos'
    | 'panelCotizaciones'
    | 'paneles'
    | 'cotizacion'
    | 'serieHistorica'

const props = defineProps<{
  kind: IolExampleKind
}>()

const bearerToken = ref('')
const liveLoading = ref(false)
const liveError = ref<string | null>(null)
const liveResponse = ref<any>(null)

// Order simulator state for comprar / vender
const orderSymbol = ref('GGAL')
const orderQty = ref(10)
const orderPrice = ref(6850)
const orderTotal = computed(() => Number(orderQty.value || 0) * Number(orderPrice.value || 0))

const SAMPLE_PORTAFOLIO = [
  { simbolo: 'GGAL', tipo: 'Acciones', cantidad: 120, ultimoPrecio: 6850, valorizado: 822000, variacion: 2.85 },
  { simbolo: 'YPFD', tipo: 'Acciones', cantidad: 25, ultimoPrecio: 41200, valorizado: 1030000, variacion: 1.42 },
  { simbolo: 'AL30', tipo: 'Bonos', cantidad: 1500, ultimoPrecio: 795, valorizado: 1192500, variacion: -0.65 },
  { simbolo: 'AAPL', tipo: 'CEDEARs', cantidad: 40, ultimoPrecio: 14800, valorizado: 592000, variacion: 0.95 },
  { simbolo: 'NVDA', tipo: 'CEDEARs', cantidad: 30, ultimoPrecio: 11900, valorizado: 357000, variacion: 3.12 },
]

const SAMPLE_CUENTAS = [
  { numero: '104829', tipo: 'Inversión Argentina', moneda: 'ARS', disponible: 485200, comprometido: 120000, total: 605200, estado: 'operable' },
  { numero: '104830', tipo: 'Inversión Argentina USD', moneda: 'USD', disponible: 1250.5, comprometido: 0, total: 1250.5, estado: 'operable' },
  { numero: '204829', tipo: 'Inversión EEUU', moneda: 'USD', disponible: 3420, comprometido: 250, total: 3670, estado: 'operable' },
]

const SAMPLE_OPERACIONES = [
  { numero: 9841201, fecha: '2026-11-27 14:32', tipo: 'Compra', simbolo: 'GGAL', cantidad: 50, precio: 6820, monto: 341000, estado: 'terminada' },
  { numero: 9841255, fecha: '2026-11-27 15:10', tipo: 'Venta', simbolo: 'AL30', cantidad: 500, precio: 798, monto: 399000, estado: 'terminada' },
  { numero: 9841310, fecha: '2026-11-28 11:05', tipo: 'Compra', simbolo: 'AAPL', cantidad: 10, precio: 14750, monto: 147500, estado: 'en_proceso' },
  { numero: 9841342, fecha: '2026-11-28 11:20', tipo: 'Compra', simbolo: 'YPFD', cantidad: 5, precio: 40500, monto: 202500, estado: 'cancelada' },
]

const SAMPLE_PANEL = [
  { simbolo: 'GGAL', ultimoPrecio: 6850, variacionPorcentual: 2.85, compra: 6840, venta: 6855, volumen: 1842300 },
  { simbolo: 'YPFD', ultimoPrecio: 41200, variacionPorcentual: 1.42, compra: 41150, venta: 41250, volumen: 412500 },
  { simbolo: 'PAMP', ultimoPrecio: 3890, variacionPorcentual: -0.51, compra: 3880, venta: 3895, volumen: 952100 },
  { simbolo: 'BMA', ultimoPrecio: 9420, variacionPorcentual: 3.18, compra: 9400, venta: 9430, volumen: 623400 },
  { simbolo: 'TXAR', ultimoPrecio: 1045, variacionPorcentual: -1.12, compra: 1040, venta: 1050, volumen: 1204000 },
]

const SAMPLE_OPCIONES = [
  { simbolo: 'GFGC7000DI', tipoOpcion: 'Call', strike: 7000, vencimiento: '2026-12-18', ultimoPrecio: 345, variacion: 8.4 },
  { simbolo: 'GFGC7400DI', tipoOpcion: 'Call', strike: 7400, vencimiento: '2026-12-18', ultimoPrecio: 182, variacion: 5.2 },
  { simbolo: 'GFGV6600DI', tipoOpcion: 'Put', strike: 6600, vencimiento: '2026-12-18', ultimoPrecio: 128, variacion: -4.1 },
  { simbolo: 'GFGV6200DI', tipoOpcion: 'Put', strike: 6200, vencimiento: '2026-12-18', ultimoPrecio: 56, variacion: -6.8 },
]

const SAMPLE_SERIE = [
  { fecha: '2026-11-18', apertura: 6420, maximo: 6510, minimo: 6390, cierre: 6490, volumen: 1420000 },
  { fecha: '2026-11-19', apertura: 6500, maximo: 6620, minimo: 6480, cierre: 6580, volumen: 1580000 },
  { fecha: '2026-11-20', apertura: 6590, maximo: 6670, minimo: 6520, cierre: 6610, volumen: 1310000 },
  { fecha: '2026-11-24', apertura: 6620, maximo: 6750, minimo: 6600, cierre: 6720, volumen: 1690000 },
  { fecha: '2026-11-25', apertura: 6730, maximo: 6810, minimo: 6690, cierre: 6790, volumen: 1750000 },
  { fecha: '2026-11-26', apertura: 6800, maximo: 6880, minimo: 6760, cierre: 6850, volumen: 1842300 },
]

const SAMPLE_PUNTAS = [
  { cantCompra: 450, precioCompra: 6840, precioVenta: 6855, cantVenta: 320 },
  { cantCompra: 1200, precioCompra: 6830, precioVenta: 6860, cantVenta: 890 },
  { cantCompra: 800, precioCompra: 6820, precioVenta: 6870, cantVenta: 1500 },
  { cantCompra: 2100, precioCompra: 6800, precioVenta: 6885, cantVenta: 600 },
]

const SAMPLE_INSTRUMENTOS = [
  { instrumento: 'acciones', pais: 'argentina' },
  { instrumento: 'bonos', pais: 'argentina' },
  { instrumento: 'cedears', pais: 'argentina' },
  { instrumento: 'opciones', pais: 'argentina' },
  { instrumento: 'obligacionesNegociables', pais: 'argentina' },
  { instrumento: 'letras', pais: 'argentina' },
  { instrumento: 'cauciones', pais: 'argentina' },
]

const SAMPLE_PANELES = [
  { panel: 'Merval', instrumento: 'acciones', pais: 'argentina' },
  { panel: 'Panel General', instrumento: 'acciones', pais: 'argentina' },
  { panel: 'Merval 25', instrumento: 'acciones', pais: 'argentina' },
  { panel: 'Merval Argentina', instrumento: 'acciones', pais: 'argentina' },
  { panel: 'Burcap', instrumento: 'acciones', pais: 'argentina' },
]

async function pingHealth() {
  liveLoading.value = true
  liveError.value = null
  const started = performance.now()
  try {
    const res = await fetch('https://api.invertironline.com/healthcheck')
    const elapsed = Math.round(performance.now() - started)
    liveResponse.value = { status: res.status, ok: res.ok, latencyMs: elapsed }
  }
  catch (err: any) {
    liveError.value = err?.message || 'No se pudo consultar /healthcheck desde el navegador (posible restricción CORS).'
  }
  finally {
    liveLoading.value = false
  }
}

const portafolioByType = computed(() => {
  const map = new Map<string, number>()
  for (const row of SAMPLE_PORTAFOLIO) {
    map.set(row.tipo, (map.get(row.tipo) ?? 0) + row.valorizado)
  }
  return {
    labels: [...map.keys()],
    values: [...map.values()],
  }
})

function varColor(v: number) {
  return Number(v) >= 0 ? ('success' as const) : ('error' as const)
}

function statusColor(s: string) {
  if (s === 'terminada' || s === 'operable') return 'success' as const
  if (s === 'en_proceso') return 'warning' as const
  return 'error' as const
}
</script>

<template>
  <div class="space-y-4">
    <UAlert
      v-if="kind !== 'health'"
      color="info"
      variant="subtle"
      icon="i-lucide-key-round"
      title="Vista exploratoria con datos de ejemplo"
      description="Los endpoints de InvertirOnline requieren autenticación Bearer OAuth2. Esta vista muestra cómo explorar y visualizar la respuesta real de este endpoint."
    />

    <!-- HEALTH CHECK -->
    <template v-if="kind === 'health'">
      <UCard variant="outline" :ui="{ body: 'p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3' }">
        <div>
          <h3 class="!my-0 text-base font-semibold">
            Verificar estado de la API IOL
          </h3>
          <p class="mt-0.5 text-xs text-[var(--vp-c-text-2,#67676c)]">
            Ejecuta un GET directo a https://api.invertironline.com/healthcheck
          </p>
        </div>
        <UButton icon="i-lucide-activity" :loading="liveLoading" @click="pingHealth">
          Probar /healthcheck
        </UButton>
      </UCard>

      <ExamplesExampleError v-if="liveError" :message="liveError" @retry="pingHealth" />
      <ExamplesExampleKeyValueCard
        title="Estado del servicio"
        :items="[
          { label: 'Endpoint', value: 'GET /healthcheck', mono: true },
          { label: 'Estado', value: liveResponse ? (liveResponse.ok ? 'Operativo' : `HTTP ${liveResponse.status}`) : '200 OK (esperado)', badge: true, badgeColor: liveResponse && !liveResponse.ok ? 'error' : 'success' },
          { label: 'Latencia', value: liveResponse ? `${liveResponse.latencyMs} ms` : '—' },
        ]"
      />
    </template>

    <!-- TOKEN -->
    <template v-else-if="kind === 'token'">
      <ExamplesExampleKeyValueCard
        title="Respuesta de POST /token (OAuth2 Password / Refresh)"
        subtitle="Enviá Content-Type: application/x-www-form-urlencoded con username, password y grant_type=password"
        :items="[
          { label: 'token_type', value: 'bearer', badge: true, badgeColor: 'info' },
          { label: 'expires_in', value: '900 segundos (15 min)', badge: true, badgeColor: 'warning' },
          { label: 'access_token', value: 'eyJhbGciOiJIUzI1NiIs...', mono: true },
          { label: 'refresh_token', value: 'dG9rZW5fcmVmcmVzaA...', mono: true },
          { label: '.issued', value: 'Sat, 28 Nov 2026 14:00:00 GMT' },
          { label: '.expires', value: 'Sat, 28 Nov 2026 14:15:00 GMT' },
        ]"
      />
    </template>

    <!-- PORTAFOLIO -->
    <template v-else-if="kind === 'portafolio'">
      <ExamplesExampleStatsGrid
        :columns="3"
        :items="[
          { label: 'Valuación total (ARS)', value: '$3.993.500', icon: 'i-lucide-wallet' },
          { label: 'Activos en cartera', value: SAMPLE_PORTAFOLIO.length, icon: 'i-lucide-briefcase' },
          { label: 'Rendimiento diario est.', value: '+1,48%', badge: 'Positivo', badgeColor: 'success' },
        ]"
      />
      <ExamplesExampleBarChart
        title="Distribución valuada por tipo de activo"
        :labels="portafolioByType.labels"
        :values="portafolioByType.values"
        dataset-label="Valuación ARS"
        :height="240"
      />
      <ExamplesExampleDataTable
        title="Tenencias del portafolio"
        :rows="SAMPLE_PORTAFOLIO"
        :columns="[
          { key: 'simbolo', label: 'Símbolo', badge: true },
          { key: 'tipo', label: 'Tipo' },
          { key: 'cantidad', label: 'Cantidad', align: 'right' },
          { key: 'ultimoPrecio', label: 'Último ($)', align: 'right', format: v => `$${Number(v).toLocaleString('es-AR')}` },
          { key: 'valorizado', label: 'Valorizado ($)', align: 'right', format: v => `$${Number(v).toLocaleString('es-AR')}` },
          { key: 'variacion', label: 'Var. %', align: 'right', badge: true, badgeColor: varColor, format: v => `${Number(v) >= 0 ? '+' : ''}${v}%` },
        ]"
      />
    </template>

    <!-- ESTADO DE CUENTA -->
    <template v-else-if="kind === 'estadoCuenta'">
      <ExamplesExampleStatsGrid
        :columns="3"
        :items="[
          { label: 'Disponible ARS', value: '$485.200', icon: 'i-lucide-banknote' },
          { label: 'Disponible USD (AR)', value: 'US$ 1.250,50', icon: 'i-lucide-dollar-sign' },
          { label: 'Disponible USD (EEUU)', value: 'US$ 3.420,00', icon: 'i-lucide-globe' },
        ]"
      />
      <ExamplesExampleDataTable
        title="Cuentas y saldos"
        :rows="SAMPLE_CUENTAS"
        :columns="[
          { key: 'numero', label: 'N° Cuenta', badge: true },
          { key: 'tipo', label: 'Tipo de cuenta' },
          { key: 'moneda', label: 'Moneda', badge: true },
          { key: 'disponible', label: 'Disponible', align: 'right', format: v => Number(v).toLocaleString('es-AR') },
          { key: 'comprometido', label: 'Comprometido', align: 'right', format: v => Number(v).toLocaleString('es-AR') },
          { key: 'estado', label: 'Estado', badge: true, badgeColor: statusColor },
        ]"
      />
    </template>

    <!-- OPERACIONES -->
    <template v-else-if="kind === 'operaciones'">
      <ExamplesExampleStatsGrid
        :columns="3"
        :items="[
          { label: 'Órdenes listadas', value: SAMPLE_OPERACIONES.length, icon: 'i-lucide-list-ordered' },
          { label: 'Terminadas', value: 2, badge: 'OK', badgeColor: 'success' },
          { label: 'En proceso', value: 1, badge: 'Pendiente', badgeColor: 'warning' },
        ]"
      />
      <ExamplesExampleDataTable
        title="Historial de operaciones"
        :rows="SAMPLE_OPERACIONES"
        :columns="[
          { key: 'numero', label: 'N° Orden', badge: true },
          { key: 'fecha', label: 'Fecha' },
          { key: 'tipo', label: 'Tipo', badge: true, badgeColor: v => v === 'Compra' ? 'info' : 'secondary' },
          { key: 'simbolo', label: 'Símbolo', badge: true },
          { key: 'cantidad', label: 'Cant.', align: 'right' },
          { key: 'monto', label: 'Monto ($)', align: 'right', format: v => `$${Number(v).toLocaleString('es-AR')}` },
          { key: 'estado', label: 'Estado', badge: true, badgeColor: statusColor },
        ]"
      />
    </template>

    <!-- OPERACION DETALLE / CANCELAR -->
    <template v-else-if="kind === 'operacionDetalle' || kind === 'operacionCancelar'">
      <ExamplesExampleKeyValueCard
        :title="kind === 'operacionCancelar' ? 'Resultado de cancelación de orden' : 'Detalle de la operación #9841201'"
        :items="[
          { label: 'Número de orden', value: 9841201, mono: true },
          { label: 'Símbolo', value: 'GGAL', badge: true },
          { label: 'Mercado', value: 'bCBA' },
          { label: 'Cantidad', value: 50 },
          { label: 'Precio límite', value: '$6.820' },
          { label: 'Estado', value: kind === 'operacionCancelar' ? 'cancelada' : 'terminada', badge: true, badgeColor: kind === 'operacionCancelar' ? 'error' : 'success' },
        ]"
      />
    </template>

    <!-- COMPRAR / VENDER -->
    <template v-else-if="kind === 'comprar' || kind === 'vender'">
      <div class="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <UCard variant="outline" :ui="{ body: 'p-4 sm:p-5 space-y-3' }">
          <h3 class="!my-0 text-base font-semibold">
            Simulador de orden de {{ kind === 'comprar' ? 'Compra' : 'Venta' }}
          </h3>
          <UFormField label="Símbolo">
            <UInput v-model="orderSymbol" class="w-full" />
          </UFormField>
          <div class="grid grid-cols-2 gap-3">
            <UFormField label="Cantidad">
              <UInput v-model.number="orderQty" type="number" min="1" class="w-full" />
            </UFormField>
            <UFormField label="Precio límite ($)">
              <UInput v-model.number="orderPrice" type="number" min="0" class="w-full" />
            </UFormField>
          </div>
          <div class="flex items-center justify-between rounded-md border border-[var(--vp-c-divider,#e2e2e3)] p-3 text-sm">
            <span class="text-[var(--vp-c-text-2,#67676c)]">Monto estimado</span>
            <strong class="tabular-nums">${{ orderTotal.toLocaleString('es-AR') }}</strong>
          </div>
        </UCard>

        <UCard variant="outline" :ui="{ body: 'p-4 sm:p-5 space-y-3' }">
          <h3 class="!my-0 text-base font-semibold">
            Payload JSON de ejemplo
          </h3>
          <pre class="overflow-x-auto rounded-md bg-[var(--vp-c-bg-soft,#f6f6f7)] p-3 text-xs"><code>{{ JSON.stringify({
            mercado: 'bCBA',
            simbolo: orderSymbol,
            cantidad: orderQty,
            precio: orderPrice,
            plazo: 't1',
            validez: '2026-11-30T17:00:00',
          }, null, 2) }}</code></pre>
        </UCard>
      </div>
    </template>

    <!-- PANEL COTIZACIONES -->
    <template v-else-if="kind === 'panelCotizaciones'">
      <ExamplesExampleStatsGrid
        :columns="3"
        :items="[
          { label: 'Panel', value: 'Merval (AR)', icon: 'i-lucide-bar-chart-3' },
          { label: 'Alzas / Bajas', value: '3 / 2', badge: '+60% alzas', badgeColor: 'success' },
          { label: 'Mayor suba', value: 'BMA (+3,18%)', icon: 'i-lucide-trending-up' },
        ]"
      />
      <ExamplesExampleDataTable
        title="Panel de cotizaciones"
        :rows="SAMPLE_PANEL"
        :columns="[
          { key: 'simbolo', label: 'Símbolo', badge: true },
          { key: 'ultimoPrecio', label: 'Último ($)', align: 'right', format: v => `$${Number(v).toLocaleString('es-AR')}` },
          { key: 'variacionPorcentual', label: 'Var. %', align: 'right', badge: true, badgeColor: varColor, format: v => `${Number(v) >= 0 ? '+' : ''}${v}%` },
          { key: 'compra', label: 'Compra', align: 'right', format: v => `$${Number(v).toLocaleString('es-AR')}` },
          { key: 'venta', label: 'Venta', align: 'right', format: v => `$${Number(v).toLocaleString('es-AR')}` },
          { key: 'volumen', label: 'Volumen', align: 'right', format: v => Number(v).toLocaleString('es-AR') },
        ]"
      />
    </template>

    <!-- COTIZACION INDIVIDUAL -->
    <template v-else-if="kind === 'cotizacion'">
      <ExamplesExampleStatsGrid
        :columns="4"
        :items="[
          { label: 'Último precio (GGAL)', value: '$6.850', badge: '+2,85%', badgeColor: 'success' },
          { label: 'Apertura', value: '$6.700', icon: 'i-lucide-door-open' },
          { label: 'Máximo / Mínimo', value: '$6.880 / $6.690', icon: 'i-lucide-arrow-up-down' },
          { label: 'Volumen nominal', value: '1.842.300', icon: 'i-lucide-bar-chart-2' },
        ]"
      />
      <ExamplesExampleDataTable
        title="Caja de puntas (Order Book)"
        :rows="SAMPLE_PUNTAS"
        :searchable="false"
        :columns="[
          { key: 'cantCompra', label: 'Cant. Compra', align: 'right' },
          { key: 'precioCompra', label: 'Precio Compra', align: 'right', badge: true, badgeColor: () => 'success', format: v => `$${Number(v).toLocaleString('es-AR')}` },
          { key: 'precioVenta', label: 'Precio Venta', align: 'right', badge: true, badgeColor: () => 'error', format: v => `$${Number(v).toLocaleString('es-AR')}` },
          { key: 'cantVenta', label: 'Cant. Venta', align: 'right' },
        ]"
      />
    </template>

    <!-- SERIE HISTORICA -->
    <template v-else-if="kind === 'serieHistorica'">
      <ExamplesExampleBarChart
        title="Precio de cierre diario — GGAL (ejemplo)"
        :labels="SAMPLE_SERIE.map(s => s.fecha)"
        :values="SAMPLE_SERIE.map(s => s.cierre)"
        dataset-label="Cierre ARS"
        :height="260"
      />
      <ExamplesExampleDataTable
        title="Serie histórica OHLC"
        :rows="SAMPLE_SERIE"
        :columns="[
          { key: 'fecha', label: 'Fecha', badge: true },
          { key: 'apertura', label: 'Apertura', align: 'right', format: v => `$${Number(v).toLocaleString('es-AR')}` },
          { key: 'maximo', label: 'Máximo', align: 'right', format: v => `$${Number(v).toLocaleString('es-AR')}` },
          { key: 'minimo', label: 'Mínimo', align: 'right', format: v => `$${Number(v).toLocaleString('es-AR')}` },
          { key: 'cierre', label: 'Cierre', align: 'right', format: v => `$${Number(v).toLocaleString('es-AR')}` },
          { key: 'volumen', label: 'Volumen', align: 'right', format: v => Number(v).toLocaleString('es-AR') },
        ]"
      />
    </template>

    <!-- OPCIONES -->
    <template v-else-if="kind === 'opciones'">
      <ExamplesExampleDataTable
        title="Cadena de opciones — GGAL (ejemplo)"
        :rows="SAMPLE_OPCIONES"
        :columns="[
          { key: 'simbolo', label: 'Contrato', badge: true },
          { key: 'tipoOpcion', label: 'Tipo', badge: true, badgeColor: v => v === 'Call' ? 'success' : 'warning' },
          { key: 'strike', label: 'Base (Strike)', align: 'right', format: v => `$${Number(v).toLocaleString('es-AR')}` },
          { key: 'vencimiento', label: 'Vencimiento' },
          { key: 'ultimoPrecio', label: 'Prima ($)', align: 'right', format: v => `$${Number(v).toLocaleString('es-AR')}` },
          { key: 'variacion', label: 'Var. %', align: 'right', badge: true, badgeColor: varColor, format: v => `${Number(v) >= 0 ? '+' : ''}${v}%` },
        ]"
      />
    </template>

    <!-- TITULO / INSTRUMENTOS / PANELES -->
    <template v-else-if="kind === 'titulo'">
      <ExamplesExampleKeyValueCard
        title="Ficha técnica del título — GGAL"
        :items="[
          { label: 'Símbolo', value: 'GGAL', badge: true },
          { label: 'Descripción', value: 'Grupo Financiero Galicia S.A.' },
          { label: 'Mercado', value: 'BCBA', badge: true, badgeColor: 'info' },
          { label: 'Tipo', value: 'Acciones' },
          { label: 'Moneda', value: 'peso_Argentino' },
          { label: 'Plazo habitual', value: 't1' },
        ]"
      />
    </template>

    <template v-else-if="kind === 'instrumentos'">
      <ExamplesExampleDataTable
        title="Instrumentos disponibles por país"
        :rows="SAMPLE_INSTRUMENTOS"
        :columns="[
          { key: 'instrumento', label: 'Instrumento', badge: true },
          { key: 'pais', label: 'País' },
        ]"
      />
    </template>

    <template v-else-if="kind === 'paneles'">
      <ExamplesExampleDataTable
        title="Paneles disponibles por instrumento"
        :rows="SAMPLE_PANELES"
        :columns="[
          { key: 'panel', label: 'Panel', badge: true },
          { key: 'instrumento', label: 'Instrumento' },
          { key: 'pais', label: 'País' },
        ]"
      />
    </template>
  </div>
</template>
