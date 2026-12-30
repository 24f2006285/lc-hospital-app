<template>
  <div class="stack">
    <PageHeader title="History" subtitle="Your past appointments and prescriptions." />
    <LoadState :loading="loading" :error="error" :ready="!!data" @retry="reload">
      <section class="panel">
        <AppointmentTable :appointments="past" show-doctor empty="No past appointments yet.">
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
import { useLoad } from '@/composables/useLoad'
import { today } from '@/utils/datetime'

const { data, loading, error, reload } = useLoad(getAppointments)
const past = computed(() => data.value.filter((a) => a.status !== 'booked' || a.date < today()).reverse())
</script>
