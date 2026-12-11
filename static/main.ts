import VueDsfr from '@gouvminint/vue-dsfr'
import { addCollection } from '@iconify/vue'
import { createPinia } from 'pinia'
import piniaPluginPersistedstate from 'pinia-plugin-persistedstate'
import { createApp } from 'vue'
import VueMatomo from 'vue-matomo'
import RouterLink from '~/components/RouterLink.vue'
import collections from '~/icon_collections'
import App from './App.vue'
import { initRouter } from './inertia'
import '@gouvfr/dsfr/dist/core/core.main.min.css'
import '@gouvfr/dsfr/dist/component/component.main.min.css'
import '@gouvfr/dsfr/dist/utility/utility.main.min.css'
import '@gouvfr/dsfr/dist/scheme/scheme.min.css'
import '@gouvminint/vue-dsfr/styles'
import '~/styles/main.scss'

const app = createApp(App)
const pinia = createPinia()
pinia.use(piniaPluginPersistedstate)

app.use(VueDsfr)
app.use(pinia)

// Only on the production domains, so local and preview builds send no events
if (import.meta.env.PROD && window.location.hostname.endsWith('.gouv.fr')) {
  app.use(VueMatomo, { host: 'https://stats.beta.gouv.fr', siteId: 199 })
  // Required for cross-site iframe embedding
  ;(window as any)._paq.push(['setCookieSameSite', 'None'])
}

for (const collection of collections) {
  addCollection(collection)
}

app.component('RouterLink', RouterLink)

initRouter()
app.mount('#app')
