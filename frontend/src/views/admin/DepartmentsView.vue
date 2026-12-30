<template>
  <div class="stack">
    <PageHeader title="Departments" subtitle="Patients can only book with active departments.">
      <button class="btn primary" type="button" @click="openForm">Add department</button>
    </PageHeader>
    <LoadState :loading="loading" :error="error" :ready="!!data" @retry="reload">
      <section class="panel">
        <table>
          <thead>
            <tr><th>Name</th><th>Doctors</th><th>Status</th><th><span class="sr-only">Actions</span></th></tr>
          </thead>
          <tbody>
            <tr v-for="department in data" :key="department.id">
              <td data-label="Name"><span><strong>{{ department.name }}</strong><br /><span class="small muted">{{ department.description }}</span></span></td>
              <td data-label="Doctors">{{ department.doctor_count }}</td>
              <td data-label="Status"><StatusBadge :status="department.is_active ? 'active' : 'inactive'" /></td>
              <td class="actions">
                <button class="btn" :class="{ danger: department.is_active }" type="button" :disabled="busy" @click="toggle(department)">
                  {{ department.is_active ? 'Deactivate' : 'Activate' }}<span class="sr-only"> {{ department.name }}</span>
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </section>
    </LoadState>

    <BaseModal v-if="form" title="Add department" @close="form = null">
      <form class="form" @submit.prevent="submit">
        <div class="field">
          <label for="dep-name">Name</label>
          <input id="dep-name" v-model.trim="form.name" required />
        </div>
        <div class="field">
          <label for="dep-desc">Description (optional)</label>
          <input id="dep-desc" v-model.trim="form.description" />
        </div>
        <div class="row">
          <button class="btn primary" type="submit" :disabled="busy">Add department</button>
          <button class="btn" type="button" @click="form = null">Cancel</button>
        </div>
      </form>
    </BaseModal>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import BaseModal from '@/components/BaseModal.vue'
import LoadState from '@/components/LoadState.vue'
import PageHeader from '@/components/PageHeader.vue'
import StatusBadge from '@/components/StatusBadge.vue'
import { activateDepartment, createDepartment, deactivateDepartment, getDepartments } from '@/api/admin'
import { useAction } from '@/composables/useAction'
import { useLoad } from '@/composables/useLoad'

const { data, loading, error, reload } = useLoad(getDepartments)
const { busy, run } = useAction()
const form = ref(null)

const openForm = () => {
  form.value = { name: '', description: '' }
}

const submit = async () => {
  if (await run(() => createDepartment(form.value), 'Department added')) {
    form.value = null
    reload()
  }
}

const toggle = async ({ id, name, is_active }) => {
  if (is_active && !window.confirm(`Deactivate ${name}? New bookings stop. Existing appointments stay in place.`)) return
  const done = await run(
    () => (is_active ? deactivateDepartment(id) : activateDepartment(id)),
    `${name} ${is_active ? 'deactivated' : 'activated'}`
  )
  if (done) reload()
}
</script>
