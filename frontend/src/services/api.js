import axios from 'axios'

const baseURL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api'

export const api = axios.create({ baseURL, headers: { Accept: 'application/json' }, timeout: 12000 })

export const studentApi = {
  list: (params) => api.get('/students', { params }).then(({ data }) => data),
  get: (id) => api.get(`/students/${id}`).then(({ data }) => data),
  create: (student) => api.post('/students', student).then(({ data }) => data),
  update: (id, student) => api.put(`/students/${id}`, student).then(({ data }) => data),
  patch: (id, fields) => api.patch(`/students/${id}`, fields).then(({ data }) => data),
  remove: (id) => api.delete(`/students/${id}`),
}

export const dashboardApi = {
  summary: () => api.get('/dashboard/summary').then(({ data }) => data),
}

export function getApiError(error) {
  if (error.response?.data?.fieldErrors) return error.response.data.fieldErrors
  return error.response?.data?.message || error.message || 'Something went wrong. Please try again.'
}
