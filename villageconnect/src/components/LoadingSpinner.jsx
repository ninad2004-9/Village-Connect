export default function LoadingSpinner({ message = 'Loading...' }) {
  return (
    <div className="flex flex-col items-center justify-center py-20 gap-4">
      <div className="relative w-14 h-14">
        <div className="absolute inset-0 border-4 border-village-green-pale rounded-full" />
        <div className="absolute inset-0 border-4 border-transparent border-t-village-green rounded-full animate-spin" />
      </div>
      <p className="text-sm text-gray-400 font-medium">{message}</p>
    </div>
  )
}
