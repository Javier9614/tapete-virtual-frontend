import api from './api'

export const register    = (data) => api.post('/api/auth/register', data)
export const login       = (data) => api.post('/api/auth/login', data)
export const refresh     = (data) => api.post('/api/auth/refresh', data)
export const getMe       = ()     => api.get('/api/auth/me')
export const updateMe    = (data) => api.patch('/api/auth/me', data)
