import type { TenantContext } from '~~/shared/types/site'

export default defineNuxtPlugin(() => {
  const event = useRequestEvent()
  const tenantState = useState<TenantContext>('tenant', () => ({ kind: 'portal' }))

  if (event?.context.tenant) {
    tenantState.value = event.context.tenant
  }
})
