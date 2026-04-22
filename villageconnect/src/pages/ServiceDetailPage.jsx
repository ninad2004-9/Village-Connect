import { useParams, Link } from 'react-router-dom'
import { useServiceById } from '../hooks/useServices'
import LoadingSpinner from '../components/LoadingSpinner'
import ErrorMessage from '../components/ErrorMessage'

const categoryColors = {
  Health: 'bg-red-50 text-red-700 border-red-100',
  Education: 'bg-blue-50 text-blue-700 border-blue-100',
  Agriculture: 'bg-green-50 text-green-700 border-green-100',
  Government: 'bg-purple-50 text-purple-700 border-purple-100',
  Infrastructure: 'bg-amber-50 text-amber-700 border-amber-100',
  Finance: 'bg-teal-50 text-teal-700 border-teal-100',
}

const categoryIcons = {
  Health: '🏥',
  Education: '📚',
  Agriculture: '🌾',
  Government: '🏛️',
  Infrastructure: '🔧',
  Finance: '💳',
}

export default function ServiceDetailPage() {
  const { id } = useParams()
  const { service, loading, error } = useServiceById(id)

  if (loading) return <LoadingSpinner message="Loading service details..." />
  if (error) return (
    <div className="max-w-3xl mx-auto px-4 py-12">
      <ErrorMessage message={error} />
      <div className="text-center mt-4">
        <Link to="/" className="btn-secondary">← Back to Services</Link>
      </div>
    </div>
  )
  if (!service) return null

  const colorClass = categoryColors[service.category] || 'bg-gray-50 text-gray-700 border-gray-100'
  const icon = categoryIcons[service.category] || '📋'

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-sm text-gray-400 mb-8">
        <Link to="/" className="hover:text-village-green transition-colors">Services</Link>
        <span>/</span>
        <span className="text-gray-600">{service.title}</span>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Header card */}
          <div className="card p-6">
            <div className="flex items-start gap-4 mb-5">
              <div className="w-16 h-16 rounded-2xl bg-village-green-pale flex items-center justify-center text-3xl shrink-0">
                {icon}
              </div>
              <div className="flex-1">
                <span className={`badge border ${colorClass} mb-2`}>{service.category}</span>
                <h1 className="font-display font-bold text-2xl text-village-dark leading-tight">
                  {service.title}
                </h1>
                <div className="flex items-center gap-1.5 text-sm text-gray-400 mt-1.5">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                  {service.location}
                </div>
              </div>
            </div>

            <div className="border-t border-gray-100 pt-5">
              <h2 className="font-semibold text-gray-700 mb-2 text-sm uppercase tracking-wide">About this Service</h2>
              <p className="text-gray-600 leading-relaxed">{service.description}</p>
            </div>
          </div>

          {/* What We Offer */}
          <div className="card p-6">
            <h2 className="font-display font-semibold text-lg text-village-dark mb-4">What We Offer</h2>
            <ul className="space-y-3">
              {[
                'Free consultation and advisory sessions',
                'Government scheme enrollment assistance',
                'Digital services and document processing',
                'Community outreach and awareness programs',
                'Direct beneficiary transfer (DBT) support',
              ].map((item, i) => (
                <li key={i} className="flex items-start gap-3 text-sm text-gray-600">
                  <span className="mt-0.5 w-5 h-5 rounded-full bg-village-green-pale text-village-green flex items-center justify-center text-xs font-bold shrink-0">✓</span>
                  {item}
                </li>
              ))}
            </ul>
          </div>

          {/* Operating Hours */}
          <div className="card p-6">
            <h2 className="font-display font-semibold text-lg text-village-dark mb-4">Operating Hours</h2>
            <div className="space-y-2 text-sm">
              {[
                { day: 'Monday – Friday', time: '9:00 AM – 5:00 PM' },
                { day: 'Saturday', time: '9:00 AM – 1:00 PM' },
                { day: 'Sunday', time: 'Closed' },
              ].map((row) => (
                <div key={row.day} className="flex justify-between py-2 border-b border-gray-50 last:border-0">
                  <span className="text-gray-500">{row.day}</span>
                  <span className={`font-medium ${row.time === 'Closed' ? 'text-red-500' : 'text-village-green'}`}>
                    {row.time}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-5">
          {/* Contact Card */}
          <div className="card p-5">
            <h3 className="font-semibold text-gray-700 mb-4 text-sm uppercase tracking-wide">Contact Information</h3>
            <div className="space-y-3">
              <a href={`tel:${service.contact}`} className="flex items-center gap-3 text-sm group">
                <div className="w-9 h-9 rounded-lg bg-green-50 flex items-center justify-center text-village-green group-hover:bg-village-green group-hover:text-white transition-colors">
                  📞
                </div>
                <div>
                  <div className="text-xs text-gray-400">Phone</div>
                  <div className="font-medium text-gray-700">{service.contact}</div>
                </div>
              </a>
              <a href={`mailto:${service.email}`} className="flex items-center gap-3 text-sm group">
                <div className="w-9 h-9 rounded-lg bg-blue-50 flex items-center justify-center group-hover:bg-village-sky group-hover:text-white transition-colors">
                  ✉️
                </div>
                <div>
                  <div className="text-xs text-gray-400">Email</div>
                  <div className="font-medium text-gray-700 truncate max-w-[160px]">{service.email}</div>
                </div>
              </a>
              <div className="flex items-center gap-3 text-sm">
                <div className="w-9 h-9 rounded-lg bg-amber-50 flex items-center justify-center">
                  🌐
                </div>
                <div>
                  <div className="text-xs text-gray-400">Website</div>
                  <div className="font-medium text-gray-700">{service.website}</div>
                </div>
              </div>
            </div>

            <button className="btn-primary w-full mt-5">
              Request This Service
            </button>
          </div>

          {/* Address Card */}
          <div className="card p-5">
            <h3 className="font-semibold text-gray-700 mb-3 text-sm uppercase tracking-wide">Address</h3>
            <p className="text-sm text-gray-600 leading-relaxed">{service.address}</p>
            <div className="mt-3 h-28 bg-village-green-pale rounded-xl flex items-center justify-center text-4xl">
              🗺️
            </div>
          </div>

          {/* Back link */}
          <Link to="/" className="btn-secondary w-full text-center block">
            ← Back to All Services
          </Link>
        </div>
      </div>
    </div>
  )
}
