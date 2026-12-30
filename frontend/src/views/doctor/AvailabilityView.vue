<template>
  <div class="stack">
    <PageHeader title="Availability" subtitle="Choose when patients can book you over the next 7 days. Booked times stay open." />
    <LoadState :loading="loading" :error="error" :ready="!!days" @retry="reload">
      <form class="stack" @submit.prevent="submit">
        <fieldset v-for="day in days" :key="day.date" class="panel">
          <legend class="sr-only">{{ formatDate(day.date) }}</legend>
          <div class="row between">
            <h2>{{ formatDay(day.date) }} <span class="muted small">{{ formatShortDate(day.date) }}</span></h2>
            <div class="row">
              <button class="btn" type="button" @click="setAll(day, true)">Open all<span class="sr-only"> on {{ formatDate(day.date) }}</span></button>
              <button class="btn" type="button" @click="setAll(day, false)">Close all<span class="sr-only"> on {{ formatDate(day.date) }}</span></button>
            </div>
          </div>
          <div class="slots">
            <label v-for="time in DAY_SLOTS" :key="time" class="check">
              <input v-model="day.slots" type="checkbox" :value="time" :disabled="day.booked.includes(time)" />
              <span>{{ formatTime(time) }}<small v-if="day.booked.includes(time)"> (booked)</small></span>
            </label>
          </div>
        </fieldset>
        <div class="save-bar row">
          <button class="btn primary" type="submit" :disabled="busy || !changed">Save availability</button>
          <span v-if="changed" role="status">You have unsaved changes.</span>
        </div>
      </form>
    </LoadState>
  </div>
</template>

<script setup>
import { computed, ref } from 'vue'
import { onBeforeRouteLeave } from 'vue-router'
import LoadState from '@/components/LoadState.vue'
import PageHeader from '@/components/PageHeader.vue'
import { getAvailability, updateAvailability } from '@/api/doctor'
import { useAuthStore } from '@/store/auth'
import { useAction } from '@/composables/useAction'
import { useLoad } from '@/composables/useLoad'
import { DAY_SLOTS, formatDate, formatDay, formatShortDate, formatTime } from '@/utils/datetime'

const auth = useAuthStore()
const { busy, run } = useAction()
const saved = ref('')

const toPayload = (days) => days.map(({ date, slots }) => ({ date, slots: [...slots].sort() }))

const { data: days, loading, error, reload } = useLoad(async () => {
  const result = await getAvailability()
  saved.value = JSON.stringify(toPayload(result))
  return result
})
const changed = computed(() => !!days.value && JSON.stringify(toPayload(days.value)) !== saved.value)

const setAll = (day, open) => {
  day.slots = open ? [...DAY_SLOTS] : [...day.booked]
}

const submit = async () => {
  if (await run(() => updateAvailability(toPayload(days.value)), 'Availability saved')) reload()
}

onBeforeRouteLeave(() => !changed.value || !auth.isAuthenticated || window.confirm('Leave without saving your availability?'))
</script>

<style scoped>
.slots { display: grid; grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); margin-top: var(--space-3); }
.save-bar {
  position: sticky;
  bottom: 0;
  padding: var(--space-3) 0;
  background: var(--color-bg-page);
  border-top: 1px solid var(--color-border-card);
}
</style>
