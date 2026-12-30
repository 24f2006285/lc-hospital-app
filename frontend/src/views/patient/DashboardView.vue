<template>
  <div class="stack">
    <PageHeader :title="`Hello, ${auth.user?.full_name}`">
      <router-link class="btn primary" to="/patient/book">Book an appointment</router-link>
    </PageHeader>
    <LoadState :loading="loading" :error="error" :ready="!!data" @retry="reload">
      <section v-if="toConfirm.length" class="panel stack-sm">
        <h2>Confirm your visit</h2>
        <p>Check the prescription, then confirm that the appointment is complete.</p>
        <AppointmentTable :appointments="toConfirm" show-doctor>
          <template #default="{ appointment }">
            <router-link class="btn primary" :to="`/patient/appointments/${appointment.id}`">Review and confirm</router-link>
          </template>
        </AppointmentTable>
      </section>
      <section class="panel stack-sm">
        <h2>Upcoming appointments</h2>
        <AppointmentTable :appointments="upcoming" show-doctor empty="Nothing booked. Use “Book an appointment” to find a time.">
          <template #default="{ appointment }">
            <router-link class="btn" :to="`/patient/appointments/${appointment.id}`">
              Details<span class="sr-only"> of appointment with {{ appointment.doctor.full_name }}</span>
            </router-link>
          </template>
        </AppointmentTable>
      </section>
    </LoadState>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import AppointmentTable from '@/components/AppointmentTable.vue'
import LoadState from '@/components/LoadState.vue'
import PageHeader from '@/components/PageHeader.vue'
import { getAppointments } from '@/api/patient'
import { useAuthStore } from '@/store/auth'
import { useLoad } from '@/composables/useLoad'
import { today } from '@/utils/datetime'

const auth = useAuthStore()
const { data, loading, error, reload } = useLoad(getAppointments)
const toConfirm = computed(() => data.value.filter((a) => a.status === 'attended' && a.prescription))
const upcoming = computed(() => data.value.filter((a) => a.status === 'booked' && a.date >= today()))
</script>
