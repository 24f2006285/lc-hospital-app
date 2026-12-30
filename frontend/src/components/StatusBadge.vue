<template>
  <span class="badge" :class="tone">{{ label }}</span>
</template>

<script setup>
import { computed } from 'vue'

const STATUSES = {
  booked: ['Booked', 'info'],
  attended: ['Attended', 'warning'],
  no_show: ['Missed', 'danger'],
  cancelled: ['Cancelled', 'neutral'],
  completed: ['Completed', 'success'],
  pending: ['Pending', 'warning'],
  approved: ['Approved', 'success'],
  rejected: ['Rejected', 'danger'],
  active: ['Active', 'success'],
  inactive: ['Inactive', 'neutral'],
  blocked: ['Blocked', 'danger'],
}

const props = defineProps({ status: { type: String, required: true } })
const label = computed(() => STATUSES[props.status]?.[0] || props.status)
const tone = computed(() => STATUSES[props.status]?.[1] || 'neutral')
</script>

<style scoped>
.badge {
  display: inline-block;
  padding: 2px 10px;
  border-radius: 6px;
  font-size: var(--font-size-sm);
  font-weight: 700;
  white-space: nowrap;
}
.info { background: var(--color-primary-light); color: var(--color-primary); }
.warning { background: var(--color-warning-light); color: var(--color-warning); }
.danger { background: var(--color-danger-light); color: var(--color-danger); }
.success { background: var(--color-success-light); color: var(--color-success); }
.neutral { background: #e8eced; color: var(--color-text-base); }
</style>
