<template>
  <div class="auth-grid">
    <section class="panel stack">
      <h1>Sign in</h1>
      <form class="form" @submit.prevent="submit">
        <p v-if="error" class="form-error" role="alert">{{ error }}</p>
        <div class="field">
          <label for="email">Email</label>
          <input id="email" v-model.trim="email" type="email" autocomplete="email" required />
        </div>
        <div class="field">
          <label for="password">Password</label>
          <input id="password" v-model="password" :type="show ? 'text' : 'password'" autocomplete="current-password" required />
        </div>
        <label class="check"><input v-model="show" type="checkbox" /> Show password</label>
        <button class="btn primary" type="submit" :disabled="busy">{{ busy ? 'Signing in…' : 'Sign in' }}</button>
      </form>
      <p>New patient? <router-link to="/register">Create an account</router-link></p>
    </section>

    <section v-if="USE_MOCK" class="stack-sm demo">
      <h2>Demo accounts</h2>
      <p class="small muted">No backend is connected. Data is made up and stays in this browser.</p>
      <button v-for="account in demoAccounts" :key="account.email" class="btn" type="button" @click="fill(account)">
        Fill in {{ account.role }}
      </button>
      <button class="btn" type="button" @click="resetDemo">Reset demo data</button>
    </section>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { toast } from 'vue3-toastify'
import { USE_MOCK } from '@/api/client'
import { useAuthStore } from '@/store/auth'

// Checked inline so production builds leave the demo accounts out.
const demoAccounts = import.meta.env.VITE_USE_MOCK === 'true'
  ? [
      { role: 'admin', email: 'admin@hospital.test', password: 'Admin@123' },
      { role: 'doctor', email: 'meera@hospital.test', password: 'Doctor@123' },
      { role: 'patient', email: 'riya@mail.test', password: 'Patient@123' },
    ]
  : []

const auth = useAuthStore()
const router = useRouter()
const email = ref('')
const password = ref('')
const show = ref(false)
const busy = ref(false)
const error = ref('')

const fill = (account) => {
  email.value = account.email
  password.value = account.password
}

const resetDemo = async () => {
  if (import.meta.env.VITE_USE_MOCK === 'true') {
    const { resetMockData } = await import('@/api/mock/db')
    resetMockData()
    toast.success('Demo data reset')
  }
}

const submit = async () => {
  busy.value = true
  error.value = ''
  try {
    const user = await auth.login({ email: email.value, password: password.value })
    router.push(`/${user.role}`)
  } catch (err) {
    error.value = err.message
  } finally {
    busy.value = false
  }
}
</script>

<style scoped>
.auth-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 300px), 1fr)); gap: var(--space-8); align-items: start; }
.demo { justify-items: start; }
</style>
