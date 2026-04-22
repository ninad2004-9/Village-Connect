// ─────────────────────────────────────────────────────────────────────────────
// Mock user database — in a real app this would be your backend/auth service
// ─────────────────────────────────────────────────────────────────────────────

export const VILLAGES = [
  'Rampur', 'Sundarpur', 'Kothapalli', 'Malegaon',
  'Dhangaon', 'Kannauj', 'Jodhpur Rural', 'Nashik Rural',
]

export const MOCK_USERS = [
  {
    id: 'admin-1',
    name: 'Ravi Kumar (Admin)',
    email: 'admin@villageconnect.in',
    password: 'admin123',
    role: 'admin',
    village: null, // admins see all villages
    avatar: 'RK',
  },
  {
    id: 'user-1',
    name: 'Priya Sharma',
    email: 'priya@rampur.in',
    password: 'user123',
    role: 'user',
    village: 'Rampur',
    avatar: 'PS',
  },
  {
    id: 'user-2',
    name: 'Amit Patel',
    email: 'amit@sundarpur.in',
    password: 'user123',
    role: 'user',
    village: 'Sundarpur',
    avatar: 'AP',
  },
  {
    id: 'user-3',
    name: 'Meena Devi',
    email: 'meena@malegaon.in',
    password: 'user123',
    role: 'user',
    village: 'Malegaon',
    avatar: 'MD',
  },
  {
    id: 'user-4',
    name: 'Suresh Yadav',
    email: 'suresh@kannauj.in',
    password: 'user123',
    role: 'user',
    village: 'Kannauj',
    avatar: 'SY',
  },
]

// Demo credentials hint shown on login page
export const DEMO_CREDENTIALS = {
  admin: { email: 'admin@villageconnect.in', password: 'admin123' },
  user: { email: 'priya@rampur.in', password: 'user123' },
}
