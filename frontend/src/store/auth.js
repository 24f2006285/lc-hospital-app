import { defineStore } from 'pinia'
import { login as loginAPI, logout as logoutAPI } from '@/api/auth'

const AUTH_USER_KEY = 'hms_auth_user'

const readStoredUser = () => {
  try {
    return JSON.parse(localStorage.getItem(AUTH_USER_KEY))
  } catch {
    return null
  }
}

export const useAuthStore = defineStore('auth', {
  state: () => ({ user: readStoredUser() }),

  getters: {
    isAuthenticated: (state) => !!state.user,
    userRole: (state) => state.user?.role || null,
  },

  actions: {
    clearAuthState() {
      this.user = null
      localStorage.removeItem(AUTH_USER_KEY)
    },

    async login(credentials) {
      this.user = await loginAPI(credentials)
      localStorage.setItem(AUTH_USER_KEY, JSON.stringify(this.user))
      return this.user
    },

    async logout() {
      try {
        await logoutAPI()
      } catch {
        // The server session may already be gone; sign out locally either way.
      } finally {
        this.clearAuthState()
      }
    },
  },
})
