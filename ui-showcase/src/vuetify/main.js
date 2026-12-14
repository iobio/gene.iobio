import { createApp } from 'vue'
import 'vuetify/styles'
import '@mdi/font/css/materialdesignicons.css'
import { createVuetify } from 'vuetify'
import * as components from 'vuetify/components'
import * as directives from 'vuetify/directives'
import App from './App.vue'

const vuetify = createVuetify({
  components, directives,
  theme: { defaultTheme: 'iobio', themes: { iobio: { dark: false, colors: { primary: '#30638e', secondary: '#003d5b', surface: '#ffffff', background: '#e5e4e4' } } } },
  defaults: { VTextField: { variant: 'underlined', density: 'compact', hideDetails: true }, VSelect: { variant: 'underlined', density: 'compact', hideDetails: true, itemTitle: 'text' } }
})
createApp(App).use(vuetify).mount('#app')
