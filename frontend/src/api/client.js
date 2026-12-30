import axios from 'axios'

export const USE_MOCK = import.meta.env.VITE_USE_MOCK === 'true'

const client = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  timeout: 10000,
  withCredentials: true,
})

if (USE_MOCK) {
  client.defaults.adapter = async (config) => {
    const { mockAdapter } = await import('./mock/adapter')
    return mockAdapter(config)
  }
}

// Success resolves to the JSON body. Failures carry the backend's { error } text as err.message.
client.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const status = error.response?.status
    const url = error.config?.url

    if (url !== '/login') {
      if (status === 401 || (status === 403 && url === '/user_info')) {
        window.dispatchEvent(new Event('hms:force-logout'))
      } else if (status === 403) {
        // Either this one action is off limits or the account was just blocked. Asking tells us which.
        client.get('/user_info').catch(() => {})
      }
    }

    const serverMessage = error.response?.data?.error
    if (serverMessage) error.message = serverMessage
    else if (!error.response) error.message = 'Could not reach the server. Check your connection and try again.'
    else error.message = 'The server could not complete this request. Try again in a moment.'

    return Promise.reject(error)
  }
)

export default client
