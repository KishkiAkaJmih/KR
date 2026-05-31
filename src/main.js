import { createApp } from 'vue'
import App from './App.vue'
import router from './router.js'

// Vuetify
import 'vuetify/styles'
import { createVuetify } from 'vuetify'
import * as components from 'vuetify/components'
import * as directives from 'vuetify/directives'
import '@mdi/font/css/materialdesignicons.css'
import { registerServices } from './plugins/api/index.js'

const vuetify = createVuetify({
  components,
  directives,
  theme: {
    defaultTheme: 'light'
  }
})

const app = createApp(App)
registerServices(app);
app.use(router)
app.use(vuetify)
app.mount('#app')