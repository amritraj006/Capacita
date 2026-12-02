/**
 * Capacita Enterprise API Client with Automatic Token Refresh
 */

const BASE_URL = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api').replace(/\/+$/, '')

export const getStoredTokens = () => {
  return {
    access: localStorage.getItem('capacita_access_token'),
    refresh: localStorage.getItem('capacita_refresh_token'),
  }
}

export const setStoredTokens = (access, refresh) => {
  if (access) localStorage.setItem('capacita_access_token', access)
  if (refresh) localStorage.setItem('capacita_refresh_token', refresh)
}

export const clearStoredTokens = () => {
  localStorage.removeItem('capacita_access_token')
  localStorage.removeItem('capacita_refresh_token')
  localStorage.removeItem('capacita_user')
}

let refreshPromise = null

export async function apiClient(endpoint, options = {}) {
  const { access, refresh } = getStoredTokens()

  const isFormData = options.body instanceof FormData
  const headers = {
    ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
    ...(options.headers || {}),
  }

  if (access && !headers['Authorization']) {
    headers['Authorization'] = `Bearer ${access}`
  }

  const controller = new AbortController()
  const timeoutMs = options.timeout || 20000
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs)

  const config = {
    ...options,
    headers,
    signal: options.signal || controller.signal,
  }

  let response
  try {
    response = await fetch(`${BASE_URL}${endpoint}`, config)
  } catch (err) {
    clearTimeout(timeoutId)
    if (err.name === 'AbortError') {
      throw new Error('Request timed out. Please check your network connection and try again.')
    }
    throw new Error('Unable to reach the server. Please verify your connection or server status.')
  }
  clearTimeout(timeoutId)

  // Token expired: attempt automatic refresh
  if (response.status === 401 && refresh && !endpoint.includes('/accounts/token/refresh/')) {
    if (!refreshPromise) {
      refreshPromise = (async () => {
        const refreshResponse = await fetch(`${BASE_URL}/accounts/token/refresh/`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ refresh }),
        })

        if (!refreshResponse.ok) throw new Error('Token refresh failed')
        const refreshData = await refreshResponse.json()
        const newAccess = refreshData.access
        setStoredTokens(newAccess, refreshData.refresh || refresh)
        return newAccess
      })().finally(() => {
        refreshPromise = null
      })
    }

    try {
      const newAccessToken = await refreshPromise
      config.headers['Authorization'] = `Bearer ${newAccessToken}`
      return fetch(`${BASE_URL}${endpoint}`, config)
    } catch {
      clearStoredTokens()
      window.dispatchEvent(new CustomEvent('auth:expired'))
      return response
    }
  }

  return response
}
