import { useState, useMemo, useEffect } from 'react'
import { getComplaints, updateComplaintStatus, STATUS, CATEGORIES } from '../data/complaints'
import { getVillages } from '../api/mockStore'
import StatusBadge from '../components/StatusBadge'
import PhotoGallery from '../components/PhotoGallery'

const categoryEmoji = {
  Health: '🏥', Education: '📚', Agriculture: '🌾',
  Infrastructure: '🛣️', 'Water Supply': '💧',
  Electricity: '⚡', Government: '🏛️', Other: '📋',
}

const STATUS_OPTIONS = [STATUS.PENDING, STATUS.IN_PROGRESS, STATUS.COMPLETED]

const avatarColors = [
  'bg-village-green', 'bg-village-sky', 'bg-village-earth',
  'bg-purple-500', 'bg-pink-500', 'bg-teal-600',
]

// ── Status Dropdown ───────────────────────────────────────────────────────────
function StatusDropdown({ complaintId, currentStatus, onUpdate }) {
  const [open, setOpen] = useState(false)
  const [updating, setUpdating] = useState(false)

  const handleSelect = async (newStatus) => {
    if (newStatus === currentStatus) { setOpen(false); return }
    setUpdating(true)
    await new Promise((r) => setTimeout(r, 400))
    onUpdate(complaintId, newStatus)
    setUpdating(false)
    setOpen(false)
  }

  const cfg = {
    [STATUS.PENDING]: { bg: 'bg-amber-50 border-amber-200', icon: '⏳' },
    [STATUS.IN_PROGRESS]: { bg: 'bg-blue-50 border-blue-200', icon: '🔄' },
    [STATUS.COMPLETED]: { bg: 'bg-green-50 border-green-200', icon: '✅' },
  }

  return (
    <div className="relative">
      <button
        onClick={() => setOpen(!open)}
        disabled={updating}
        className="flex items-center gap-1.5 text-xs font-medium border rounded-lg px-3 py-1.5 hover:shadow-sm transition-all bg-white text-gray-600 border-gray-200 hover:border-village-green disabled:opacity-60"
      >
        {updating
          ? <span className="w-3 h-3 border-2 border-village-green border-t-transparent rounded-full animate-spin" />
          : <span>⚙️</span>}
        Update Status
        <svg className={`w-3 h-3 transition-transform ${open ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
          <div className="absolute right-0 mt-1.5 w-44 bg-white rounded-xl shadow-lg border border-gray-100 z-20 overflow-hidden">
            {STATUS_OPTIONS.map((s) => (
              <button
                key={s}
                onClick={() => handleSelect(s)}
                className={`w-full text-left px-3 py-2.5 text-xs flex items-center gap-2 hover:bg-gray-50 transition-colors ${
                  s === currentStatus ? 'font-semibold text-village-green bg-village-green-pale' : 'text-gray-600'
                }`}
              >
                <span>{cfg[s]?.icon}</span>
                {s}
                {s === currentStatus && <span className="ml-auto text-village-green">✓</span>}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  )
}

// ── Complaint Row ─────────────────────────────────────────────────────────────
function ComplaintRow({ complaint, index, onStatusUpdate }) {
  const [expanded, setExpanded] = useState(false)
  const color = avatarColors[index % avatarColors.length]
  const date = new Date(complaint.createdAt).toLocaleDateString('en-IN', {
    day: '2-digit', month: 'short', year: 'numeric',
  })

  return (
    <div className={`card overflow-visible transition-all ${expanded ? 'ring-1 ring-village-green/20' : ''}`}>
      <div className="p-4">
        {/* Top row */}
        <div className="flex items-start gap-3">
          {/* Avatar */}
          <div className={`w-9 h-9 rounded-full flex items-center justify-center text-white text-xs font-bold shrink-0 ${color}`}>
            {complaint.avatar}
          </div>

          {/* Content */}
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2 flex-wrap">
              <div>
                <div className="flex items-center gap-2 flex-wrap mb-1">
                  <span className="font-medium text-gray-700 text-sm">{complaint.userName}</span>
                  <span className="badge bg-village-green-pale text-village-green text-xs">📍 {complaint.village}</span>
                  <span className="badge bg-gray-100 text-gray-500 text-xs">{categoryEmoji[complaint.category]} {complaint.category}</span>
                </div>
                <h3 className="font-display font-semibold text-village-dark text-sm leading-snug">
                  {complaint.title}
                </h3>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <StatusBadge status={complaint.status} />
              </div>
            </div>

            {/* Expanded body + photos */}
            {expanded && (
              <div className="mt-2 mb-1">
                <p className="text-sm text-gray-500 leading-relaxed p-3 bg-gray-50 rounded-lg mb-2">
                  {complaint.body}
                </p>
                {complaint.photos && complaint.photos.length > 0 && (
                  <PhotoGallery photos={complaint.photos} />
                )}
              </div>
            )}

            {/* Bottom row */}
            <div className="flex items-center justify-between mt-2 flex-wrap gap-2">
              <div className="flex items-center gap-3 text-xs text-gray-400">
                <span>{date}</span>
                <span>❤️ {complaint.likes}</span>
                {complaint.photos && complaint.photos.length > 0 && !expanded && (
                  <span className="flex items-center gap-1 text-village-green font-medium">
                    <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                    {complaint.photos.length} photo{complaint.photos.length > 1 ? 's' : ''}
                  </span>
                )}
                <button
                  onClick={() => setExpanded(!expanded)}
                  className="text-village-green hover:underline font-medium"
                >
                  {expanded ? 'Show less' : 'Read more'}
                </button>
              </div>
              <StatusDropdown
                complaintId={complaint.id}
                currentStatus={complaint.status}
                onUpdate={onStatusUpdate}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

// ── Admin Dashboard ───────────────────────────────────────────────────────────
export default function AdminDashboard() {
  const [complaints, setComplaints] = useState(getComplaints)
  const [villages, setVillages]     = useState([])
  const [villageFilter, setVillageFilter] = useState('All')
  const [statusFilter, setStatusFilter] = useState('All')
  const [categoryFilter, setCategoryFilter] = useState('All')
  const [search, setSearch] = useState('')
  const [updatedId, setUpdatedId] = useState(null)

  // Load villages dynamically — picks up any newly registered villages
  useEffect(() => {
    const loadVillages = () => {
      const all = getVillages()
      setVillages(all.map((v) => v.name))
    }
    loadVillages()
    // Re-sync when tab regains focus (user may have registered a village in another tab)
    window.addEventListener('focus', loadVillages)
    return () => window.removeEventListener('focus', loadVillages)
  }, [])

  const handleStatusUpdate = (id, newStatus) => {
    const updated = updateComplaintStatus(id, newStatus)
    setComplaints(updated)
    setUpdatedId(id)
    setTimeout(() => setUpdatedId(null), 2000)
  }

  const filtered = useMemo(() => {
    return complaints.filter((c) => {
      if (villageFilter !== 'All' && c.village !== villageFilter) return false
      if (statusFilter !== 'All' && c.status !== statusFilter) return false
      if (categoryFilter !== 'All' && c.category !== categoryFilter) return false
      if (search && !c.title.toLowerCase().includes(search.toLowerCase()) &&
          !c.body.toLowerCase().includes(search.toLowerCase()) &&
          !c.userName.toLowerCase().includes(search.toLowerCase())) return false
      return true
    })
  }, [complaints, villageFilter, statusFilter, categoryFilter, search])

  const counts = useMemo(() => ({
    total: complaints.length,
    pending: complaints.filter((c) => c.status === STATUS.PENDING).length,
    inProgress: complaints.filter((c) => c.status === STATUS.IN_PROGRESS).length,
    completed: complaints.filter((c) => c.status === STATUS.COMPLETED).length,
    villages: [...new Set(complaints.map((c) => c.village))].length,
  }), [complaints])

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Header */}
      <div className="mb-8">
        <span className="badge bg-red-50 text-red-600 border border-red-100 text-xs mb-3">🔐 Admin Panel</span>
        <h1 className="font-display font-bold text-3xl text-village-dark">All Complaints</h1>
        <p className="text-gray-400 text-sm mt-1">Review and update the status of complaints across all villages</p>
      </div>

      {/* Updated toast */}
      {updatedId && (
        <div className="fixed bottom-6 right-6 bg-village-green text-white text-sm px-5 py-3 rounded-2xl shadow-lg z-50 flex items-center gap-2 animate-bounce">
          ✅ Status updated successfully
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 mb-8">
        {[
          { label: 'Total', value: counts.total, bg: 'bg-gray-50', text: 'text-gray-700' },
          { label: 'Villages', value: counts.villages, bg: 'bg-village-green-pale', text: 'text-village-green' },
          { label: 'Pending', value: counts.pending, bg: 'bg-amber-50', text: 'text-amber-700' },
          { label: 'In Progress', value: counts.inProgress, bg: 'bg-blue-50', text: 'text-blue-700' },
          { label: 'Completed', value: counts.completed, bg: 'bg-green-50', text: 'text-green-700' },
        ].map((s) => (
          <div key={s.label} className={`rounded-2xl p-4 text-center ${s.bg}`}>
            <div className={`font-display font-bold text-2xl ${s.text}`}>{s.value}</div>
            <div className={`text-xs mt-0.5 ${s.text} opacity-70`}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="card p-4 mb-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {/* Search */}
          <div className="relative lg:col-span-1">
            <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input type="text" placeholder="Search complaints..."
              value={search} onChange={(e) => setSearch(e.target.value)}
              className="input-field pl-9 text-sm" />
          </div>

          {/* Village filter */}
          <select value={villageFilter} onChange={(e) => setVillageFilter(e.target.value)} className="input-field text-sm">
            <option value="All">All Villages</option>
            {villages.map((v) => <option key={v} value={v}>{v}</option>)}
          </select>

          {/* Status filter */}
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="input-field text-sm">
            <option value="All">All Statuses</option>
            {STATUS_OPTIONS.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>

          {/* Category filter */}
          <select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)} className="input-field text-sm">
            <option value="All">All Categories</option>
            {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>

        {(villageFilter !== 'All' || statusFilter !== 'All' || categoryFilter !== 'All' || search) && (
          <button
            onClick={() => { setVillageFilter('All'); setStatusFilter('All'); setCategoryFilter('All'); setSearch('') }}
            className="mt-3 text-xs text-village-green hover:underline font-medium"
          >
            ✕ Clear all filters
          </button>
        )}
      </div>

      {/* Results count */}
      <p className="text-xs text-gray-400 mb-4">
        Showing <strong className="text-gray-600">{filtered.length}</strong> of {complaints.length} complaints
      </p>

      {/* Complaints list */}
      {filtered.length === 0 ? (
        <div className="text-center py-20 text-gray-400">
          <div className="text-5xl mb-4">🔍</div>
          <p className="font-medium text-gray-600">No complaints match your filters</p>
          <button
            onClick={() => { setVillageFilter('All'); setStatusFilter('All'); setCategoryFilter('All'); setSearch('') }}
            className="btn-secondary mt-4"
          >
            Clear filters
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((c, i) => (
            <ComplaintRow
              key={c.id}
              complaint={c}
              index={i}
              onStatusUpdate={handleStatusUpdate}
            />
          ))}
        </div>
      )}
    </div>
  )
}
