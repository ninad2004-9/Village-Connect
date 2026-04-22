// ─────────────────────────────────────────────────────────────────────────────
// api/villages.js
// ─────────────────────────────────────────────────────────────────────────────

import { USE_MOCK, apiFetch, ENDPOINTS } from './config'
import { getVillages, addVillage } from './mockStore'

const DELAY = (ms = 500) => new Promise((r) => setTimeout(r, ms))

// ── Fetch all villages ────────────────────────────────────────────────────────
export async function apiFetchVillages() {
  if (USE_MOCK) {
    await DELAY()
    return { villages: getVillages() }
  }

  return apiFetch(ENDPOINTS.VILLAGES)
  // Expected response: { villages: [{ id, name, district, state, pincode }] }
}

// ── Register a new village ────────────────────────────────────────────────────
export async function apiRegisterVillage({ name, district, state, pincode }) {
  if (USE_MOCK) {
    await DELAY()
    // Check duplicate
    const existing = getVillages().find(
      (v) => v.name.toLowerCase() === name.trim().toLowerCase()
    )
    if (existing) throw new Error(`Village "${name}" is already registered.`)

    const newVillage = addVillage({ name: name.trim(), district, state, pincode })
    return { village: newVillage }
  }

  return apiFetch(ENDPOINTS.VILLAGES, {
    method: 'POST',
    body: JSON.stringify({ name, district, state, pincode }),
  })
  // Expected response: { village: { id, name, district, state, pincode, registeredAt } }
}
