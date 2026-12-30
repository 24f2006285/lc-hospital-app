<template>
  <div class="stack">
    <PageHeader title="Doctors">
      <button class="btn primary" type="button" :disabled="!data" @click="openForm">Register doctor</button>
    </PageHeader>
    <LoadState :loading="loading" :error="error" :ready="!!data" @retry="reload">
      <section class="panel">
        <p v-if="!data.doctors.length" class="state-text">No doctors yet. Register the first one.</p>
        <table v-else>
          <thead>
            <tr><th>Name</th><th>Department</th><th>Rooms</th><th>Status</th><th><span class="sr-only">Actions</span></th></tr>
          </thead>
          <tbody>
            <tr v-for="doctor in data.doctors" :key="doctor.id">
              <td data-label="Name"><span><strong>{{ doctor.full_name }}</strong><br /><span class="small muted">{{ doctor.email }}</span></span></td>
              <td data-label="Department"><span>{{ doctor.department.name }}<br /><span class="small muted">{{ doctor.qualification }}</span></span></td>
              <td data-label="Rooms">{{ doctor.rooms.map((r) => r.number).join(', ') || 'None' }}</td>
              <td data-label="Status"><StatusBadge :status="doctor.is_active ? 'active' : 'blocked'" /></td>
              <td class="actions"><BlockButton :user="doctor" @changed="reload" /></td>
            </tr>
          </tbody>
        </table>
      </section>
    </LoadState>

    <BaseModal v-if="form" title="Register doctor" @close="form = null">
      <form class="form" @submit.prevent="submit">
        <div class="field">
          <label for="d-name">Full name</label>
          <input id="d-name" v-model.trim="form.full_name" required />
        </div>
        <div class="field">
          <label for="d-email">Email</label>
          <input id="d-email" v-model.trim="form.email" type="email" required />
          <p class="small muted">Sign-in details are sent to this address.</p>
        </div>
        <div class="field">
          <label for="d-dept">Department</label>
          <select id="d-dept" v-model="form.department_id" required>
            <option value="" disabled>Choose a department</option>
            <option v-for="d in activeDepartments" :key="d.id" :value="d.id">{{ d.name }}</option>
          </select>
        </div>
        <div class="field">
          <label for="d-qual">Qualification (optional)</label>
          <input id="d-qual" v-model.trim="form.qualification" placeholder="MD Cardiology" />
        </div>
        <div class="field">
          <label for="d-exp">Years of experience</label>
          <input id="d-exp" v-model.number="form.experience_years" type="number" min="0" required />
        </div>
        <div class="row">
          <button class="btn primary" type="submit" :disabled="busy">Register doctor</button>
          <button class="btn" type="button" @click="form = null">Cancel</button>
        </div>
      </form>
    </BaseModal>
  </div>
</template>

<script setup>
import { computed, ref } from 'vue'
import { toast } from 'vue3-toastify'
import BaseModal from '@/components/BaseModal.vue'
import BlockButton from '@/components/admin/BlockButton.vue'
import LoadState from '@/components/LoadState.vue'
import PageHeader from '@/components/PageHeader.vue'
import StatusBadge from '@/components/StatusBadge.vue'
import { getDepartments, getDoctors, registerDoctor } from '@/api/admin'
import { useAction } from '@/composables/useAction'
import { useLoad } from '@/composables/useLoad'

const { data, loading, error, reload } = useLoad(async () => {
  const [doctors, departments] = await Promise.all([getDoctors(), getDepartments()])
  return { doctors, departments }
})
const { busy, run } = useAction()
const form = ref(null)
const activeDepartments = computed(() => data.value.departments.filter((d) => d.is_active))

const openForm = () => {
  form.value = { full_name: '', email: '', department_id: '', qualification: '', experience_years: 0 }
}

const submit = () =>
  run(async () => {
    const doctor = await registerDoctor(form.value)
    form.value = null
    if (doctor.mock_password) {
      toast.info(`Demo mode sends no email. ${doctor.full_name} can sign in with ${doctor.mock_password}`, { autoClose: false })
    } else {
      toast.success(`${doctor.full_name} registered. Sign-in details sent to ${doctor.email}`)
    }
    reload()
  })
</script>
