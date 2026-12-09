import axios from 'axios'

const apiURL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api'

export const backendOrigin = new URL(apiURL, window.location.origin).origin

const api = axios.create({
  baseURL: apiURL,
  withCredentials: true,
  xsrfCookieName: 'csrftoken',
  xsrfHeaderName: 'X-CSRFToken'
})

api.interceptors.request.use(config => {
  const token = localStorage.getItem('casablanca_access')

  const publicRoutes = [
    '/atractivos/',
    '/categorias/',
    '/rutas/',
    '/eventos/'
  ]

  const isPublicGet =
    config.method === 'get' &&
    publicRoutes.some(route => config.url.startsWith(route))

  const isPublicSurvey =
    config.method === 'post' &&
    config.url.startsWith('/encuestas/')

  const isAuthRoute =
    config.url.startsWith('/auth/')

  if (token && !isPublicGet && !isPublicSurvey && !isAuthRoute) {
    config.headers.Authorization = `Bearer ${token}`
  }

  return config
})

export default api




