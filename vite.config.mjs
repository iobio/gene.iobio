import { defineConfig, loadEnv } from 'vite'
import vue from '@vitejs/plugin-vue'
import vuetify from 'vite-plugin-vuetify'
import { fileURLToPath } from 'node:url'

// The app is still served by the static client/index.html (and server/views/index.html),
// which loads a classic <script src="dist/build.js"> plus dist/build.css. To keep the
// existing build.sh / deploy.sh / S3 workflow working, we build the JS entry directly
// (not index.html) into client/dist with fixed, unhashed file names.
//
// Only these keys from .env are exposed to client code as process.env.KEY, mirroring
// what dotenv-webpack did before (it only inlined keys that the code referenced).
const CLIENT_ENV_KEYS = ['EXHIBIT', 'USE_SSL', 'VUE_APP_VERSION']

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const define = {}
  for (const key of CLIENT_ENV_KEYS) {
    define[`process.env.${key}`] = JSON.stringify(env[key])
  }
  const isProduction = mode === 'production' || process.env.NODE_ENV === 'production'
  define['process.env.NODE_ENV'] = JSON.stringify(isProduction ? 'production' : 'development')

  return {
    // Relative base: images and fonts the bundle references resolve next to
    // dist/build.js (dist/assets/...), also when the app is served under a mount path.
    base: './',
    plugins: [
      vue(),
      // Tree-shakes Vuetify: only the components the templates use are bundled.
      vuetify({ autoImport: true }),
    ],
    define,
    resolve: {
      alias: {
        '@': fileURLToPath(new URL('./client/app', import.meta.url)),
      },
    },
    build: {
      outDir: 'client/dist',
      emptyOutDir: true,
      sourcemap: true,
      cssCodeSplit: false,
      // igv and the main bundle are large; this is expected for this app.
      chunkSizeWarningLimit: 6000,
      rollupOptions: {
        input: fileURLToPath(new URL('./client/app/routes.js', import.meta.url)),
        output: {
          format: 'iife',
          inlineDynamicImports: true,
          entryFileNames: 'build.js',
          assetFileNames: (assetInfo) => {
            const name = assetInfo.names && assetInfo.names[0] || assetInfo.name || ''
            if (name.endsWith('.css')) return 'build.css'
            return 'assets/[name].[hash][extname]'
          },
        },
      },
    },
    test: {
      environment: 'jsdom',
      root: 'client',
      include: ['test/**/*.spec.js'],
      setupFiles: ['test/test-setup.js'],
      server: { deps: { inline: ['vuetify'] } },
    },
  }
})
