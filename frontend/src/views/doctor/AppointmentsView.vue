<template>
  <div class="stack">
    <PageHeader title="Appointments" />
    <LoadState :loading="loading" :error="error" :ready="!!data" @retry="reload">
      <section v-for="group in groups" :key="group.title" class="panel stack-sm">
        <h2>{{ group.title }}</h2>
        <AppointmentTable :appointments="group.items" show-patient :empty="group.empty">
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
import { today } from '@/utils/datetime'

const { data, loading, error, reload } = useLoad(getAppointments)
const groups = computed(() => [
  { title: 'Today and upcoming', empty: 'Nothing booked yet.', items: data.value.filter((a) => a.date >= today()) },
  { title: 'Past', empty: 'No past appointments.', items: data.value.filter((a) => a.date < today()).reverse() },
])
</script>
