export function useSiteSpec() {
  const { currentSite } = useTenant()
  const route = useRoute()
  const requestFetch = useRequestFetch()

  const subdomain = computed(() => currentSite.value?.subdomain ?? 'portal')

  return useAsyncData<Record<string, any> | null>(
    () => `spec:${subdomain.value}`,
    async () => {
      if (!currentSite.value) {
        return null
      }

      const query: Record<string, string> = {}
      if (typeof route.query.__site === 'string') {
        query.__site = route.query.__site
      }

      return await requestFetch<Record<string, any>>('/api/spec', { query })
    },
    {
      watch: [subdomain],
    },
  )
}
