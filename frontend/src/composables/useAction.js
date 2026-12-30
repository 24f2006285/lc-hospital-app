import { ref } from 'vue'
import { toast } from 'vue3-toastify'

// Runs a write once at a time and reports the outcome. Resolves to true on success.
export const useAction = () => {
  const busy = ref(false)

  const run = async (action, successMessage) => {
    if (busy.value) return false
    busy.value = true
    try {
      await action()
      if (successMessage) toast.success(successMessage)
      return true
    } catch (err) {
      toast.error(err.message)
      return false
    } finally {
      busy.value = false
    }
  }

  return { busy, run }
}
