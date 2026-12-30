<template>
  <div class="stack">
    <PageHeader title="Appointments" subtitle="Reschedule a booking or transfer it to another doctor in the same department." />
    <LoadState :loading="loading" :error="error" :ready="!!data" @retry="reload">
      <section class="panel stack-sm">
        <div class="filters">
          <div class="field">
            <label for="search">Patient or doctor</label>
            <input id="search" v-model="search" type="search" />
          </div>
          <div class="field">
            <label for="status">Status</label>
            <select id="status" v-model="status">
              <option value="">All</option>
              <option value="booked">Booked</option>
              <option value="attended">Attended</option>
              <option value="completed">Completed</option>
              <option value="no_show">Missed</option>
            </select>
          </div>
        </div>
        <AppointmentTable :appointments="filtered" show-patient show-doctor empty="No appointments match.">
          <template #default="{ appointment }">
            <button v-if="appointment.status === 'booked'" class="btn" type="button" @click="moving = appointment">
              Move<span class="sr-only"> {{ appointment.patient.full_name }}'s appointment</span>
            </button>
          </template>
        </AppointmentTable>
      </section>
    </LoadState>
    <MoveAppointmentModal v-if="moving" :appointment="moving" @close="moving = null" @moved="onMoved" />
  </div>
</template>

<script setup>
import { computed, ref } from 'vue'
import AppointmentTable from '@/components/AppointmentTable.vue'
import LoadState from '@/components/LoadState.vue'
import MoveAppointmentModal from '@/components/admin/MoveAppointmentModal.vue'
import PageHeader from '@/components/PageHeader.vue'
import { getAppointments } from '@/api/admin'
import { useLoad } from '@/composables/useLoad'

const { data, loading, error, reload } = useLoad(getAppointments)
const search = ref('')
const status = ref('')
const moving = ref(null)

const filtered = computed(() => {
  const term = search.value.trim().toLowerCase()
  return data.value.filter(
    (a) =>
      (!status.value || a.status === status.value) &&
      `${a.patient.full_name} ${a.doctor.full_name}`.toLowerCase().includes(term)
  )
})

const onMoved = () => {
  moving.value = null
  reload()
}
</script>

<style scoped>
.filters { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 220px), 1fr)); gap: var(--space-4); }
</style>
