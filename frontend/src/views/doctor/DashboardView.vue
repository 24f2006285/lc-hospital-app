<template>
  <div class="stack">
    <PageHeader title="Today" :subtitle="formatDate(today())" />
    <LoadState :loading="loading" :error="error" :ready="!!data" @retry="reload">
      <section class="panel">
        <AppointmentTable :appointments="todays" show-patient empty="No appointments today.">
          <template #default="{ appointment }">
            <router-link class="btn" :to="`/doctor/appointments/${appointment.id}`">
              Open<span class="sr-only"> {{ appointment.patient.full_name }}'s appointment</span>
            </router-link>
          </template>
        </AppointmentTable>
      </section>
      <section v-if="unfinished.length" class="panel stack-sm">
        <h2>Earlier appointments to finish</h2>
        <p class="muted">These still need attendance or a prescription.</p>
        <AppointmentTable :appointments="unfinished" show-patient>
          <template #default="{ appointment }">
            <router-link class="btn" :to="`/doctor/appointments/${appointment.id}`">
              Open<span class="sr-only"> {{ appointment.patient.full_name }}'s appointment</span>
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
import { getAppointments } from '@/api/doctor'
import { useLoad } from '@/composables/useLoad'
import { formatDate, today } from '@/utils/datetime'

const { data, loading, error, reload } = useLoad(getAppointments)
const todays = computed(() => data.value.filter((a) => a.date === today()))
const unfinished = computed(() =>
  data.value.filter((a) => a.date < today() && (a.status === 'booked' || (a.status === 'attended' && !a.prescription)))
)
</script>
