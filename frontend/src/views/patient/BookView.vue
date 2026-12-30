<template>
  <div class="stack">
    <PageHeader title="Book an appointment" />
    <LoadState :loading="loading" :error="error" :ready="!!departments" @retry="reload">
      <form class="panel form" @submit.prevent="submit">
        <div class="field">
          <label for="department">Department</label>
          <select id="department" v-model="departmentId" required>
            <option :value="null" disabled>Choose a department</option>
            <option v-for="d in departments" :key="d.id" :value="d.id">{{ d.name }}: {{ d.description }}</option>
          </select>
        </div>

        <template v-if="departmentId">
          <p v-if="doctorError" class="form-error" role="alert">{{ doctorError }}</p>
          <p v-else-if="!doctors" class="muted" role="status">Loading doctors…</p>
          <p v-else-if="!doctors.length" class="muted">No doctors are taking bookings in this department right now.</p>
          <div v-else class="field">
            <label for="doctor">Doctor</label>
            <select id="doctor" v-model="doctorId" required>
              <option :value="null" disabled>Choose a doctor</option>
              <option v-for="d in doctors" :key="d.id" :value="d.id">{{ d.full_name }}{{ d.qualification ? `, ${d.qualification}` : '' }} ({{ d.experience_years }} years' experience)</option>
            </select>
          </div>
        </template>

        <template v-if="doctorId">
          <p v-if="slotError" class="form-error" role="alert">{{ slotError }}</p>
          <p v-else-if="!days" class="muted" role="status">Loading free times…</p>
          <SlotPicker v-else v-model="slot" :days="days" />
        </template>

        <template v-if="slot">
          <div class="field">
            <label for="reason">Reason for visit</label>
            <textarea id="reason" v-model.trim="reason" required></textarea>
          </div>
          <div class="row">
            <button class="btn primary" type="submit" :disabled="busy">Book appointment</button>
            <span role="status">{{ formatDate(slot.date) }}, {{ formatTime(slot.time) }}</span>
          </div>
        </template>
      </form>
    </LoadState>
  </div>
</template>

<script setup>
import { ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import LoadState from '@/components/LoadState.vue'
import PageHeader from '@/components/PageHeader.vue'
import SlotPicker from '@/components/SlotPicker.vue'
import { bookAppointment, getDepartments, getDoctors, getDoctorSlots } from '@/api/patient'
import { useAction } from '@/composables/useAction'
import { useLoad } from '@/composables/useLoad'
import { useSlots } from '@/composables/useSlots'
import { formatDate, formatTime } from '@/utils/datetime'

const router = useRouter()
const { data: departments, loading, error, reload } = useLoad(getDepartments)
const { days, slot, error: slotError, loadSlots } = useSlots(getDoctorSlots)
const { busy, run } = useAction()

const departmentId = ref(null)
const doctors = ref(null)
const doctorError = ref('')
const doctorId = ref(null)
const reason = ref('')

watch(departmentId, async (id) => {
  doctors.value = null
  doctorId.value = null
  doctorError.value = ''
  try {
    const result = await getDoctors(id)
    if (id === departmentId.value) doctors.value = result
  } catch (err) {
    if (id === departmentId.value) doctorError.value = err.message
  }
})
watch(doctorId, loadSlots)

const submit = async () => {
  const payload = { doctor_id: doctorId.value, ...slot.value, reason: reason.value }
  if (await run(() => bookAppointment(payload), 'Appointment booked')) router.push('/patient')
  else loadSlots(doctorId.value)
}
</script>
