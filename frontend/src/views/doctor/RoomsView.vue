<template>
  <div class="stack">
    <PageHeader title="Rooms" />
    <LoadState :loading="loading" :error="error" :ready="!!data" @retry="reload">
      <section class="panel stack-sm">
        <h2>Your rooms</h2>
        <p>{{ data.rooms.map((r) => r.number).join(', ') || 'No room assigned yet.' }}</p>
      </section>
      <section class="panel stack-sm">
        <h2>Request a room change</h2>
        <p v-if="hasPending" class="muted">Your last request is still waiting for an answer. You can send another once it is settled.</p>
        <form v-else class="form" @submit.prevent="submit">
          <div class="field">
            <label for="reason">Reason</label>
            <textarea id="reason" v-model.trim="form.reason" required></textarea>
          </div>
          <div><button class="btn primary" type="submit" :disabled="busy">Send request</button></div>
        </form>
      </section>
      <section v-if="data.requests.length" class="panel stack-sm">
        <h2>Your requests</h2>
        <table>
          <thead><tr><th>Reason</th><th>Status</th></tr></thead>
          <tbody>
            <tr v-for="request in data.requests" :key="request.id">
              <td data-label="Reason">{{ request.reason }}</td>
              <td data-label="Status"><StatusBadge :status="request.status" /></td>
            </tr>
          </tbody>
        </table>
      </section>
    </LoadState>
  </div>
</template>

<script setup>
import { computed, reactive } from 'vue'
import LoadState from '@/components/LoadState.vue'
import PageHeader from '@/components/PageHeader.vue'
import StatusBadge from '@/components/StatusBadge.vue'
import { getRoomRequests, getRooms, requestRoomChange } from '@/api/doctor'
import { useAction } from '@/composables/useAction'
import { useLoad } from '@/composables/useLoad'

const { data, loading, error, reload } = useLoad(async () => {
  const [rooms, requests] = await Promise.all([getRooms(), getRoomRequests()])
  return { rooms, requests }
})
const { busy, run } = useAction()
const form = reactive({ reason: '' })
const hasPending = computed(() => data.value.requests.some((r) => r.status === 'pending'))

const submit = async () => {
  if (await run(() => requestRoomChange({ ...form }), 'Request sent')) {
    form.reason = ''
    reload()
  }
}
</script>
