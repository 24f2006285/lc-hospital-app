<template>
  <section class="panel stack register">
    <h1>Create a patient account</h1>
    <p v-if="USE_MOCK" class="muted">This is a demo. Your entries stay in this browser, so use made-up details and a throwaway password.</p>
    <form class="form" @submit.prevent="submit">
      <p v-if="error" class="form-error" role="alert">{{ error }}</p>
      <div class="field">
        <label for="name">Full name</label>
        <input id="name" v-model.trim="form.full_name" autocomplete="name" required />
      </div>
      <div class="field">
        <label for="email">Email</label>
        <input id="email" v-model.trim="form.email" type="email" autocomplete="email" required />
      </div>
      <div class="field">
        <label for="password">Password</label>
        <input
          id="password"
          v-model="form.password"
          type="password"
          autocomplete="new-password"
          aria-describedby="password-hint"
          :pattern="PASSWORD_PATTERN"
          :title="PASSWORD_HINT"
          required
        />
        <p id="password-hint" class="small muted">{{ PASSWORD_HINT }}</p>
      </div>
      <div class="field">
        <label for="confirm">Repeat password</label>
        <input id="confirm" v-model="confirm" type="password" autocomplete="new-password" required />
      </div>
      <button class="btn primary" type="submit" :disabled="busy">{{ busy ? 'Creating account…' : 'Create account' }}</button>
    </form>
    <p>Already registered? <router-link to="/login">Sign in</router-link></p>
  </section>
</template>

<script setup>
import { reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { toast } from 'vue3-toastify'
import { register } from '@/api/auth'
import { USE_MOCK } from '@/api/client'
import { useAuthStore } from '@/store/auth'
import { PASSWORD_HINT, PASSWORD_PATTERN } from '@/utils/validation'

const auth = useAuthStore()
const router = useRouter()
const form = reactive({ full_name: '', email: '', password: '' })
const confirm = ref('')
const busy = ref(false)
const error = ref('')

const submit = async () => {
  if (form.password !== confirm.value) {
    error.value = 'The two passwords do not match.'
    return
  }
  busy.value = true
  error.value = ''
  try {
    await register({ ...form })
    await auth.login({ email: form.email, password: form.password })
    toast.success('Account created')
    router.push('/patient')
  } catch (err) {
    error.value = err.message
  } finally {
    busy.value = false
  }
}
</script>

<style scoped>
.register { max-width: 520px; }
</style>
