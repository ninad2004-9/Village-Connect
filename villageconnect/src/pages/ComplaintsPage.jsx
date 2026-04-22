import { useState, useMemo } from 'react'
import { useAuth } from '../context/AuthContext'
import { getComplaints, addComplaint, CATEGORIES, STATUS } from '../data/complaints'
import StatusBadge from '../components/StatusBadge'
import PhotoUploader from '../components/PhotoUploader'
import PhotoGallery from '../components/PhotoGallery'

const categoryEmoji = {
  Health: '🏥', Education: '📚', Agriculture: '🌾',
  Infrastructure: '🛣️', 'Water Supply': '💧',
  Electricity: '⚡', Government: '🏛️', Other: '📋',
}

// ── Validation ────────────────────────────────────────────────────────────────
function validateComplaint({ title, body, category }) {
  const errors = {}
  if (!category) errors.category = 'Select a category.'
  if (!title.trim()) errors.title = 'Title is required.'
  else if (title.trim().length < 10) errors.title = 'At least 10 characters.'
  else if (title.trim().length > 120) errors.title = 'Max 120 characters.'
  if (!body.trim()) errors.body = 'Description is required.'
  else if (body.trim().length < 30) errors.body = 'At least 30 characters.'
  return errors
}

// ── Complaint Card ────────────────────────────────────────────────────────────
function ComplaintCard({ complaint }) {
  const [expanded, setExpanded] = useState(false)
  const date = new Date(complaint.createdAt).toLocaleDateString('en-IN', {
    day: '2-digit', month: 'short', year: 'numeric',
  })
  const hasPhotos = complaint.photos && complaint.photos.length > 0

  return (
    <div className="card overflow-hidden">
      <div className="p-5">
        {/* Category + Status */}
        <div className="flex items-start justify-between gap-3 mb-3">
          <div className="flex items-center gap-2">
            <span className="text-xl">{categoryEmoji[complaint.category] || '📋'}</span>
            <span className="badge bg-gray-100 text-gray-600 text-xs">{complaint.category}</span>
          </div>
          <StatusBadge status={complaint.status} />
        </div>

        {/* Title */}
        <h3 className="font-display font-semibold text-village-dark text-base mb-2 leading-snug">
          {complaint.title}
        </h3>

        {/* Body */}
        <p className={`text-sm text-gray-500 leading-relaxed mb-1 ${expanded ? '' : 'line-clamp-2'}`}>
          {complaint.body}
        </p>
        {complaint.body.length > 120 && (
          <button
            onClick={() => setExpanded(!expanded)}
            className="text-xs text-village-green font-medium hover:underline mb-2"
          >
            {expanded ? 'Show less' : 'Read more'}
          </button>
        )}

        {/* Photos */}
        {hasPhotos && <PhotoGallery photos={complaint.photos} />}

        {/* Footer */}
        <div className="flex items-center justify-between text-xs text-gray-400 border-t border-gray-50 pt-3 mt-3">
          <span className="flex items-center gap-1">
            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            {date}
          </span>
          <div className="flex items-center gap-3">
            {hasPhotos && (
              <span className="flex items-center gap-1">
                <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
                {complaint.photos.length}
              </span>
            )}
            <span className="flex items-center gap-1">❤️ {complaint.likes} supports</span>
          </div>
        </div>
      </div>
    </div>
  )
}

