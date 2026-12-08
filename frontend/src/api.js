import axios from 'axios'

const apiURL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api'

export const backendOrigin = new URL(apiURL).origin

const api = axios.create({
  baseURL: apiURL,
  withCredentials: true
})

api.interceptors.request.use(config => {
  const token = localStorage.getItem('casablanca_access')

  const publicRoutes = [
    '/atractivos/',
    '/categorias/',
    '/rutas/',
    '/eventos/'
  ]

  const isPublic = config.method === 'get' &&
    publicRoutes.some(route => config.url.startsWith(route))

  if (token && !isPublic) {
    config.headers.Authorization = `Bearer ${token}`
  }

  return config
})

export default api




