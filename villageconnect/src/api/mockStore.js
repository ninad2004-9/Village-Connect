// ─────────────────────────────────────────────────────────────────────────────
// api/mockStore.js  — simulates a real database in localStorage
// When USE_MOCK=false these are never imported.
// ─────────────────────────────────────────────────────────────────────────────

import { MOCK_USERS, VILLAGES as SEED_VILLAGES } from '../data/users'

const USERS_KEY    = 'vc_db_users'
const VILLAGES_KEY = 'vc_db_villages'

// ── Villages ──────────────────────────────────────────────────────────────────
export function getVillages() {
  try {
    const stored = localStorage.getItem(VILLAGES_KEY)
    if (stored) return JSON.parse(stored)
  } catch (_) {}

  // Seed from static list
  const seeded = SEED_VILLAGES.map((name, i) => ({
    id: `v-${i + 1}`,
    name,
    district: 'Uttar Pradesh',
    state: 'UP',
    pincode: '',
    registeredAt: new Date().toISOString(),
  }))
  localStorage.setItem(VILLAGES_KEY, JSON.stringify(seeded))
  return seeded
}

export function saveVillages(villages) {
  localStorage.setItem(VILLAGES_KEY, JSON.stringify(villages))
}

export function addVillage(village) {
  const all = getVillages()
  const newVillage = { ...village, id: `v-${Date.now()}`, registeredAt: new Date().toISOString() }
  const updated = [...all, newVillage]
  saveVillages(updated)
  return newVillage
}

// ── Users ─────────────────────────────────────────────────────────────────────
export function getUsers() {
  try {
    const stored = localStorage.getItem(USERS_KEY)
    if (stored) return JSON.parse(stored)
  } catch (_) {}

  // Seed from static mock list
  localStorage.setItem(USERS_KEY, JSON.stringify(MOCK_USERS))
  return MOCK_USERS
}

export function saveUsers(users) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users))
}

export function findUserByEmail(email) {
  return getUsers().find((u) => u.email.toLowerCase() === email.toLowerCase())
}

export function createUser(userData) {
  const users = getUsers()
  const existing = findUserByEmail(userData.email)
  if (existing) throw new Error('An account with this email already exists.')

  const initials = userData.name.split(' ').map((w) => w[0]).join('').toUpperCase().slice(0, 2)
  const newUser = {
    id: `user-${Date.now()}`,
    name: userData.name,
    email: userData.email.toLowerCase(),
    password: userData.password,   // real backend would hash this
    role: 'user',
    village: userData.village,
    avatar: initials,
    createdAt: new Date().toISOString(),
  }
  saveUsers([...users, newUser])
  return newUser
}
