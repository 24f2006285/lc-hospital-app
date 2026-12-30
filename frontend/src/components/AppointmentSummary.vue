<template>
  <dl class="panel">
    <div>
      <dt>When</dt>
      <dd>{{ formatDate(appointment.date) }}, {{ formatTime(appointment.time) }}</dd>
    </div>
    <div>
      <dt>Room</dt>
      <dd>{{ appointment.room ? `Room ${appointment.room.number}` : 'Not assigned yet' }}</dd>
    </div>
    <div>
      <dt>Department</dt>
      <dd>{{ appointment.department.name }}</dd>
    </div>
    <div>
      <dt>Status</dt>
      <dd><StatusBadge :status="appointment.status" /></dd>
    </div>
    <div class="wide">
      <dt>Reason for visit</dt>
      <dd>{{ appointment.reason }}</dd>
    </div>
  </dl>
</template>

<script setup>
import StatusBadge from '@/components/StatusBadge.vue'
import { formatDate, formatTime } from '@/utils/datetime'

defineProps({ appointment: { type: Object, required: true } })
</script>

<style scoped>
dl { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: var(--space-4); }
dt { font-size: var(--font-size-sm); color: var(--color-text-muted); }
.wide { grid-column: 1 / -1; }
</style>
