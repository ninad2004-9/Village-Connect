// ─────────────────────────────────────────────────────────────────────────────
// api/complaints.js
// ─────────────────────────────────────────────────────────────────────────────

import { USE_MOCK, BASE_URL, ENDPOINTS, apiFetch } from './config'
import { getComplaints, addComplaint, updateComplaintStatus } from '../data/complaints'

const DELAY = (ms = 600) => new Promise((r) => setTimeout(r, ms))

// ── Fetch complaints ──────────────────────────────────────────────────────────
export async function apiFetchComplaints({ village, status, token } = {}) {
  if (USE_MOCK) {
    await DELAY()
    const all = getComplaints()
    let result = village ? all.filter((c) => c.village === village) : all
    if (status && status !== 'All') result = result.filter((c) => c.status === status)
    return { complaints: result }
  }

  const params = new URLSearchParams()
  if (village && village !== 'All') params.set('village', village)
  if (status && status !== 'All') params.set('status', status)
  const qs = params.toString() ? `?${params.toString()}` : ''
  return apiFetch(`${ENDPOINTS.COMPLAINTS}${qs}`, {}, token)
}

// ── Create complaint (supports photo upload via FormData) ─────────────────────
export async function apiCreateComplaint(complaintData, token) {
  if (USE_MOCK) {
    await DELAY()
    const newComplaint = {
      ...complaintData,
      id: `c-${Date.now()}`,
      status: 'Pending',
      createdAt: new Date().toISOString(),
      likes: 0,
    }
    addComplaint(newComplaint)
    return { complaint: newComplaint }
  }

  // Real backend: send multipart/form-data so photos go to Cloudinary
  const fd = new FormData()
  fd.append('category', complaintData.category)
  fd.append('title',    complaintData.title)
  fd.append('body',     complaintData.body)

  // Convert base64 photos back to Blob for upload
  for (const photo of (complaintData.photos || [])) {
    const res  = await fetch(photo.base64)
    const blob = await res.blob()
    fd.append('photos', blob, photo.name || 'photo.jpg')
  }

  const response = await fetch(`${BASE_URL}${ENDPOINTS.COMPLAINTS}`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    // Do NOT set Content-Type — browser auto-sets multipart boundary
    body: fd,
  })
  if (!response.ok) {
    const err = await response.json().catch(() => ({}))
    throw new Error(err.message || 'Failed to submit complaint')
  }
  return response.json()
}

// ── Update complaint status (admin only) ──────────────────────────────────────
export async function apiUpdateStatus(id, status, token) {
  if (USE_MOCK) {
    await DELAY(400)
    const updated = updateComplaintStatus(id, status)
    return { complaints: updated }
  }

  return apiFetch(ENDPOINTS.COMPLAINT_STATUS(id), {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  }, token)
}
