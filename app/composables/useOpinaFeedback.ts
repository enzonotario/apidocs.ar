type OpinaApi = {
  show: (surveyId?: string) => void
  prompt: (surveyId?: string) => void
  hide: () => void
}

export function useOpinaFeedback() {
  const config = useRuntimeConfig()
  const opinaEnabled = computed(() => Boolean(
    String(config.public.opinaUrl || '').trim()
    && String(config.public.opinaKey || '').trim(),
  ))

  function openOpinaFeedback() {
    if (!import.meta.client) return
    const w = window as Window & { Opina?: OpinaApi }
    const surveyId = String(config.public.opinaCsatSurveyId || '').trim() || undefined
    w.Opina?.show(surveyId)
  }

  return {
    opinaEnabled,
    openOpinaFeedback,
  }
}