// ── File Complaint Form ───────────────────────────────────────────────────────
function FileComplaintForm({ onSubmit, village }) {
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState({ title: '', body: '', category: '' })
  const [photos, setPhotos] = useState([])
  const [errors, setErrors] = useState({})
  const [touched, setTouched] = useState({})
  const [submitting, setSubmitting] = useState(false)
  const [success, setSuccess] = useState(false)

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm((p) => ({ ...p, [name]: value }))
    if (touched[name]) {
      const e2 = validateComplaint({ ...form, [name]: value })
      setErrors((p) => ({ ...p, [name]: e2[name] }))
    }
  }

  const handleBlur = (e) => {
    const { name } = e.target
    setTouched((p) => ({ ...p, [name]: true }))
    const e2 = validateComplaint(form)
    setErrors((p) => ({ ...p, [name]: e2[name] }))
  }

  const handleClose = () => {
    setOpen(false)
    setForm({ title: '', body: '', category: '' })
    setPhotos([])
    setErrors({})
    setTouched({})
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setTouched({ title: true, body: true, category: true })
    const errs = validateComplaint(form)
    setErrors(errs)
    if (Object.keys(errs).length) return

    setSubmitting(true)
    await new Promise((r) => setTimeout(r, 700))
    onSubmit({ ...form, photos })
    setSubmitting(false)
    setSuccess(true)
    setTimeout(() => { setSuccess(false); handleClose() }, 2200)
  }

  if (!open) {
    return (
      <button onClick={() => setOpen(true)} className="btn-primary flex items-center gap-2 shrink-0">
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
        </svg>
        File a Complaint
      </button>
    )
  }

  return (
    <div className="card p-6 mb-8 border-l-4 border-l-village-green">
      <div className="flex items-center justify-between mb-5">
        <h3 className="font-display font-semibold text-lg text-village-dark">File a New Complaint</h3>
        <button onClick={handleClose} className="text-gray-400 hover:text-gray-600 text-xl leading-none">✕</button>
      </div>

      {success ? (
        <div className="text-center py-10">
          <div className="text-5xl mb-3">✅</div>
          <p className="font-semibold text-village-green text-lg">Complaint filed successfully!</p>
          <p className="text-sm text-gray-400 mt-1">
            {photos.length > 0 ? `${photos.length} photo${photos.length > 1 ? 's' : ''} attached. ` : ''}
            Our team will review and respond shortly.
          </p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          {/* Village tag */}
          <div className="flex items-center gap-2 text-sm text-gray-500 bg-gray-50 px-4 py-2.5 rounded-lg">
            <svg className="w-4 h-4 text-village-green" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
            </svg>
            Filing for: <strong className="text-village-dark">{village}</strong>
          </div>

          {/* Category */}
          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1.5">
              Category <span className="text-red-400">*</span>
            </label>
            <select name="category" value={form.category} onChange={handleChange} onBlur={handleBlur}
              className={`input-field ${errors.category && touched.category ? 'border-red-300' : ''}`}>
              <option value="">Select category...</option>
              {CATEGORIES.map((c) => <option key={c} value={c}>{categoryEmoji[c]} {c}</option>)}
            </select>
            {errors.category && touched.category && <p className="text-xs text-red-500 mt-1">{errors.category}</p>}
          </div>

          {/* Title */}
          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1.5">
              Title <span className="text-red-400">*</span>
            </label>
            <input type="text" name="title" placeholder="Brief summary of the issue..."
              value={form.title} onChange={handleChange} onBlur={handleBlur}
              className={`input-field ${errors.title && touched.title ? 'border-red-300' : ''}`} />
            {errors.title && touched.title
              ? <p className="text-xs text-red-500 mt-1">{errors.title}</p>
              : <p className="text-xs text-gray-400 mt-1">{form.title.length}/120</p>}
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1.5">
              Description <span className="text-red-400">*</span>
            </label>
            <textarea name="body" rows={4} placeholder="Describe the problem in detail..."
              value={form.body} onChange={handleChange} onBlur={handleBlur}
              className={`input-field resize-none ${errors.body && touched.body ? 'border-red-300' : ''}`} />
            <div className="flex justify-between mt-1">
              {errors.body && touched.body
                ? <p className="text-xs text-red-500">{errors.body}</p>
                : <p className="text-xs text-gray-400">Min. 30 characters</p>}
              <p className={`text-xs ${form.body.length > 900 ? 'text-amber-500' : 'text-gray-400'}`}>
                {form.body.length}/1000
              </p>
            </div>
          </div>

          {/* Photo uploader */}
          <PhotoUploader photos={photos} onChange={setPhotos} />

          {/* Actions */}
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={handleClose} className="btn-secondary flex-1">Cancel</button>
            <button type="submit" disabled={submitting}
              className="btn-primary flex-1 flex items-center justify-center gap-2 disabled:opacity-60">
              {submitting ? (
                <><span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />Submitting...</>
              ) : (
                <>
                  Submit
                  {photos.length > 0 && (
                    <span className="bg-white/20 text-xs px-1.5 py-0.5 rounded-full">
                      + {photos.length} photo{photos.length > 1 ? 's' : ''}
                    </span>
                  )}
                </>
              )}
            </button>
          </div>
        </form>
      )}
    </div>
  )
}

