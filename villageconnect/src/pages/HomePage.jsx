import { useState, useMemo } from 'react'
import { useServices } from '../hooks/useServices'
import { SERVICE_CATEGORIES } from '../utils/serviceData'
import ServiceCard from '../components/ServiceCard'
import LoadingSpinner from '../components/LoadingSpinner'
import ErrorMessage from '../components/ErrorMessage'

export default function HomePage() {
  const { services, loading, error, refetch } = useServices()
  const [search, setSearch] = useState('')
  const [activeCategory, setActiveCategory] = useState('All')

  const filtered = useMemo(() => {
    return services.filter((s) => {
      const matchSearch =
        search === '' ||
        s.title.toLowerCase().includes(search.toLowerCase()) ||
        s.description.toLowerCase().includes(search.toLowerCase()) ||
        s.location.toLowerCase().includes(search.toLowerCase())
      const matchCategory =
        activeCategory === 'All' || s.category === activeCategory
      return matchSearch && matchCategory
    })
  }, [services, search, activeCategory])

  return (
    <>
      {/* Hero */}
      <section className="bg-village-green text-white py-16 px-4">
        <div className="max-w-3xl mx-auto text-center">
          <span className="inline-block bg-village-green-light/20 text-village-green-light text-xs font-medium px-3 py-1 rounded-full mb-4 tracking-wide uppercase">
            Rural India's Service Hub
          </span>
          <h1 className="font-display font-bold text-4xl sm:text-5xl mb-4 leading-tight">
            Find Services <br />
            <span className="text-village-green-light">Near Your Village</span>
          </h1>
          <p className="text-green-100 text-lg mb-10 leading-relaxed max-w-xl mx-auto">
            Connecting rural communities with healthcare, education, agriculture
            support, and government services across India.
          </p>

          {/* Search bar */}
          <div className="relative max-w-lg mx-auto">
            <svg
              className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
              />
            </svg>
            <input
              type="text"
              placeholder="Search services, location, or keyword..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-11 pr-4 py-3.5 rounded-xl text-gray-800 text-sm font-body focus:outline-none focus:ring-2 focus:ring-village-green-light shadow-lg"
            />
            {search && (
              <button
                onClick={() => setSearch('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                ✕
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Stats bar */}
      <div className="bg-white border-b border-gray-100">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-wrap gap-6 text-sm text-gray-500">
          <span>
            <strong className="text-village-dark">{services.length}</strong> services listed
          </span>
          <span>
            <strong className="text-village-dark">6</strong> categories
          </span>
          <span>
            <strong className="text-village-dark">10+</strong> states covered
          </span>
        </div>
      </div>

      {/* Category filter */}
      <div className="bg-white sticky top-16 z-30 border-b border-gray-100 shadow-sm">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
          <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
            {SERVICE_CATEGORIES.map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`shrink-0 px-4 py-1.5 rounded-full text-sm font-medium transition-colors duration-150 ${
                  activeCategory === cat
                    ? 'bg-village-green text-white'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Services Grid */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {loading && <LoadingSpinner message="Fetching community services..." />}

        {error && <ErrorMessage message={error} onRetry={refetch} />}

        {!loading && !error && (
          <>
            <div className="flex items-center justify-between mb-6">
              <h2 className="font-display font-semibold text-xl text-village-dark">
                {activeCategory === 'All' ? 'All Services' : activeCategory}
                <span className="ml-2 text-sm font-body font-normal text-gray-400">
                  ({filtered.length} found)
                </span>
              </h2>
            </div>

            {filtered.length === 0 ? (
              <div className="text-center py-20 text-gray-400">
                <div className="text-4xl mb-4">🔍</div>
                <p className="font-medium text-gray-600">No services found</p>
                <p className="text-sm mt-1">Try a different search or category</p>
                <button
                  className="btn-secondary mt-4"
                  onClick={() => { setSearch(''); setActiveCategory('All') }}
                >
                  Clear filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {filtered.map((service) => (
                  <ServiceCard key={service.id} service={service} />
                ))}
              </div>
            )}
          </>
        )}
      </section>
    </>
  )
}
