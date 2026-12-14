import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import ui from '@nuxt/ui/vite'
import { resolve } from 'node:path'

// One build, five pages: the switcher (index.html) and the same gene.iobio screen in each library.
const pages = ['index', 'vuetify', 'nuxtui', 'element', 'naive']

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
