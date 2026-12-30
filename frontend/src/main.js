import { createApp } from 'vue'
import { createPinia } from 'pinia'
import Vue3Toastify, { toast } from 'vue3-toastify'

import '@fontsource/atkinson-hyperlegible/400.css'
import '@fontsource/atkinson-hyperlegible/700.css'
import 'vue3-toastify/dist/index.css'
import './assets/theme.css'

import App from './App.vue'
import router from '@/router'
import { useAuthStore } from '@/store/auth'

const app = createApp(App)
const pinia = createPinia()

app.use(pinia)
app.use(router)
app.use(Vue3Toastify, { autoClose: 5000, position: 'top-right' })

// Fired by the API client when the server says the session is no longer valid.
window.addEventListener('hms:force-logout', () => {
  const auth = useAuthStore(pinia)
  if (!auth.isAuthenticated) return
  auth.clearAuthState()
  toast.error('Your session has ended. Please sign in again.')
  router.push({ name: 'login' })
})

app.mount('#app')
