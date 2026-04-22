import { useState, useEffect, useCallback } from 'react'

function Lightbox({ photos, startIndex, onClose }) {
  const [current, setCurrent] = useState(startIndex)

  const prev = useCallback(() => setCurrent((i) => (i - 1 + photos.length) % photos.length), [photos.length])
  const next = useCallback(() => setCurrent((i) => (i + 1) % photos.length), [photos.length])

  useEffect(() => {
    const handler = (e) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowLeft') prev()
      if (e.key === 'ArrowRight') next()
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [onClose, prev, next])

  // Prevent body scroll while lightbox is open
  useEffect(() => {
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = '' }
  }, [])

  return (
    <div
      className="fixed inset-0 z-[100] bg-black/90 flex items-center justify-center p-4"
      onClick={onClose}
    >
      {/* Main image */}
      <div className="relative max-w-4xl max-h-full w-full flex items-center justify-center" onClick={(e) => e.stopPropagation()}>
        <img
          src={photos[current].base64}
          alt={photos[current].name || `Photo ${current + 1}`}
          className="max-h-[80vh] max-w-full object-contain rounded-xl shadow-2xl"
        />

        {/* Counter */}
        <div className="absolute top-3 left-1/2 -translate-x-1/2 bg-black/60 text-white text-xs px-3 py-1.5 rounded-full font-medium backdrop-blur-sm">
          {current + 1} / {photos.length}
        </div>

        {/* Close */}
        <button
          onClick={onClose}
          className="absolute -top-3 -right-3 w-9 h-9 bg-white rounded-full flex items-center justify-center text-gray-700 hover:text-red-500 shadow-lg transition-colors text-lg font-bold"
        >
          ✕
        </button>

        {/* Prev / Next */}
        {photos.length > 1 && (
          <>
            <button
              onClick={prev}
              className="absolute left-3 w-10 h-10 bg-white/90 rounded-full flex items-center justify-center text-gray-700 hover:bg-white shadow-lg transition-colors"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </button>
            <button
              onClick={next}
              className="absolute right-3 w-10 h-10 bg-white/90 rounded-full flex items-center justify-center text-gray-700 hover:bg-white shadow-lg transition-colors"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </button>
          </>
        )}
      </div>

      {/* Thumbnails strip */}
      {photos.length > 1 && (
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-2" onClick={(e) => e.stopPropagation()}>
          {photos.map((p, i) => (
            <button
              key={p.id}
              onClick={() => setCurrent(i)}
              className={`w-12 h-12 rounded-lg overflow-hidden border-2 transition-all ${
                i === current ? 'border-white scale-110' : 'border-white/30 opacity-60 hover:opacity-100'
              }`}
            >
              <img src={p.base64} alt="" className="w-full h-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

export default function PhotoGallery({ photos }) {
  const [lightboxIndex, setLightboxIndex] = useState(null)

  if (!photos || photos.length === 0) return null

  const [first, ...rest] = photos

  return (
    <>
      <div className="mt-3 mb-1">
        {photos.length === 1 ? (
          // Single photo — full width
          <button
            onClick={() => setLightboxIndex(0)}
            className="w-full rounded-xl overflow-hidden block group relative"
          >
            <img
              src={first.base64}
              alt="Complaint photo"
              className="w-full max-h-56 object-cover group-hover:brightness-95 transition-all"
            />
            <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-all rounded-xl flex items-center justify-center">
              <span className="opacity-0 group-hover:opacity-100 transition-opacity bg-black/60 text-white text-xs px-3 py-1.5 rounded-full backdrop-blur-sm">
                View photo
              </span>
            </div>
          </button>
        ) : photos.length === 2 ? (
          // Two photos side by side
          <div className="grid grid-cols-2 gap-1.5 rounded-xl overflow-hidden">
            {photos.map((p, i) => (
              <button key={p.id} onClick={() => setLightboxIndex(i)} className="group relative aspect-video">
                <img src={p.base64} alt="" className="w-full h-full object-cover group-hover:brightness-90 transition-all" />
              </button>
            ))}
          </div>
        ) : (
          // 3-4 photos — main + grid layout
          <div className="grid grid-cols-3 gap-1.5 rounded-xl overflow-hidden">
            {/* Large first photo */}
            <button
              onClick={() => setLightboxIndex(0)}
              className="col-span-2 row-span-2 group relative aspect-[4/3]"
            >
              <img src={first.base64} alt="" className="w-full h-full object-cover group-hover:brightness-90 transition-all" />
            </button>
            {/* Remaining thumbnails */}
            {rest.slice(0, 2).map((p, i) => (
              <button key={p.id} onClick={() => setLightboxIndex(i + 1)} className="group relative aspect-square">
                <img src={p.base64} alt="" className="w-full h-full object-cover group-hover:brightness-90 transition-all" />
                {/* "+N more" overlay on last visible if there are more */}
                {i === 1 && photos.length > 3 && (
                  <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                    <span className="text-white font-bold text-lg">+{photos.length - 3}</span>
                  </div>
                )}
              </button>
            ))}
          </div>
        )}

        {/* Photo count badge */}
        <div className="flex items-center gap-1.5 mt-1.5">
          <svg className="w-3.5 h-3.5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
          <span className="text-xs text-gray-400">{photos.length} photo{photos.length > 1 ? 's' : ''} attached · click to view</span>
        </div>
      </div>

      {/* Lightbox */}
      {lightboxIndex !== null && (
        <Lightbox
          photos={photos}
          startIndex={lightboxIndex}
          onClose={() => setLightboxIndex(null)}
        />
      )}
    </>
  )
}
