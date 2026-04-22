import { Link } from 'react-router-dom'

const categoryColors = {
  Health: 'bg-red-50 text-red-700',
  Education: 'bg-blue-50 text-blue-700',
  Agriculture: 'bg-green-50 text-green-700',
  Government: 'bg-purple-50 text-purple-700',
  Infrastructure: 'bg-amber-50 text-amber-700',
  Finance: 'bg-teal-50 text-teal-700',
}

const categoryIcons = {
  Health: '🏥',
  Education: '📚',
  Agriculture: '🌾',
  Government: '🏛️',
  Infrastructure: '🔧',
  Finance: '💳',
}

export default function ServiceCard({ service }) {
  const { id, title, category, description, location, contact } = service

  const colorClass = categoryColors[category] || 'bg-gray-50 text-gray-700'
  const icon = categoryIcons[category] || '📋'

  return (
    <div className="card group cursor-pointer">
      <div className="p-5">
        {/* Icon + Category badge */}
        <div className="flex items-start justify-between mb-3">
          <div className="w-11 h-11 rounded-xl bg-village-green-pale flex items-center justify-center text-2xl">
            {icon}
          </div>
          <span className={`badge ${colorClass}`}>{category}</span>
        </div>

        {/* Title */}
        <h3 className="font-display font-semibold text-village-dark text-lg mb-2 group-hover:text-village-green transition-colors">
          {title}
        </h3>

        {/* Description */}
        <p className="text-sm text-gray-500 leading-relaxed mb-4 line-clamp-2">
          {description}
        </p>

        {/* Location */}
        <div className="flex items-center gap-1.5 text-xs text-gray-400 mb-4">
          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
          {location}
        </div>

        {/* CTA */}
        <Link
          to={`/services/${id}`}
          className="inline-flex items-center gap-1 text-sm font-medium text-village-green hover:text-green-800 transition-colors"
        >
          View details
          <svg className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </Link>
      </div>
    </div>
  )
}
