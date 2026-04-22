// ─────────────────────────────────────────────────────────────────────────────
// api/auth.js
// ─────────────────────────────────────────────────────────────────────────────

import { USE_MOCK, apiFetch, ENDPOINTS } from './config'
import { findUserByEmail, createUser } from './mockStore'

const DELAY = (ms = 700) => new Promise((r) => setTimeout(r, ms))

// ── Login ─────────────────────────────────────────────────────────────────────
export async function apiLogin({ email, password }) {
  if (USE_MOCK) {
    await DELAY()
    const user = findUserByEmail(email)
    if (!user || user.password !== password) {
      throw new Error('Invalid email or password.')
    }
    const { password: _pw, ...safeUser } = user
    // Mock JWT token
    const token = btoa(JSON.stringify({ userId: safeUser.id, role: safeUser.role, exp: Date.now() + 86400000 }))
    return { user: safeUser, token }
  }

  // ── Real backend ──────────────────────────────────────────────────────────
  return apiFetch(ENDPOINTS.LOGIN, {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  })
  // Expected response: { user: {...}, token: "jwt_string" }
}

// ── Register ──────────────────────────────────────────────────────────────────
export async function apiRegister({ name, email, password, village }) {
  if (USE_MOCK) {
    await DELAY()
    const newUser = createUser({ name, email, password, village })
    const { password: _pw, ...safeUser } = newUser
    const token = btoa(JSON.stringify({ userId: safeUser.id, role: safeUser.role, exp: Date.now() + 86400000 }))
    return { user: safeUser, token }
  }

  // ── Real backend ──────────────────────────────────────────────────────────
  return apiFetch(ENDPOINTS.REGISTER, {
    method: 'POST',
    body: JSON.stringify({ name, email, password, village }),
  })
  // Expected response: { user: {...}, token: "jwt_string" }
}

// ── Logout ────────────────────────────────────────────────────────────────────
export async function apiLogout(token) {
  if (USE_MOCK) {
    await DELAY(200)
    return { success: true }
  }

  return apiFetch(ENDPOINTS.LOGOUT, { method: 'POST' }, token)
}

// ── Get current user (validate token on app load) ─────────────────────────────
export async function apiGetMe(token) {
  if (USE_MOCK) {
    // Decode mock token
    try {
      const payload = JSON.parse(atob(token))
      if (payload.exp < Date.now()) throw new Error('Token expired')
      const { findUserByEmail: _, getUsers } = await import('./mockStore')
      const { getUsers: getU } = await import('./mockStore')
      const users = getU()
      const user = users.find((u) => u.id === payload.userId)
      if (!user) throw new Error('User not found')
      const { password: _pw, ...safeUser } = user
      return { user: safeUser }
    } catch (e) {
      throw new Error('Invalid or expired session.')
    }
  }

  return apiFetch(ENDPOINTS.ME, {}, token)
}
