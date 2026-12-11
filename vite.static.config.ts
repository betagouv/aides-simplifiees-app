import type { Plugin } from 'vite'
import { copyFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { IFRAME_SCRIPT_LATEST_VERSION } from '#config/iframe_integration'
import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vite'

const dir = dirname(import.meta.url).replace('file://', '')
const outDir = resolve(dir, 'static/dist')
const simulateurPage = 'simulateurs/entreprise-innovation.html'
const iframeScript = `assets/iframe-integration@${IFRAME_SCRIPT_LATEST_VERSION}.js`

/**
 * Serves the addresses the iframe integration uses on partner sites:
 * /iframe-integration.js, and every path of the simulator from its page,
 * as index.html and 404.html do on GitHub Pages.
 */
function staticSiteRoutes(): Plugin {
  return {
    name: 'static-site-routes',
    configureServer(server) {
      server.middlewares.use((req, _res, next) => {
        const [path, query] = (req.url ?? '').split('?')
        if (path === '/iframe-integration.js') {
          req.url = `/${iframeScript}`
        }
        else if (path.startsWith('/simulateurs/entreprise-innovation') && !path.endsWith('.html')) {
          req.url = `/${simulateurPage}${query ? `?${query}` : ''}`
        }
        next()
      })
    },
    writeBundle() {
      copyFileSync(resolve(outDir, simulateurPage), resolve(outDir, 'index.html'))
      copyFileSync(resolve(outDir, simulateurPage), resolve(outDir, '404.html'))
      copyFileSync(resolve(outDir, iframeScript), resolve(outDir, 'iframe-integration.js'))
    },
  }
}

export default defineConfig({
  root: resolve(dir, 'static'),
  publicDir: resolve(dir, 'public'),
  plugins: [vue(), staticSiteRoutes()],
  resolve: {
    alias: [
      { find: '@inertiajs/vue3', replacement: resolve(dir, 'static/inertia.ts') },
      { find: /^~\/composables\/use_form_submission$/, replacement: resolve(dir, 'static/use_form_submission.ts') },
      { find: '~/', replacement: `${resolve(dir, 'inertia')}/` },
      { find: '~packages/', replacement: `${resolve(dir, 'packages')}/` },
    ],
  },
  css: {
    preprocessorOptions: {
      scss: {
        additionalData: '@use \'~/styles/dsfr-spacings\' as dsfr;',
      },
    },
  },
  build: {
    outDir,
    emptyOutDir: true,
    rollupOptions: {
      input: resolve(dir, 'static', simulateurPage),
    },
  },
})
