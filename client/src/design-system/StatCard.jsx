import React from 'react'

export function StatCard({
  label,
  value,
  sublabel,
  onClick,
  className = '',
}) {
  const interactiveClasses = onClick
    ? 'cursor-pointer hover:bg-slate-50/80 transition-colors'
    : ''

  return (
    <div
      onClick={onClick}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={
        onClick
          ? (e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault()
                onClick()
              }
            }
          : undefined
      }
      className={`bg-white border border-slate-200 rounded-lg px-4 py-3.5 ${interactiveClasses} ${className}`}
    >
      <p className="text-xs font-medium text-slate-500 truncate">{label}</p>
      <p className="text-xl font-semibold text-slate-900 mt-1 tabular-nums">{value}</p>
      {sublabel && <p className="text-[11px] text-slate-400 mt-0.5 truncate">{sublabel}</p>}
    </div>
  )
}
