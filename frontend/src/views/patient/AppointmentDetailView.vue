<template>
  <div class="stack">
    <router-link to="/patient">Back to home</router-link>
    <LoadState :loading="loading" :error="error" :ready="!!data" @retry="reload">
      <PageHeader :title="data.doctor.full_name" :subtitle="data.doctor.qualification || ''" />
      <AppointmentSummary :appointment="data" />
      <section v-if="data.prescription" class="panel stack">
        <h2>Prescription</h2>
        <PrescriptionDetails :prescription="data.prescription" />
        <div v-if="data.status === 'attended'" class="stack-sm">
          <p>Is this visit finished? The doctor cannot edit the prescription after you confirm.</p>
          <div><button class="btn primary" type="button" :disabled="busy" @click="confirm">Confirm completion</button></div>
        </div>
      </section>
      <p v-else-if="data.status === 'attended'" class="muted">Your doctor has not saved a prescription yet.</p>
      <p v-else-if="data.status === 'booked'" class="muted">Need a different time? Contact the hospital and the admin can move this appointment.</p>
    </LoadState>
  </div>
</template>

<script setup>
import { useRoute } from 'vue-router'
import AppointmentSummary from '@/components/AppointmentSummary.vue'
import LoadState from '@/components/LoadState.vue'
import PageHeader from '@/components/PageHeader.vue'
import PrescriptionDetails from '@/components/PrescriptionDetails.vue'
import { confirmCompletion, getAppointment } from '@/api/patient'
import { useAction } from '@/composables/useAction'
import { useLoad } from '@/composables/useLoad'

const id = useRoute().params.id
const { data, loading, error, reload } = useLoad(() => getAppointment(id))
const { busy, run } = useAction()

const confirm = async () => {
  if (await run(() => confirmCompletion(id), 'Visit confirmed as complete')) reload()
}
</script>
