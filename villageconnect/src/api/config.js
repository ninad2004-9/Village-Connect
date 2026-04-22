// ─────────────────────────────────────────────────────────────────────────────
// api/config.js
//
// Set USE_MOCK=true  → uses localStorage (no backend needed)
// Set USE_MOCK=false → calls your real Express backend
// ─────────────────────────────────────────────────────────────────────────────

export const USE_MOCK = true    // ← mock mode: works without backend

export const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'

export const ENDPOINTS = {
  LOGIN:             '/auth/login',
  REGISTER:          '/auth/register',
  ME:                '/auth/me',
  LOGOUT:            '/auth/logout',
  VILLAGES:          '/villages',
  VILLAGE_BY_ID:     (id) => `/villages/${id}`,
  COMPLAINTS:        '/complaints',
  COMPLAINT_BY_ID:   (id) => `/complaints/${id}`,
  COMPLAINT_STATUS:  (id) => `/complaints/${id}/status`,
  MY_COMPLAINTS:     '/complaints/my',
}

export function getHeaders(token = null) {
  const headers = { 'Content-Type': 'application/json' }
  if (token) headers['Authorization'] = `Bearer ${token}`
  return headers
}

export async function apiFetch(endpoint, options = {}, token = null) {
  const url = `${BASE_URL}${endpoint}`
  const response = await fetch(url, {
    ...options,
    headers: { ...getHeaders(token), ...(options.headers || {}) },
  })
  if (!response.ok) {
    const errData = await response.json().catch(() => ({}))
    throw new Error(errData.message || `Request failed: ${response.status}`)
  }
  return response.json()
}