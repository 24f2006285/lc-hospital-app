<template>
  <div class="stack">
    <router-link to="/doctor/appointments">Back to appointments</router-link>
    <LoadState :loading="loading" :error="error" :ready="!!data" @retry="reload">
      <PageHeader :title="data.patient.full_name" :subtitle="`Phone: ${data.patient.phone || 'not given'}`" />
      <AppointmentSummary :appointment="data" />

      <section v-if="canMarkAttendance" class="panel stack-sm">
        <h2>Attendance</h2>
        <p v-if="data.date > today()" class="muted">You can mark attendance on the day of the appointment.</p>
        <div v-else class="row">
          <button v-if="data.status !== 'attended'" class="btn primary" type="button" :disabled="busy" @click="attend(true)">Mark attended</button>
          <button v-if="data.status !== 'no_show'" class="btn danger" type="button" :disabled="busy" @click="attend(false)">Mark missed</button>
        </div>
      </section>

      <section v-if="data.status === 'attended' || data.prescription" class="panel stack-sm">
        <h2>Prescription</h2>
        <template v-if="data.prescription && !editing">
          <PrescriptionDetails :prescription="data.prescription" />
          <div v-if="data.status === 'attended'" class="row">
            <button class="btn" type="button" @click="editing = true">Edit prescription</button>
            <span class="muted">Waiting for the patient to confirm completion.</span>
          </div>
        </template>
        <PrescriptionForm v-else :prescription="data.prescription" :busy="busy" @save="save" />
      </section>

      <section class="panel stack-sm">
        <h2>Patient history</h2>
        <p v-if="!data.patient_history.length" class="muted">No earlier prescriptions.</p>
        <details v-for="visit in data.patient_history" :key="visit.id">
          <summary>{{ formatDate(visit.date) }}, {{ visit.department.name }}: {{ visit.prescription.diagnosis }}</summary>
          <p class="muted">{{ visit.doctor.full_name }}. {{ visit.reason }}</p>
          <PrescriptionDetails :prescription="visit.prescription" />
        </details>
      </section>
    </LoadState>
  </div>
</template>

<script setup>
import { computed, ref } from 'vue'
import { useRoute } from 'vue-router'
import AppointmentSummary from '@/components/AppointmentSummary.vue'
import LoadState from '@/components/LoadState.vue'
import PageHeader from '@/components/PageHeader.vue'
import PrescriptionDetails from '@/components/PrescriptionDetails.vue'
import PrescriptionForm from '@/components/doctor/PrescriptionForm.vue'
import { getAppointment, markAttendance, savePrescription } from '@/api/doctor'
import { useAction } from '@/composables/useAction'
import { useLoad } from '@/composables/useLoad'
import { formatDate, today } from '@/utils/datetime'

const id = useRoute().params.id
const { data, loading, error, reload } = useLoad(() => getAppointment(id))
const { busy, run } = useAction()
const editing = ref(false)

const canMarkAttendance = computed(() => data.value.status !== 'completed' && !data.value.prescription)

const attend = async (attended) => {
  if (await run(() => markAttendance(id, attended), attended ? 'Marked as attended' : 'Marked as missed')) reload()
}
const save = async (payload) => {
  if (await run(() => savePrescription(id, payload), 'Prescription saved')) {
    await reload()
    editing.value = false
  }
}
</script>

<style scoped>
summary { padding: var(--space-2) 0; cursor: pointer; font-weight: 700; }
details > :not(summary) { margin: 0 0 var(--space-3) var(--space-4); }
</style>
