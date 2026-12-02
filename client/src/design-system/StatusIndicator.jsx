import React from 'react'

export function StatusIndicator({ status = 'neutral', label, className = '' }) {
  const dotColors = {
    success: 'bg-emerald-500',
    warning: 'bg-amber-500',
    danger: 'bg-red-500',
    info: 'bg-blue-500',
    neutral: 'bg-slate-400',
  }

  return (
    <span className={`inline-flex items-center gap-1.5 text-xs font-medium text-slate-700 ${className}`}>
      <span className={`h-2 w-2 rounded-full ${dotColors[status] || dotColors.neutral}`} />
      <span>{label}</span>
    </span>
  )
}
