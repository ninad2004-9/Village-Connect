// ─────────────────────────────────────────────────────────────────────────────
// Seed complaints data — stored in localStorage so changes persist in session
// ─────────────────────────────────────────────────────────────────────────────

export const CATEGORIES = ['Health', 'Education', 'Agriculture', 'Infrastructure', 'Water Supply', 'Electricity', 'Government', 'Other']

export const STATUS = {
  PENDING: 'Pending',
  IN_PROGRESS: 'In Progress',
  COMPLETED: 'Completed',
}

const SEED_COMPLAINTS = [
  {
    id: 'c-1', userId: 'user-1', userName: 'Priya Sharma', village: 'Rampur',
    category: 'Water Supply', title: 'No drinking water for 3 days',
    body: 'The main pipeline near the temple has burst. Entire village has no access to clean drinking water. Children and elderly are most affected. Please send repair team urgently.',
    status: STATUS.IN_PROGRESS, createdAt: '2025-04-10T08:30:00Z', likes: 12, avatar: 'PS',
  },
  {
    id: 'c-2', userId: 'user-1', userName: 'Priya Sharma', village: 'Rampur',
    category: 'Education', title: 'Primary school roof is leaking badly',
    body: 'The roof of classroom 3 and 4 in Government Primary School leaks heavily during rain. Classes have been cancelled twice this month. Students are suffering.',
    status: STATUS.PENDING, createdAt: '2025-04-08T10:00:00Z', likes: 8, avatar: 'PS',
  },
  {
    id: 'c-3', userId: 'user-1', userName: 'Priya Sharma', village: 'Rampur',
    category: 'Electricity', title: 'Power cuts lasting 10+ hours daily',
    body: 'We are experiencing power outages from 8 AM to 6 PM every day for the past 2 weeks. This is affecting businesses, students, and medical equipment at home.',
    status: STATUS.COMPLETED, createdAt: '2025-03-28T09:00:00Z', likes: 20, avatar: 'PS',
  },
  {
    id: 'c-4', userId: 'user-2', userName: 'Amit Patel', village: 'Sundarpur',
    category: 'Infrastructure', title: 'Main road full of potholes after monsoon',
    body: 'The road connecting Sundarpur to the state highway has more than 50 potholes. Two accidents have already happened. Please repair before someone is seriously injured.',
    status: STATUS.PENDING, createdAt: '2025-04-11T07:45:00Z', likes: 15, avatar: 'AP',
  },
  {
    id: 'c-5', userId: 'user-2', userName: 'Amit Patel', village: 'Sundarpur',
    category: 'Health', title: 'PHC doctor absent for 2 weeks',
    body: 'The government doctor at Sundarpur Primary Health Centre has not reported to duty for the past 14 days. Patients are being forced to travel 20 km to the nearest town.',
    status: STATUS.IN_PROGRESS, createdAt: '2025-04-09T11:00:00Z', likes: 22, avatar: 'AP',
  },
  {
    id: 'c-6', userId: 'user-3', userName: 'Meena Devi', village: 'Malegaon',
    category: 'Agriculture', title: 'Irrigation canal blocked by debris',
    body: 'The canal that supplies water to farms in the eastern area of Malegaon is completely blocked by fallen trees and debris. Over 40 farmers are unable to irrigate their fields.',
    status: STATUS.PENDING, createdAt: '2025-04-12T06:00:00Z', likes: 18, avatar: 'MD',
  },
  {
    id: 'c-7', userId: 'user-3', userName: 'Meena Devi', village: 'Malegaon',
    category: 'Government', title: 'Ration shop not distributing quota',
    body: 'The fair price shop owner has not distributed the monthly ration for April. Families with ration cards are being turned away. This has been reported to the gram panchayat with no response.',
    status: STATUS.IN_PROGRESS, createdAt: '2025-04-07T09:30:00Z', likes: 30, avatar: 'MD',
  },
  {
    id: 'c-8', userId: 'user-4', userName: 'Suresh Yadav', village: 'Kannauj',
    category: 'Water Supply', title: 'Borewell motor broken since March',
    body: 'The borewell motor installed by the gram panchayat broke down in March. Despite multiple complaints, no repair has been done. Women walk 3 km daily to fetch water.',
    status: STATUS.PENDING, createdAt: '2025-04-13T08:15:00Z', likes: 25, avatar: 'SY',
  },
  {
    id: 'c-9', userId: 'user-4', userName: 'Suresh Yadav', village: 'Kannauj',
    category: 'Electricity', title: 'Street lights not working for a month',
    body: 'All 12 street lights in the market area have been non-functional for over a month. Night travel is unsafe, especially for women. Repeated complaints to electricity office ignored.',
    status: STATUS.COMPLETED, createdAt: '2025-03-15T14:00:00Z', likes: 10, avatar: 'SY',
  },
]

const STORAGE_KEY = 'vc_complaints'

export function getComplaints() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored) return JSON.parse(stored)
  } catch (_) {}
  // Seed initial data
  localStorage.setItem(STORAGE_KEY, JSON.stringify(SEED_COMPLAINTS))
  return SEED_COMPLAINTS
}

export function saveComplaints(complaints) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(complaints))
}

export function addComplaint(complaint) {
  const all = getComplaints()
  const updated = [complaint, ...all]
  saveComplaints(updated)
  return updated
}

export function updateComplaintStatus(id, newStatus) {
  const all = getComplaints()
  const updated = all.map((c) => c.id === id ? { ...c, status: newStatus } : c)
  saveComplaints(updated)
  return updated
}
