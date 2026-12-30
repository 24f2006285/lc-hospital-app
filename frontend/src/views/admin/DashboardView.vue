<template>
  <div class="stack">
    <PageHeader title="Dashboard" />
    <LoadState :loading="loading" :error="error" :ready="!!data" @retry="reload">
      <ul class="counts panel">
        <li v-for="item in counts" :key="item.to">
          <router-link :to="item.to"><strong>{{ item.value }}</strong> {{ item.label }}</router-link>
        </li>
      </ul>

      <section v-if="pendingRequests" class="panel row between">
        <p>
          <strong>{{ pendingRequests }}</strong>
          {{ pendingRequests === 1 ? 'room change request needs' : 'room change requests need' }} an answer.
        </p>
        <router-link class="btn primary" to="/admin/rooms">Review requests</router-link>
      </section>

      <section class="panel stack-sm">
        <h2>Today's appointments</h2>
        <AppointmentTable :appointments="todays" show-patient show-doctor empty="No appointments today." />
      </section>
    </LoadState>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import AppointmentTable from '@/components/AppointmentTable.vue'
import LoadState from '@/components/LoadState.vue'
import PageHeader from '@/components/PageHeader.vue'
import { getAppointments, getDepartments, getDoctors, getPatients, getRoomRequests } from '@/api/admin'
import { useLoad } from '@/composables/useLoad'
import { today } from '@/utils/datetime'

const { data, loading, error, reload } = useLoad(async () => {
  const [appointments, doctors, patients, departments, requests] = await Promise.all([
    getAppointments(), getDoctors(), getPatients(), getDepartments(), getRoomRequests(),
  ])
  return { appointments, doctors, patients, departments, requests }
})

const todays = computed(() => data.value.appointments.filter((a) => a.date === today()))
const pendingRequests = computed(() => data.value.requests.filter((r) => r.status === 'pending').length)
const counts = computed(() => [
  { label: 'upcoming appointments', to: '/admin/appointments', value: data.value.appointments.filter((a) => a.status === 'booked' && a.date >= today()).length },
  { label: 'doctors', to: '/admin/doctors', value: data.value.doctors.length },
  { label: 'patients', to: '/admin/patients', value: data.value.patients.length },
  { label: 'active departments', to: '/admin/departments', value: data.value.departments.filter((d) => d.is_active).length },
])
</script>

<style scoped>
.counts { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: var(--space-4); list-style: none; }
.counts strong { display: block; font-size: var(--font-size-xl); line-height: 1.2; }
</style>
