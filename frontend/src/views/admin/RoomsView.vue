<template>
  <div class="stack">
    <PageHeader title="Rooms">
      <button class="btn primary" type="button" :disabled="!data" @click="openForm(null)">Add room</button>
    </PageHeader>
    <LoadState :loading="loading" :error="error" :ready="!!data" @retry="reload">
      <section v-if="pending.length" class="panel stack-sm">
        <h2>Room change requests</h2>
        <p class="muted">Approving moves the doctor out of their current rooms and into the one you choose.</p>
        <form v-for="request in pending" :key="request.id" class="request" @submit.prevent="approve(request)">
          <div>
            <p><strong>{{ request.doctor.full_name }}</strong>, now in {{ request.rooms.length ? `room ${numbers(request.rooms)}` : 'no room' }}</p>
            <p>{{ request.reason }}</p>
          </div>
          <div class="field">
            <label :for="`req-${request.id}`">Move to</label>
            <select :id="`req-${request.id}`" v-model="choices[request.id]" required>
              <option :value="undefined" disabled>Choose a room</option>
              <option v-for="room in data.rooms.filter((r) => !request.rooms.some((x) => x.id === r.id))" :key="room.id" :value="room.id">
                Room {{ room.number }} ({{ room.doctors.length ? `${room.doctors.length} assigned` : 'free' }})
              </option>
            </select>
          </div>
          <div class="row">
            <button class="btn primary" type="submit" :disabled="busy">Approve</button>
            <button class="btn danger" type="button" :disabled="busy" @click="reject(request)">Reject</button>
          </div>
        </form>
      </section>

      <section class="panel">
        <table>
          <thead>
            <tr><th>Room</th><th>Doctors</th><th>Departments</th><th><span class="sr-only">Actions</span></th></tr>
          </thead>
          <tbody>
            <tr v-for="room in data.rooms" :key="room.id">
              <td data-label="Room"><strong>{{ room.number }}</strong></td>
              <td data-label="Doctors">{{ room.doctors.map((d) => d.full_name).join(', ') || 'None' }}</td>
              <td data-label="Departments">{{ room.departments.map((d) => d.name).join(', ') || 'None' }}</td>
              <td class="actions">
                <button class="btn" type="button" @click="openForm(room)">Assign<span class="sr-only"> room {{ room.number }}</span></button>
              </td>
            </tr>
          </tbody>
        </table>
      </section>
    </LoadState>

    <BaseModal v-if="form" :title="form.id ? `Assign room ${form.number}` : 'Add room'" @close="form = null">
      <form class="form" @submit.prevent="submit">
        <div v-if="!form.id" class="field">
          <label for="room-number">Room number</label>
          <input id="room-number" v-model.trim="form.number" required />
        </div>
        <fieldset>
          <legend class="label">Departments</legend>
          <label v-for="d in data.departments" :key="d.id" class="check">
            <input v-model="form.department_ids" type="checkbox" :value="d.id" /> {{ d.name }}
          </label>
        </fieldset>
        <fieldset>
          <legend class="label">Doctors</legend>
          <label v-for="d in data.doctors" :key="d.id" class="check">
            <input v-model="form.doctor_ids" type="checkbox" :value="d.id" /> {{ d.full_name }} ({{ d.department.name }})
          </label>
        </fieldset>
        <div class="row">
          <button class="btn primary" type="submit" :disabled="busy">{{ form.id ? 'Save assignment' : 'Add room' }}</button>
          <button class="btn" type="button" @click="form = null">Cancel</button>
        </div>
      </form>
    </BaseModal>
  </div>
</template>

<script setup>
import { computed, reactive, ref } from 'vue'
import BaseModal from '@/components/BaseModal.vue'
import LoadState from '@/components/LoadState.vue'
import PageHeader from '@/components/PageHeader.vue'
import {
  approveRoomRequest, createRoom, getDepartments, getDoctors, getRoomRequests, getRooms, rejectRoomRequest, updateRoom,
} from '@/api/admin'
import { useAction } from '@/composables/useAction'
import { useLoad } from '@/composables/useLoad'

const { data, loading, error, reload } = useLoad(async () => {
  const [rooms, requests, doctors, departments] = await Promise.all([
    getRooms(), getRoomRequests(), getDoctors(), getDepartments(),
  ])
  return { rooms, requests, doctors, departments }
})
const { busy, run } = useAction()
const form = ref(null)
const choices = reactive({})

const pending = computed(() => data.value.requests.filter((r) => r.status === 'pending'))
const numbers = (rooms) => rooms.map((r) => r.number).join(', ')

const openForm = (room) => {
  form.value = {
    id: room?.id ?? null,
    number: room?.number ?? '',
    doctor_ids: room?.doctors.map((d) => d.id) ?? [],
    department_ids: room?.departments.map((d) => d.id) ?? [],
  }
}

const submit = async () => {
  const { id, number, doctor_ids, department_ids } = form.value
  const done = await run(
    () => (id ? updateRoom(id, { doctor_ids, department_ids }) : createRoom({ number, doctor_ids, department_ids })),
    `Room ${number} saved`
  )
  if (done) {
    form.value = null
    reload()
  }
}

const approve = async (request) => {
  if (await run(() => approveRoomRequest(request.id, { room_id: choices[request.id] }), 'Request approved')) reload()
}
const reject = async (request) => {
  if (await run(() => rejectRoomRequest(request.id), 'Request rejected')) reload()
}
</script>

<style scoped>
.request {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 240px), 1fr));
  gap: var(--space-4);
  align-items: end;
  padding-top: var(--space-3);
  border-top: 1px solid var(--color-border-card);
}
</style>
