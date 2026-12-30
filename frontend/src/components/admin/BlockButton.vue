<template>
  <button class="btn" :class="{ danger: user.is_active }" type="button" :disabled="busy" @click="toggle">
    {{ user.is_active ? 'Block' : 'Unblock' }}<span class="sr-only"> {{ user.full_name }}</span>
  </button>
</template>

<script setup>
import { blockUser, unblockUser } from '@/api/admin'
import { useAction } from '@/composables/useAction'

const props = defineProps({ user: { type: Object, required: true } })
const emit = defineEmits(['changed'])
const { busy, run } = useAction()

const toggle = async () => {
  const { id, full_name, is_active } = props.user
  if (is_active && !window.confirm(`Block ${full_name}? They will be signed out and cannot sign in until unblocked.`)) return
  const done = await run(() => (is_active ? blockUser(id) : unblockUser(id)), `${full_name} ${is_active ? 'blocked' : 'unblocked'}`)
  if (done) emit('changed')
}
</script>
