import { useState, useRef, useCallback } from 'react'

const MAX_PHOTOS = 4
const MAX_SIZE_MB = 5

function formatSize(bytes) {
  return (bytes / (1024 * 1024)).toFixed(1) + ' MB'
}

async function compressImage(file, maxWidthPx = 1200) {
  return new Promise((resolve) => {
    const img = new Image()
    const url = URL.createObjectURL(file)
    img.onload = () => {
      URL.revokeObjectURL(url)
      const scale = Math.min(1, maxWidthPx / img.width)
      const w = Math.round(img.width * scale)
      const h = Math.round(img.height * scale)
      const canvas = document.createElement('canvas')
      canvas.width = w
      canvas.height = h
      const ctx = canvas.getContext('2d')
      ctx.drawImage(img, 0, 0, w, h)
      resolve(canvas.toDataURL('image/jpeg', 0.82))
    }
    img.src = url
  })
}

export default function PhotoUploader({ photos, onChange, error }) {
  const [dragging, setDragging] = useState(false)
  const [processing, setProcessing] = useState(false)
  const inputRef = useRef(null)

  const processFiles = useCallback(async (files) => {
    const remaining = MAX_PHOTOS - photos.length
    if (remaining <= 0) return

    const valid = Array.from(files)
      .filter((f) => f.type.startsWith('image/'))
      .slice(0, remaining)

    if (!valid.length) return
    setProcessing(true)

    const results = await Promise.all(
      valid.map(async (file) => {
        if (file.size > MAX_SIZE_MB * 1024 * 1024) {
          return { error: `${file.name} exceeds ${MAX_SIZE_MB}MB limit.` }
        }
        const base64 = await compressImage(file)
        return { base64, name: file.name, size: file.size }
      })
    )

    const newPhotos = results
      .filter((r) => !r.error)
      .map((r) => ({ id: `ph-${Date.now()}-${Math.random().toString(36).slice(2)}`, base64: r.base64, name: r.name }))

    onChange([...photos, ...newPhotos])
    setProcessing(false)
  }, [photos, onChange])

  const handleDrop = (e) => {
    e.preventDefault()
    setDragging(false)
    processFiles(e.dataTransfer.files)
  }

  const handleRemove = (id) => {
    onChange(photos.filter((p) => p.id !== id))
  }

  const canAdd = photos.length < MAX_PHOTOS

  return (
    <div>
      <label className="block text-sm font-medium text-gray-600 mb-1.5">
        Photos
        <span className="ml-2 text-xs text-gray-400 font-normal">
          (optional · up to {MAX_PHOTOS} images · max {MAX_SIZE_MB}MB each)
        </span>
      </label>

      {/* Drop zone */}
      {canAdd && (
        <div
          onDragOver={(e) => { e.preventDefault(); setDragging(true) }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
          onClick={() => inputRef.current?.click()}
          className={`relative border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-all duration-200 ${
            dragging
              ? 'border-village-green bg-village-green-pale scale-[1.01]'
              : 'border-gray-200 bg-gray-50 hover:border-village-green hover:bg-village-green-pale/40'
          } ${error ? 'border-red-300 bg-red-50' : ''}`}
        >
          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            multiple
            className="hidden"
            onChange={(e) => processFiles(e.target.files)}
          />

          {processing ? (
            <div className="flex flex-col items-center gap-2 py-2">
              <span className="w-8 h-8 border-3 border-village-green border-t-transparent rounded-full animate-spin block" />
              <p className="text-sm text-village-green font-medium">Processing images...</p>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-2 py-1">
              <div className="w-12 h-12 rounded-2xl bg-white border border-gray-200 flex items-center justify-center shadow-sm">
                <svg className="w-6 h-6 text-village-green" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                    d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-600">
                  {dragging ? 'Drop photos here' : 'Click or drag photos here'}
                </p>
                <p className="text-xs text-gray-400 mt-0.5">
                  {MAX_PHOTOS - photos.length} slot{MAX_PHOTOS - photos.length !== 1 ? 's' : ''} remaining · JPG, PNG, WEBP
                </p>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Preview grid */}
      {photos.length > 0 && (
        <div className="grid grid-cols-4 gap-2 mt-3">
          {photos.map((photo) => (
            <div key={photo.id} className="relative group aspect-square rounded-xl overflow-hidden border border-gray-200 shadow-sm">
              <img
                src={photo.base64}
                alt={photo.name}
                className="w-full h-full object-cover"
              />
              {/* Remove overlay */}
              <button
                type="button"
                onClick={() => handleRemove(photo.id)}
                className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-all flex items-center justify-center"
              >
                <span className="opacity-0 group-hover:opacity-100 transition-opacity w-7 h-7 bg-red-500 text-white rounded-full flex items-center justify-center text-sm font-bold shadow-lg">
                  ✕
                </span>
              </button>
              {/* Photo index pill */}
              <span className="absolute top-1 left-1 bg-black/50 text-white text-xs px-1.5 py-0.5 rounded-md font-medium leading-none">
                {photos.indexOf(photo) + 1}
              </span>
            </div>
          ))}

          {/* Add more slot if under limit */}
          {canAdd && photos.length > 0 && (
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              className="aspect-square rounded-xl border-2 border-dashed border-gray-200 hover:border-village-green hover:bg-village-green-pale/40 transition-all flex flex-col items-center justify-center gap-1 text-gray-400 hover:text-village-green"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              <span className="text-xs font-medium">Add</span>
            </button>
          )}
        </div>
      )}

      {error && <p className="text-xs text-red-500 mt-1.5">{error}</p>}
    </div>
  )
}
