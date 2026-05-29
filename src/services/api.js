// Instancia de axios con interceptores de auth y refresh automático
import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3001',
  withCredentials: false,
})

// Añade el token de acceso en cada petición
api.interceptors.request.use(config => {
  // Import dinámico para evitar dependencia circular
  const raw = localStorage.getItem('tapete-auth')
  if (raw) {
    try {
      const { state } = JSON.parse(raw)
      if (state?.accessToken) {
        config.headers.Authorization = `Bearer ${state.accessToken}`
      }
    } catch { /* ignore */ }
  }
  return config
})

// En 401: intenta refresh una sola vez
api.interceptors.response.use(
  res => res,
  async err => {
    const original = err.config
    if (err.response?.status === 401 && !original._retry) {
      original._retry = true
      try {
        const raw = localStorage.getItem('tapete-auth')
        if (raw) {
          const { state } = JSON.parse(raw)
          const { data } = await axios.post(
            `${original.baseURL || 'http://localhost:3001'}/api/auth/refresh`,
            { refreshToken: state?.refreshToken }
          )
          // Actualiza tokens en localStorage (el store los persistirá)
          const parsed = JSON.parse(raw)
          parsed.state.accessToken = data.accessToken
          parsed.state.refreshToken = data.refreshToken
          localStorage.setItem('tapete-auth', JSON.stringify(parsed))
          original.headers.Authorization = `Bearer ${data.accessToken}`
          return api(original)
        }
      } catch {
        localStorage.removeItem('tapete-auth')
        window.location.href = '/login'
      }
    }
    return Promise.reject(err)
  }
)

export default api
