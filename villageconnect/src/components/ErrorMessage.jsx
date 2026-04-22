export default function ErrorMessage({ message, onRetry }) {
  return (
    <div className="flex flex-col items-center justify-center py-20 gap-4">
      <div className="w-14 h-14 bg-red-50 rounded-full flex items-center justify-center text-2xl">
        ⚠️
      </div>
      <div className="text-center">
        <p className="font-medium text-gray-700 mb-1">Something went wrong</p>
        <p className="text-sm text-gray-400">{message}</p>
      </div>
      {onRetry && (
        <button onClick={onRetry} className="btn-secondary mt-2">
          Try again
        </button>
      )}
    </div>
  )
}
