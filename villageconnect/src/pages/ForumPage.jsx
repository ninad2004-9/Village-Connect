import { useState } from 'react'
import { usePosts } from '../hooks/usePosts'
import LoadingSpinner from '../components/LoadingSpinner'
import ErrorMessage from '../components/ErrorMessage'

// ── Form validation helper ────────────────────────────────────────────────────
function validateForm({ title, body, category }) {
  const errors = {}
  if (!title.trim()) {
    errors.title = 'Title is required.'
  } else if (title.trim().length < 10) {
    errors.title = 'Title must be at least 10 characters.'
  } else if (title.trim().length > 100) {
    errors.title = 'Title must be under 100 characters.'
  }

  if (!body.trim()) {
    errors.body = 'Post content is required.'
  } else if (body.trim().length < 20) {
    errors.body = 'Content must be at least 20 characters.'
  } else if (body.trim().length > 1000) {
    errors.body = 'Content must be under 1000 characters.'
  }

  if (!category) {
    errors.category = 'Please select a category.'
  }

  return errors
}

const FORUM_CATEGORIES = [
  'Health', 'Education', 'Agriculture', 'Government', 'Infrastructure', 'Finance', 'General',
]

const categoryEmoji = {
  Health: '🏥', Education: '📚', Agriculture: '🌾',
  Government: '🏛️', Infrastructure: '🔧', Finance: '💳', General: '💬',
}

const avatarColors = [
  'bg-village-green text-white',
  'bg-village-sky text-white',
  'bg-village-earth text-white',
  'bg-purple-500 text-white',
  'bg-pink-500 text-white',
]

// ── Post Card ─────────────────────────────────────────────────────────────────
function PostCard({ post, index }) {
  const [liked, setLiked] = useState(false)
  const [likeCount, setLikeCount] = useState(post.likes)
  const colorClass = avatarColors[index % avatarColors.length]

  return (
    <div className="card p-5 hover:shadow-md transition-shadow">
      {/* Author row */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-3">
          <div className={`w-9 h-9 rounded-full flex items-center justify-center font-semibold text-sm ${colorClass}`}>
            {post.avatar}
          </div>
          <div>
            <p className="text-sm font-medium text-gray-700">{post.author}</p>
            <p className="text-xs text-gray-400">{post.location} · {post.timeAgo}</p>
          </div>
        </div>
        {post.category && (
          <span className="badge bg-village-green-pale text-village-green text-xs">
            {categoryEmoji[post.category] || '💬'} {post.category}
          </span>
        )}
      </div>

      {/* Title */}
      <h3 className="font-display font-semibold text-base text-village-dark mb-2 leading-snug capitalize">
        {post.title}
      </h3>

      {/* Body */}
      <p className="text-sm text-gray-500 leading-relaxed mb-4 line-clamp-3">{post.body}</p>

      {/* Actions */}
      <div className="flex items-center gap-4 pt-3 border-t border-gray-50">
        <button
          onClick={() => {
            setLiked(!liked)
            setLikeCount((c) => liked ? c - 1 : c + 1)
          }}
          className={`flex items-center gap-1.5 text-xs font-medium transition-colors ${
            liked ? 'text-red-500' : 'text-gray-400 hover:text-red-400'
          }`}
        >
          {liked ? '❤️' : '🤍'} {likeCount}
        </button>
        <span className="flex items-center gap-1.5 text-xs text-gray-400">
          💬 {post.replies} replies
        </span>
        <button className="ml-auto text-xs text-village-green hover:underline font-medium">
          Reply
        </button>
      </div>
    </div>
  )
}

// ── Post Form ─────────────────────────────────────────────────────────────────
function PostForm({ onSubmit, submitting }) {
  const [form, setForm] = useState({ title: '', body: '', category: '' })
  const [errors, setErrors] = useState({})
  const [touched, setTouched] = useState({})

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
    // Live re-validate touched fields
    if (touched[name]) {
      const newErrors = validateForm({ ...form, [name]: value })
      setErrors((prev) => ({ ...prev, [name]: newErrors[name] }))
    }
  }

  const handleBlur = (e) => {
    const { name } = e.target
    setTouched((prev) => ({ ...prev, [name]: true }))
    const newErrors = validateForm(form)
    setErrors((prev) => ({ ...prev, [name]: newErrors[name] }))
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    // Mark all touched
    setTouched({ title: true, body: true, category: true })
    const newErrors = validateForm(form)
    setErrors(newErrors)
    if (Object.keys(newErrors).length > 0) return
    onSubmit(form)
    setForm({ title: '', body: '', category: '' })
    setTouched({})
    setErrors({})
  }

  const bodyCharCount = form.body.length

  return (
    <div className="card p-6 mb-8">
      <h2 className="font-display font-semibold text-xl text-village-dark mb-5">
        Start a Discussion
      </h2>
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        {/* Category */}
        <div>
          <label className="block text-sm font-medium text-gray-600 mb-1.5">
            Category <span className="text-red-400">*</span>
          </label>
          <select
            name="category"
            value={form.category}
            onChange={handleChange}
            onBlur={handleBlur}
            className={`input-field ${errors.category && touched.category ? 'border-red-300 focus:ring-red-200' : ''}`}
          >
            <option value="">Select a category...</option>
            {FORUM_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>{categoryEmoji[cat]} {cat}</option>
            ))}
          </select>
          {errors.category && touched.category && (
            <p className="text-xs text-red-500 mt-1">{errors.category}</p>
          )}
        </div>

        {/* Title */}
        <div>
          <label className="block text-sm font-medium text-gray-600 mb-1.5">
            Title <span className="text-red-400">*</span>
          </label>
          <input
            type="text"
            name="title"
            placeholder="What would you like to discuss?"
            value={form.title}
            onChange={handleChange}
            onBlur={handleBlur}
            className={`input-field ${errors.title && touched.title ? 'border-red-300 focus:ring-red-200' : ''}`}
          />
          {errors.title && touched.title ? (
            <p className="text-xs text-red-500 mt-1">{errors.title}</p>
          ) : (
            <p className="text-xs text-gray-400 mt-1">{form.title.length}/100 characters</p>
          )}
        </div>

        {/* Body */}
        <div>
          <label className="block text-sm font-medium text-gray-600 mb-1.5">
            Your Post <span className="text-red-400">*</span>
          </label>
          <textarea
            name="body"
            rows={5}
            placeholder="Share your question, experience, or insight with the community..."
            value={form.body}
            onChange={handleChange}
            onBlur={handleBlur}
            className={`input-field resize-none ${errors.body && touched.body ? 'border-red-300 focus:ring-red-200' : ''}`}
          />
          <div className="flex justify-between items-center mt-1">
            {errors.body && touched.body ? (
              <p className="text-xs text-red-500">{errors.body}</p>
            ) : (
              <p className="text-xs text-gray-400">Minimum 20 characters</p>
            )}
            <p className={`text-xs ${bodyCharCount > 900 ? 'text-amber-500' : 'text-gray-400'}`}>
              {bodyCharCount}/1000
            </p>
          </div>
        </div>

        {/* Submit */}
        <div className="flex items-center justify-between pt-2">
          <p className="text-xs text-gray-400">
            <span className="text-red-400">*</span> Required fields
          </p>
          <button
            type="submit"
            disabled={submitting}
            className="btn-primary disabled:opacity-60 disabled:cursor-not-allowed flex items-center gap-2"
          >
            {submitting ? (
              <>
                <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                Posting...
              </>
            ) : (
              'Post to Forum'
            )}
          </button>
        </div>
      </form>
    </div>
  )
}

