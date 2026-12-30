<template>
  <a class="skip-link" href="#main">Skip to main content</a>
  <header class="shell-header">
    <div class="inner row between">
      <span class="brand">LC Hospital</span>
      <div class="row">
        <span class="small">{{ auth.user?.full_name }}</span>
        <button class="btn" type="button" :disabled="signingOut" @click="signOut">Sign out</button>
      </div>
    </div>
    <nav class="inner" aria-label="Main">
      <router-link
        v-for="link in links"
        :key="link.to"
        :to="link.to"
        :class="{ current: isCurrent(link.to) }"
        :aria-current="isCurrent(link.to) ? 'page' : undefined"
      >
        {{ link.label }}
      </router-link>
    </nav>
  </header>
  <main id="main" class="inner content" tabindex="-1">
    <router-view :key="route.path" />
  </main>
</template>

<script setup>
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '@/store/auth'

const LINKS = {
  admin: [
    { to: '/admin', label: 'Dashboard' },
    { to: '/admin/appointments', label: 'Appointments' },
    { to: '/admin/doctors', label: 'Doctors' },
    { to: '/admin/patients', label: 'Patients' },
    { to: '/admin/departments', label: 'Departments' },
    { to: '/admin/rooms', label: 'Rooms' },
  ],
  doctor: [
    { to: '/doctor', label: 'Today' },
    { to: '/doctor/appointments', label: 'Appointments' },
    { to: '/doctor/availability', label: 'Availability' },
    { to: '/doctor/rooms', label: 'Rooms' },
  ],
  patient: [
    { to: '/patient', label: 'Home' },
    { to: '/patient/book', label: 'Book' },
    { to: '/patient/history', label: 'History' },
  ],
}

const route = useRoute()
const router = useRouter()
const auth = useAuthStore()
const signingOut = ref(false)

const links = computed(() => LINKS[route.meta.role] || [])
const isCurrent = (to) =>
  route.path === to || (to.split('/').length > 2 && route.path.startsWith(`${to}/`))

const signOut = async () => {
  signingOut.value = true
  await auth.logout()
  router.push({ name: 'login' })
}
</script>

<style scoped>
.inner { max-width: 1120px; margin: 0 auto; padding-inline: var(--space-5); }
.shell-header { background: var(--color-bg-card); border-bottom: 1px solid var(--color-border-card); }
.shell-header > .row { padding-top: var(--space-3); }
.brand { font-size: var(--font-size-lg); font-weight: 700; color: var(--color-primary); }
nav { display: flex; flex-wrap: wrap; column-gap: var(--space-5); margin-top: var(--space-1); }
nav a {
  padding: var(--space-3) 0;
  border-bottom: 3px solid transparent;
  color: var(--color-text-base);
  text-decoration: none;
}
nav a:hover { border-color: var(--color-border-input); }
nav a.current { border-color: var(--color-primary); color: var(--color-primary); font-weight: 700; }
.content { padding-block: var(--space-6) var(--space-10); }
.content:focus { outline: none; }
.skip-link {
  position: absolute;
  left: var(--space-3);
  top: -100px;
  z-index: 10;
  padding: var(--space-3);
  background: var(--color-primary);
  color: #fff;
}
.skip-link:focus { top: var(--space-3); }
</style>
