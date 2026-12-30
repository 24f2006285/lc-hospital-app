import { ref } from 'vue'

// Free times for one doctor. Ignores a slow answer for a doctor who is no longer selected.
export const useSlots = (fetchSlots) => {
  const days = ref(null)
  const slot = ref(null)
  const error = ref('')
  let latest = 0

  const loadSlots = async (doctorId) => {
    const request = ++latest
    days.value = null
    slot.value = null
    error.value = ''
    if (!doctorId) return
    try {
      const result = await fetchSlots(doctorId)
      if (request === latest) days.value = result
    } catch (err) {
      if (request === latest) error.value = err.message
    }
  }

  return { days, slot, error, loadSlots }
}
