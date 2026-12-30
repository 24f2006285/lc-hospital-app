<template>
  <form class="form" @submit.prevent="submit">
    <div class="field">
      <label for="diagnosis">Diagnosis</label>
      <input id="diagnosis" v-model.trim="form.diagnosis" required />
    </div>
    <fieldset class="stack-sm">
      <legend class="label">Medicines</legend>
      <p v-if="!form.items.length" class="muted">None added.</p>
      <div v-for="(item, i) in form.items" :key="item.key" class="medicine">
        <div class="field">
          <label :for="`m-name-${item.key}`">Name and strength</label>
          <input :id="`m-name-${item.key}`" v-model.trim="item.medicine" required />
        </div>
        <div class="field">
          <label :for="`m-dose-${item.key}`">Dosage</label>
          <input :id="`m-dose-${item.key}`" v-model.trim="item.dosage" required />
        </div>
        <div class="field">
          <label :for="`m-freq-${item.key}`">Frequency</label>
          <input :id="`m-freq-${item.key}`" v-model.trim="item.frequency" placeholder="Twice a day" required />
        </div>
        <div class="field">
          <label :for="`m-days-${item.key}`">Days</label>
          <input :id="`m-days-${item.key}`" v-model.number="item.days" type="number" min="1" required />
        </div>
        <button class="btn" type="button" @click="form.items.splice(i, 1)">
          Remove<span class="sr-only"> medicine {{ i + 1 }}</span>
        </button>
      </div>
      <div><button class="btn" type="button" @click="addMedicine()">Add medicine</button></div>
    </fieldset>
    <div class="field">
      <label for="notes">Notes (optional)</label>
      <textarea id="notes" v-model.trim="form.notes"></textarea>
    </div>
    <div><button class="btn primary" type="submit" :disabled="busy">Save prescription</button></div>
  </form>
</template>

<script setup>
import { reactive } from 'vue'

const props = defineProps({ prescription: { type: Object, default: null }, busy: Boolean })
const emit = defineEmits(['save'])

let nextKey = 0
const form = reactive({
  diagnosis: props.prescription?.diagnosis || '',
  notes: props.prescription?.notes || '',
  items: [],
})
const addMedicine = (item = { medicine: '', dosage: '', frequency: '', days: 7 }) =>
  form.items.push({ ...item, key: nextKey++ })
props.prescription?.items.forEach((item) => addMedicine(item))

const submit = () =>
  emit('save', {
    diagnosis: form.diagnosis,
    notes: form.notes,
    items: form.items.map(({ medicine, dosage, frequency, days }) => ({ medicine, dosage, frequency, days })),
  })
</script>

<style scoped>
.medicine {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 140px), 1fr));
  gap: var(--space-3);
  align-items: end;
}
</style>