// ── Main Page ─────────────────────────────────────────────────────────────────
export default function ComplaintsPage() {
  const { user } = useAuth()
  const [complaints, setComplaints] = useState(() =>
    getComplaints().filter((c) => c.village === user.village)
  )
  const [statusFilter, setStatusFilter] = useState('All')

  const handleNew = (form) => {
    const newComplaint = {
      id: `c-${Date.now()}`,
      userId: user.id,
      userName: user.name,
      village: user.village,
      category: form.category,
      title: form.title,
      body: form.body,
      photos: form.photos || [],
      status: STATUS.PENDING,
      createdAt: new Date().toISOString(),
      likes: 0,
      avatar: user.avatar,
    }
    addComplaint(newComplaint)
    setComplaints((prev) => [newComplaint, ...prev])
  }

  const filtered = useMemo(() => {
    if (statusFilter === 'All') return complaints
    return complaints.filter((c) => c.status === statusFilter)
  }, [complaints, statusFilter])

  const counts = useMemo(() => ({
    total: complaints.length,
    pending: complaints.filter((c) => c.status === STATUS.PENDING).length,
    inProgress: complaints.filter((c) => c.status === STATUS.IN_PROGRESS).length,
    completed: complaints.filter((c) => c.status === STATUS.COMPLETED).length,
  }), [complaints])

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <span className="badge bg-village-green-pale text-village-green text-xs mb-2 inline-block">
            📍 {user.village}
          </span>
          <h1 className="font-display font-bold text-3xl text-village-dark">My Village Complaints</h1>
          <p className="text-gray-400 text-sm mt-1">Track and manage complaints filed for {user.village}</p>
        </div>
        <FileComplaintForm onSubmit={handleNew} village={user.village} />
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-8">
        {[
          { label: 'Total', value: counts.total, color: 'bg-gray-50 text-gray-700' },
          { label: 'Pending', value: counts.pending, color: 'bg-amber-50 text-amber-700' },
          { label: 'In Progress', value: counts.inProgress, color: 'bg-blue-50 text-blue-700' },
          { label: 'Completed', value: counts.completed, color: 'bg-green-50 text-green-700' },
        ].map((s) => (
          <div key={s.label} className={`rounded-2xl p-4 text-center ${s.color}`}>
            <div className="font-display font-bold text-2xl">{s.value}</div>
            <div className="text-xs mt-0.5 opacity-70">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Filter tabs */}
      <div className="flex gap-2 mb-6 flex-wrap">
        {['All', STATUS.PENDING, STATUS.IN_PROGRESS, STATUS.COMPLETED].map((s) => (
          <button key={s} onClick={() => setStatusFilter(s)}
            className={`px-4 py-1.5 rounded-full text-xs font-medium transition-colors ${
              statusFilter === s ? 'bg-village-green text-white' : 'bg-white border border-gray-200 text-gray-500 hover:border-village-green hover:text-village-green'
            }`}>
            {s}
          </button>
        ))}
      </div>

      {/* Complaints list */}
      {filtered.length === 0 ? (
        <div className="text-center py-20 text-gray-400">
          <div className="text-5xl mb-4">📭</div>
          <p className="font-medium text-gray-600">No complaints found</p>
          <p className="text-sm mt-1">
            {statusFilter === 'All' ? 'Your village has no complaints yet.' : `No ${statusFilter.toLowerCase()} complaints.`}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((c) => <ComplaintCard key={c.id} complaint={c} />)}
        </div>
      )}
    </div>
  )
}
