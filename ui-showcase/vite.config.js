import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import ui from '@nuxt/ui/vite'
import { resolve } from 'node:path'

// One build: the switcher (index.html), the same gene.iobio screen in four libraries, and three Nuxt UI theme directions.
const pages = ['index', 'vuetify', 'nuxtui', 'element', 'naive', 'dash-clinical', 'dash-analyst', 'dash-teaching']

export default defineConfig({
  base: './',
  plugins: [
    vue(),
    ui({
      router: false,
      colorMode: false,
      ui: { colors: { primary: 'iobio', neutral: 'slate' } },
      // Bundle the lucide icons the page uses, so it works without the Iconify API.
      icon: { clientBundle: { scan: true } }
    })
  ],
  build: {
    chunkSizeWarningLimit: 2000,
    rollupOptions: { input: Object.fromEntries(pages.map(p => [p, resolve(import.meta.dirname, `${p}.html`)])) }
  }
})
