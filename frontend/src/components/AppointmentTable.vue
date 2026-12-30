<template>
  <p v-if="!appointments.length" class="state-text">{{ empty }}</p>
  <table v-else>
    <thead>
      <tr>
        <th>When</th>
        <th v-if="showPatient">Patient</th>
        <th v-if="showDoctor">Doctor</th>
        <th>Reason</th>
        <th>Status</th>
        <th><span class="sr-only">Actions</span></th>
      </tr>
    </thead>
    <tbody>
      <tr v-for="item in appointments" :key="item.id">
        <td data-label="When">
          <span><strong>{{ formatTime(item.time) }}</strong><br />{{ formatDate(item.date) }}</span>
        </td>
        <td v-if="showPatient" data-label="Patient">{{ item.patient.full_name }}</td>
        <td v-if="showDoctor" data-label="Doctor">
          <span>{{ item.doctor.full_name }}<br /><span class="muted small">{{ item.department.name }}</span></span>
        </td>
        <td data-label="Reason">{{ item.reason }}</td>
        <td data-label="Status"><StatusBadge :status="item.status" /></td>
        <td class="actions"><slot :appointment="item" /></td>
      </tr>
    </tbody>
  </table>
</template>

<script setup>
import StatusBadge from '@/components/StatusBadge.vue'
import { formatDate, formatTime } from '@/utils/datetime'

defineProps({
  appointments: { type: Array, required: true },
  showPatient: Boolean,
  showDoctor: Boolean,
  empty: { type: String, default: 'No appointments.' },
})
</script>
