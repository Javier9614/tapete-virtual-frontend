import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import * as authService from '../services/auth.service'

const useAuthStore = create(
  persist(
    (set, get) => ({
      user: null,
      accessToken: null,
      refreshToken: null,

      // ── Registro ───────────────────────────────────────────────────────
      register: async (email, password, nickname) => {
        const { data } = await authService.register({ email, password, nickname })
        set({ user: data.user, accessToken: data.accessToken, refreshToken: data.refreshToken })
        return data
      },

      // ── Login ──────────────────────────────────────────────────────────
      login: async (email, password) => {
        const { data } = await authService.login({ email, password })
        set({ user: data.user, accessToken: data.accessToken, refreshToken: data.refreshToken })
        return data
      },

      // ── Logout ─────────────────────────────────────────────────────────
      logout: () => set({ user: null, accessToken: null, refreshToken: null }),

      // ── Refresh manual (usado por el interceptor de api.js) ───────────
      refreshTokens: async () => {
        const { data } = await authService.refresh({ refreshToken: get().refreshToken })
        set({ accessToken: data.accessToken, refreshToken: data.refreshToken })
        return data
      },

      // ── Actualizar perfil (tapete, nickname) ───────────────────────────
      updateUser: async (updates) => {
        const { data } = await authService.updateMe(updates)
        set({ user: data })
        return data
      },

      // ── Comprobar si hay sesión válida al arrancar ──────────────────────
      loadUser: async () => {
        if (!get().accessToken) return
        try {
          const { data } = await authService.getMe()
          set({ user: data })
        } catch {
          set({ user: null, accessToken: null, refreshToken: null })
        }
      },
    }),
    {
      name: 'tapete-auth',
      partialize: (s) => ({
        user: s.user,
        accessToken: s.accessToken,
        refreshToken: s.refreshToken,
      }),
    }
  )
)

export default useAuthStore
