<template>
  <dl>
    <div>
      <dt>Diagnosis</dt>
      <dd>{{ prescription.diagnosis }}</dd>
    </div>
    <div>
      <dt>Medicines</dt>
      <dd v-if="!prescription.items.length">None prescribed</dd>
      <dd v-for="item in prescription.items" :key="item.id">
        <strong>{{ item.medicine }}</strong>: {{ item.dosage }}, {{ item.frequency }}, for {{ item.days }} {{ item.days === 1 ? 'day' : 'days' }}
      </dd>
    </div>
    <div v-if="prescription.notes">
      <dt>Notes</dt>
      <dd>{{ prescription.notes }}</dd>
    </div>
  </dl>
</template>

<script setup>
defineProps({ prescription: { type: Object, required: true } })
</script>

<style scoped>
dl { display: grid; gap: var(--space-3); }
dt { font-size: var(--font-size-sm); color: var(--color-text-muted); }
</style>
