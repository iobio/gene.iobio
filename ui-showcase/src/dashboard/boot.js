// Start one direction: apply its app config before mount, set dark and mode on <html>, mount the shared screen.
import { createApp } from 'vue'
import ui from '@nuxt/ui/vue-plugin'
import App from './App.vue'
import { useMode } from './useMode.js'

const merge = (a, b) => { for (const [k, v] of Object.entries(b)) a[k] = v && typeof v === 'object' && !Array.isArray(v) ? merge(a[k] ?? {}, v) : v; return a }

export function boot(theme) {
  const root = document.documentElement
  root.classList.toggle('dark', theme.dark)
  root.style.colorScheme = theme.dark ? 'dark' : 'light'
  useMode().mode.value = theme.mode
  merge(useAppConfig().ui, theme.ui)
  createApp(App, { theme }).use(ui).mount('#app')
}
