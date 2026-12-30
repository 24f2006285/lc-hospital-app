<template>
  <dialog ref="dialog" :aria-label="title" @close="$emit('close')">
    <div class="stack">
      <h2>{{ title }}</h2>
      <slot />
    </div>
  </dialog>
</template>

<script setup>
import { onMounted, ref } from 'vue'

// Render with v-if. The native dialog provides the focus trap and closes on Escape.
defineProps({ title: { type: String, required: true } })
defineEmits(['close'])

const dialog = ref(null)
onMounted(() => dialog.value.showModal())
</script>

<style scoped>
dialog {
  width: min(600px, calc(100vw - 32px));
  max-height: calc(100svh - 32px);
  padding: var(--space-6);
  overflow-y: auto;
  border: 0;
  border-radius: var(--radius-lg);
  color: inherit;
}
dialog::backdrop { background: rgb(15 35 40 / 0.5); }
</style>
