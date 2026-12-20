import { API_URL } from './config.js'
import { clearTokens, getAccessToken, getRefreshToken, saveTokens } from './storage/tokens.js'

const base = API_URL.replace(/\/$/, '')
const TIMEOUT_MS = 10000
let onUnauthorized = () => {}
let refreshPromise = null
export function setUnauthorizedHandler(handler) { onUnauthorized = handler }

export function mediaUrl(path) {
  if (!path) return null
  return /^https?:\/\//i.test(path) ? path : base + '/' + path.replace(/^\//, '')
}

function messageOf(data) {
  if (typeof data?.detail === 'string') return data.detail
  if (Array.isArray(data)) return data.map(messageOf).join(' ')
  if (typeof data === 'string') return data
  if (data && typeof data === 'object') {
    return Object.entries(data).map(([field, value]) => field + ': ' + messageOf(value)).join('\n')
  }
  return ''
}

async function send(path, { method = 'GET', body, auth = true } = {}) {
  const headers = { Accept: 'application/json' }
  if (body !== undefined) headers['Content-Type'] = 'application/json'
  const token = getAccessToken()
  if (auth && token) headers.Authorization = 'Bearer ' + token
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS)
  try {
    const response = await fetch(base + path, { method, headers, signal: controller.signal,
      body: body === undefined ? undefined : JSON.stringify(body) })
    const data = await response.text()
    let json = null
    try { json = JSON.parse(data) } catch { /* HTML or empty response */ }
    return { status: response.status, ok: response.ok, data: json }
  } catch {
    throw new Error('Сервер ' + base + ' недоступен. Проверьте Django и сеть Wi-Fi.')
  } finally { clearTimeout(timer) }
}

async function refreshAccess() {
  if (!refreshPromise) {
    refreshPromise = (async () => {
      const refresh = getRefreshToken()
      if (!refresh) return false
      const result = await send('/api/auth/token/refresh/', { auth: false, method: 'POST', body: { refresh } })
      if (!result.ok || !result.data?.access || getRefreshToken() !== refresh) return false
      await saveTokens(result.data)
      return true
    })().finally(() => { refreshPromise = null })
  }
  return refreshPromise
}

async function request(path, options = {}) {
  const before = getAccessToken()
  let result = await send(path, options)
  if (result.status === 401 && options.auth !== false && (before || getRefreshToken())) {
    const changed = getAccessToken() && getAccessToken() !== before
    if (changed || await refreshAccess()) {
      result = await send(path, options)
    }
    if (result.status === 401) {
      await clearTokens()
      onUnauthorized()
    }
  }
  if (!result.ok) {
    const error = new Error(messageOf(result.data) || 'Сервер ответил ошибкой ' + result.status)
    error.status = result.status
    error.data = result.data
    throw error
  }
  return result.data
}

// 0.8 с заданием 11.4 возвращает count/results/next/previous, а до 11.4 — массив.
// Собираем все страницы небольшого учебного каталога, иначе в корзине видны лишь первые 8 товаров.
async function allPages(path, options) {
  const items = []
  for (let page = 1; ; page++) {
    const data = await request(path + (page === 1 ? '' : '?page=' + page), options)
    if (Array.isArray(data)) return data
    if (!Array.isArray(data?.results)) throw new Error('Неожиданный формат списка от API')
    items.push(...data.results)
    if (!data.next) return items
  }
}

export function fetchProducts() { return allPages('/api/catalog/products/', { auth: false }) }
export function fetchProduct(id) { return request('/api/catalog/products/' + encodeURIComponent(id) + '/', { auth: false }) }
export function login(username, password) {
  return request('/api/auth/token/', { method: 'POST', body: { username, password }, auth: false })
}
export function register(body) { return request('/api/auth/register/', { method: 'POST', body, auth: false }) }
export function fetchMe() { return request('/api/auth/me/') }
export function updateProfile(body) { return request('/api/auth/me/', { method: 'PATCH', body }) }
export function createOrder(body) { return request('/api/orders/', { method: 'POST', body }) }
export function fetchOrders() { return allPages('/api/orders/') }
export function fetchOrder(id) { return request('/api/orders/' + encodeURIComponent(id) + '/') }
export function cancelOrder(id) { return request('/api/orders/' + encodeURIComponent(id) + '/cancel/', { method: 'POST' }) }
