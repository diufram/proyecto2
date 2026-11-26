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

api.interceptors.response.use(
  (respuesta) => {
    if (respuesta.data?.status === 'success' && 'data' in respuesta.data) {
      respuesta.data = respuesta.data.data
    }

    return respuesta
  },
  (error) => {
    const url: string = error.config?.url ?? ''
    const esLogin = url.includes('/login') || url.includes('/registro')

    if (error.response?.status === 401 && !esLogin) {
      window.dispatchEvent(new Event('sesion-expirada'))
    }

    return Promise.reject(error)
  },
)

export const csrfCookie = () =>
  axios.get(`${import.meta.env.BASE_URL}sanctum/csrf-cookie`, {
    withCredentials: true,
  })

export default api
