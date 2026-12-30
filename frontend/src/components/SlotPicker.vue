<template>
  <p v-if="!openDays.length" class="muted">
    No free times in the next 7 days. Please choose another doctor or check again tomorrow.
  </p>
  <div v-else class="stack-sm">
    <fieldset class="field">
      <legend>Day</legend>
      <div class="options">
        <label v-for="day in openDays" :key="day.date" class="option">
          <input v-model="date" class="sr-only" type="radio" :name="`${uid}-day`" :value="day.date" />
          <span>{{ formatDay(day.date) }}<small>{{ formatShortDate(day.date) }}</small></span>
        </label>
      </div>
    </fieldset>
    <fieldset v-if="times.length" class="field">
      <legend>Time</legend>
      <div class="options">
        <label v-for="time in times" :key="time" class="option">
          <input
            class="sr-only"
            type="radio"
            :name="`${uid}-time`"
            :value="time"
            :checked="modelValue?.date === date && modelValue?.time === time"
            @change="$emit('update:modelValue', { date, time })"
          />
          <span>{{ formatTime(time) }}</span>
        </label>
      </div>
    </fieldset>
  </div>
</template>

<script setup>
import { computed, ref, useId, watch } from 'vue'
import { formatDay, formatShortDate, formatTime } from '@/utils/datetime'

const props = defineProps({
  days: { type: Array, required: true },
  modelValue: { type: Object, default: null },
})
const emit = defineEmits(['update:modelValue'])

const uid = useId()
const date = ref('')
const openDays = computed(() => props.days.filter((d) => d.slots.length))
const times = computed(() => openDays.value.find((d) => d.date === date.value)?.slots || [])

watch(() => props.days, () => { date.value = openDays.value[0]?.date || '' }, { immediate: true })
watch(date, () => emit('update:modelValue', null))
</script>

<style scoped>
.options { display: flex; flex-wrap: wrap; gap: var(--space-2); margin-top: var(--space-1); }
.option { position: relative; }
.option span {
  display: grid;
  place-content: center;
  min-height: 44px;
  padding: var(--space-1) var(--space-3);
  border: 1px solid var(--color-border-input);
  border-radius: var(--radius-md);
  text-align: center;
  cursor: pointer;
}
.option small { color: inherit; }
.option span:hover { background: var(--color-primary-light); }
.option input:checked + span { border-color: var(--color-primary); background: var(--color-primary); color: #fff; }
.option input:focus-visible + span { outline: 3px solid var(--color-primary); outline-offset: 2px; }
.field .option input { width: 1px; min-height: 0; height: 1px; padding: 0; }
</style>
