<template>
  <div v-if="error" class="form-error row between" role="alert">
    <span>{{ error }}</span>
    <button class="btn" type="button" @click="$emit('retry')">Try again</button>
  </div>
  <p v-else-if="loading && !ready" class="state-text" role="status">Loading…</p>
  <slot v-else-if="ready" />
</template>

<script setup>
defineProps({ loading: Boolean, error: { type: String, default: '' }, ready: Boolean })
defineEmits(['retry'])
</script>
