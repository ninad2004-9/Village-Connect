import { STATUS } from '../data/complaints'

const config = {
  [STATUS.PENDING]: {
    bg: 'bg-amber-50', text: 'text-amber-700', border: 'border-amber-200', dot: 'bg-amber-400', label: 'Pending',
  },
  [STATUS.IN_PROGRESS]: {
    bg: 'bg-blue-50', text: 'text-blue-700', border: 'border-blue-200', dot: 'bg-blue-400', label: 'In Progress',
  },
  [STATUS.COMPLETED]: {
    bg: 'bg-green-50', text: 'text-green-700', border: 'border-green-200', dot: 'bg-green-400', label: 'Completed',
  },
}

export default function StatusBadge({ status, size = 'sm' }) {
  const c = config[status] || config[STATUS.PENDING]
  const textSize = size === 'xs' ? 'text-xs' : 'text-xs'

  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border font-medium ${textSize} ${c.bg} ${c.text} ${c.border}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${c.dot}`} />
      {c.label}
    </span>
  )
}
