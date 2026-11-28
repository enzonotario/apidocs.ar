<script setup lang="ts">
const name = ref('Juan Pérez')
const email = ref('juan@ejemplo.com')
const message = ref('Consulta sobre acceso a datos históricos de bonos argentinos.')

const payloadPreview = computed(() => JSON.stringify({
  name: name.value,
  email: email.value,
  message: message.value,
}, null, 2))

const responseItems = [
  { label: 'Método', value: 'POST /contact', badge: true, badgeColor: 'info' as const },
  { label: 'Status esperado', value: '200 OK', badge: true, badgeColor: 'success' as const },
  { label: 'Content-Type', value: 'application/json', mono: true },
]
</script>

<template>
  <div class="space-y-4">
    <UAlert
      color="info"
      variant="subtle"
      icon="i-lucide-mail"
      title="Simulador de payload (sin envío real)"
      description="Este ejemplo arma el JSON requerido por POST /contact para que puedas copiarlo o probarlo desde el Playground sin enviar mensajes de prueba al autor de Data912."
    />

    <div class="grid grid-cols-1 gap-4 lg:grid-cols-2">
      <UCard variant="outline" :ui="{ body: 'p-4 sm:p-5 space-y-3' }">
        <h3 class="!my-0 text-base font-semibold">
          Campos del mensaje
        </h3>
        <UFormField label="Nombre">
          <UInput v-model="name" class="w-full" />
        </UFormField>
        <UFormField label="Email">
          <UInput v-model="email" type="email" class="w-full" />
        </UFormField>
        <UFormField label="Mensaje">
          <UTextarea v-model="message" :rows="3" class="w-full" />
        </UFormField>
      </UCard>

      <UCard variant="outline" :ui="{ body: 'p-4 sm:p-5 space-y-3' }">
        <h3 class="!my-0 text-base font-semibold">
          Body JSON generado
        </h3>
        <pre class="overflow-x-auto rounded-md bg-[var(--vp-c-bg-soft,#f6f6f7)] p-3 text-xs"><code>{{ payloadPreview }}</code></pre>
      </UCard>
    </div>

    <ExamplesExampleKeyValueCard
      title="Respuesta esperada"
      :items="responseItems"
    />
  </div>
</template>
