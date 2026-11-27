import { useTheme } from 'v-openapi'

export default defineNuxtPlugin(() => {
  const { themeCookie, setDark } = useColorTheme()
  const vpDark = useTheme().isDark

  // If a shared cross-subdomain cookie exists, align v-openapi's isDark with it
  if (themeCookie.value === 'dark' && !vpDark.value) {
    setDark(true)
  }
  else if (themeCookie.value === 'light' && vpDark.value) {
    setDark(false)
  }
})
