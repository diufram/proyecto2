import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? '/api',
  headers: {
    Accept: 'application/json',
    'Content-Type': 'application/json',
  },
  withCredentials: true,
  withXSRFToken: true,
  timeout: 15000,
})

export const csrfCookie = () =>
  axios.get('/sanctum/csrf-cookie', { withCredentials: true })

export default api
