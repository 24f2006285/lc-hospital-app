import { onMounted, ref } from 'vue'

// Loads data when the component mounts. `reload` refreshes without clearing what is on screen.
export const useLoad = (fetcher) => {
  const data = ref(null)
  const loading = ref(true)
  const error = ref('')

  const reload = async () => {
    loading.value = true
    error.value = ''
    try {
      data.value = await fetcher()
    } catch (err) {
      error.value = err.message
    } finally {
      loading.value = false
    }
  }

  onMounted(reload)
  return { data, loading, error, reload }
}
