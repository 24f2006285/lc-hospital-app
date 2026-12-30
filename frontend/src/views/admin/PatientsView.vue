<template>
  <div class="stack">
    <PageHeader title="Patients" />
    <LoadState :loading="loading" :error="error" :ready="!!data" @retry="reload">
      <section class="panel stack-sm">
        <div class="field search">
          <label for="search">Name, email or phone</label>
          <input id="search" v-model="search" type="search" />
        </div>
        <p v-if="!filtered.length" class="state-text">No patients match.</p>
        <table v-else>
          <thead>
            <tr><th>Name</th><th>Phone</th><th>Departments</th><th>Appointments</th><th>Status</th><th><span class="sr-only">Actions</span></th></tr>
          </thead>
          <tbody>
            <tr v-for="patient in filtered" :key="patient.id">
              <td data-label="Name"><span><strong>{{ patient.full_name }}</strong><br /><span class="small muted">{{ patient.email }}</span></span></td>
              <td data-label="Phone">{{ patient.phone || 'Not given' }}</td>
              <td data-label="Departments">{{ patient.departments.map((d) => d.name).join(', ') || 'None' }}</td>
              <td data-label="Appointments">{{ patient.appointment_count }}</td>
              <td data-label="Status"><StatusBadge :status="patient.is_active ? 'active' : 'blocked'" /></td>
              <td class="actions"><BlockButton :user="patient" @changed="reload" /></td>
            </tr>
          </tbody>
        </table>
      </section>
    </LoadState>
  </div>
</template>

<script setup>
import { computed, ref } from 'vue'
import BlockButton from '@/components/admin/BlockButton.vue'
import LoadState from '@/components/LoadState.vue'
import PageHeader from '@/components/PageHeader.vue'
import StatusBadge from '@/components/StatusBadge.vue'
import { getPatients } from '@/api/admin'
import { useLoad } from '@/composables/useLoad'

const { data, loading, error, reload } = useLoad(getPatients)
const search = ref('')
const filtered = computed(() => {
  const term = search.value.trim().toLowerCase()
  return data.value.filter((p) => `${p.full_name} ${p.email} ${p.phone || ''}`.toLowerCase().includes(term))
})
</script>

<style scoped>
.search { max-width: 360px; }
</style>