// ── Forum Page ────────────────────────────────────────────────────────────────
export default function ForumPage() {
  const { posts, loading, error, refetch, addPost } = usePosts()
  const [submitting, setSubmitting] = useState(false)
  const [successMsg, setSuccessMsg] = useState('')
  const [activeFilter, setActiveFilter] = useState('All')

  const filteredPosts = activeFilter === 'All'
    ? posts
    : posts.filter((p) => p.category === activeFilter)

  const handleSubmit = async (formData) => {
    setSubmitting(true)
    setSuccessMsg('')
    const result = await addPost(formData)
    setSubmitting(false)
    if (result.success) {
      setSuccessMsg('Your post has been shared with the community!')
      setTimeout(() => setSuccessMsg(''), 4000)
    }
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Header */}
      <div className="mb-8">
        <span className="badge bg-village-green-pale text-village-green mb-3">Community Forum</span>
        <h1 className="font-display font-bold text-3xl text-village-dark mb-2">
          Village Discussions
        </h1>
        <p className="text-gray-500 text-sm leading-relaxed max-w-xl">
          Ask questions, share experiences, and connect with fellow community members across rural India.
        </p>
      </div>

      {/* Success toast */}
      {successMsg && (
        <div className="mb-6 bg-green-50 border border-green-200 text-green-700 text-sm px-4 py-3 rounded-xl flex items-center gap-2">
          ✅ {successMsg}
        </div>
      )}

      {/* Post Form */}
      <PostForm onSubmit={handleSubmit} submitting={submitting} />

      {/* Filter tabs */}
      <div className="flex gap-2 flex-wrap mb-6">
        {['All', ...FORUM_CATEGORIES].map((cat) => (
          <button
            key={cat}
            onClick={() => setActiveFilter(cat)}
            className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
              activeFilter === cat
                ? 'bg-village-green text-white'
                : 'bg-white border border-gray-200 text-gray-500 hover:border-village-green hover:text-village-green'
            }`}
          >
            {categoryEmoji[cat] || '📋'} {cat}
          </button>
        ))}
      </div>

      {/* Posts */}
      {loading && <LoadingSpinner message="Loading community posts..." />}
      {error && <ErrorMessage message={error} onRetry={refetch} />}

      {!loading && !error && (
        <div className="space-y-4">
          <p className="text-xs text-gray-400 mb-2">{filteredPosts.length} discussions</p>
          {filteredPosts.length === 0 ? (
            <div className="text-center py-16 text-gray-400">
              <div className="text-4xl mb-3">💬</div>
              <p className="font-medium text-gray-600">No posts in this category yet</p>
              <p className="text-sm mt-1">Be the first to start a discussion!</p>
            </div>
          ) : (
            filteredPosts.map((post, index) => (
              <PostCard key={post.id} post={post} index={index} />
            ))
          )}
        </div>
      )}
    </div>
  )
}
