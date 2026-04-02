import axios from 'axios'
import { getPublicApiUrl } from '@/lib/publicApiUrl'

const api = axios.create({
  baseURL: getPublicApiUrl(),
  headers: {
    'Content-Type': 'application/json',
  },
})

// Ajoute automatiquement le token JWT à chaque requête
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('access_token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// Gère les erreurs 401 — tentative refresh puis redirect
let isRefreshing = false
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true
      const refreshToken = localStorage.getItem('refresh_token')
      if (refreshToken && !isRefreshing) {
        isRefreshing = true
        try {
          const res = await api.post('/users/refresh', { refresh_token: refreshToken })
          const newToken = res.data.access_token
          localStorage.setItem('access_token', newToken)
          originalRequest.headers.Authorization = `Bearer ${newToken}`
          isRefreshing = false
          return api(originalRequest)
        } catch {
          isRefreshing = false
        }
      }
      localStorage.removeItem('access_token')
      localStorage.removeItem('refresh_token')
      // TODO: re-enable redirect
      // window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

export default api