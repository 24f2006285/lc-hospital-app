<template>
  <BaseModal title="Move appointment" @close="$emit('close')">
    <p>
      {{ appointment.patient.full_name }} is booked with {{ appointment.doctor.full_name }} on
      {{ formatDate(appointment.date) }} at {{ formatTime(appointment.time) }}.
    </p>
    <LoadState :loading="loading" :error="error" :ready="!!doctors" @retry="reload">
      <p v-if="!doctors.length" class="muted">No doctor in {{ appointment.department.name }} can take this appointment.</p>
      <form v-else class="form" @submit.prevent="submit">
        <div class="field">
          <label for="move-doctor">Doctor</label>
          <select id="move-doctor" v-model="doctorId">
            <option v-for="d in doctors" :key="d.id" :value="d.id">
              {{ d.full_name }}{{ d.id === appointment.doctor.id ? ' (current)' : '' }}
            </option>
          </select>
        </div>
        <p v-if="slotError" class="form-error" role="alert">{{ slotError }}</p>
        <p v-else-if="!days" class="muted" role="status">Loading free times…</p>
        <SlotPicker v-else v-model="slot" :days="days" />
        <div class="row">
          <button class="btn primary" type="submit" :disabled="!slot || busy">
            {{ doctorId === appointment.doctor.id ? 'Reschedule' : 'Transfer' }}
          </button>
          <button class="btn" type="button" @click="$emit('close')">Keep as is</button>
        </div>
      </form>
    </LoadState>
  </BaseModal>
</template>

<script setup>
import { ref, watch } from 'vue'
import BaseModal from '@/components/BaseModal.vue'
import LoadState from '@/components/LoadState.vue'
import SlotPicker from '@/components/SlotPicker.vue'
import { getDoctors, getDoctorSlots, rescheduleAppointment } from '@/api/admin'
import { useAction } from '@/composables/useAction'
import { useLoad } from '@/composables/useLoad'
import { useSlots } from '@/composables/useSlots'
import { formatDate, formatTime } from '@/utils/datetime'

const props = defineProps({ appointment: { type: Object, required: true } })
const emit = defineEmits(['close', 'moved'])

const { busy, run } = useAction()
const doctorId = ref(null)
const { days, slot, error: slotError, loadSlots } = useSlots(getDoctorSlots)

const { data: doctors, loading, error, reload } = useLoad(async () => {
  const all = await getDoctors()
  const eligible = all.filter((d) => d.is_active && d.department.id === props.appointment.department.id)
  doctorId.value = (eligible.find((d) => d.id === props.appointment.doctor.id) || eligible[0])?.id ?? null
  return eligible
})

watch(doctorId, loadSlots)

const submit = async () => {
  const payload = { doctor_id: doctorId.value, ...slot.value }
  const moved = await run(() => rescheduleAppointment(props.appointment.id, payload), 'Appointment moved')
  if (moved) emit('moved')
  else loadSlots(doctorId.value)
}
</script>
