// Mock service data enriching JSONPlaceholder users
// Each "user" from the API becomes a community service

export const SERVICE_CATEGORIES = ['All', 'Health', 'Education', 'Agriculture', 'Government', 'Infrastructure', 'Finance']

const categoryMap = [
  'Health', 'Education', 'Agriculture', 'Government',
  'Infrastructure', 'Finance', 'Health', 'Education',
  'Agriculture', 'Government'
]

const descriptionMap = [
  'Primary healthcare centre providing free consultations, vaccinations, and maternal health services for villagers.',
  'Government-aided primary school offering classes 1–8 with mid-day meal programme and digital learning tools.',
  'Crop advisory and soil testing centre helping farmers improve yield with modern agri-science techniques.',
  'Panchayat office for ration cards, land records, caste certificates, and government scheme enrollments.',
  'Road repair and water pipeline maintenance unit ensuring connectivity and safe drinking water supply.',
  'Kisan credit card, PM-KISAN disbursements, and micro-loan assistance for self-help groups.',
  'Mobile health camp visiting remote hamlets with eye-check, dental, and general OPD services fortnightly.',
  'Skill development centre for youth offering stitching, computer basics, and spoken English courses.',
  'Cold storage and mandi link enabling fair price realisation for perishable produce.',
  'Gram Rozgar Sevak helping MGNREGS workers register, track attendance, and receive wages digitally.',
]

const locationMap = [
  'Rampur Village, UP', 'Sundarpur, Bihar', 'Kothapalli, AP',
  'Malegaon, MH', 'Dhangaon, MP', 'Kannauj, UP',
  'Jodhpur Rural, RJ', 'Nashik Rural, MH', 'Nadia, WB', 'Betul, MP'
]

const contactMap = [
  '+91 94500 12345', '+91 98301 56789', '+91 80001 22334',
  '+91 70001 88776', '+91 82200 44321', '+91 91001 33445',
  '+91 76543 21987', '+91 99001 77654', '+91 85432 10987', '+91 78900 65432'
]

/**
 * Merges JSONPlaceholder user data with our mock service data.
 * @param {Array} apiUsers - Array of user objects from JSONPlaceholder
 * @returns {Array} Enriched service objects
 */
export function enrichServicesFromAPI(apiUsers) {
  return apiUsers.map((user, index) => ({
    id: user.id,
    title: user.name,         // user's name becomes service name
    category: categoryMap[index % categoryMap.length],
    description: descriptionMap[index % descriptionMap.length],
    location: locationMap[index % locationMap.length],
    contact: contactMap[index % contactMap.length],
    email: user.email,
    website: user.website,
    address: `${user.address.street}, ${user.address.city}`,
    apiUser: user,            // keep raw for detail page
  }))
}
