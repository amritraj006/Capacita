import React from 'react'

export function StatCard({
  label,
  value,
  sublabel,
  icon: Icon,
  accent = 'blue',
  onClick,
  className = '',
}) {
  const accentStyles = {
    blue: 'bg-blue-50 text-blue-600',
    emerald: 'bg-emerald-50 text-emerald-600',
    amber: 'bg-amber-50 text-amber-600',
    slate: 'bg-slate-100 text-slate-600',
    red: 'bg-red-50 text-red-600',
  }

  const interactiveClasses = onClick
    ? 'cursor-pointer hover:border-blue-200 hover:shadow-sm transition-all'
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
      className={`bg-white border border-slate-200 rounded-xl p-5 shadow-2xs ${interactiveClasses} ${className}`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-medium text-slate-500">{label}</p>
          <p className="text-2xl font-semibold text-slate-900 mt-1.5 tracking-tight">{value}</p>
          {sublabel && <p className="text-xs text-slate-400 mt-1 truncate">{sublabel}</p>}
        </div>
        {Icon && (
          <span
            className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
              accentStyles[accent] || accentStyles.blue
            }`}
          >
            <Icon className="h-4.5 w-4.5" />
          </span>
        )}
      </div>
    </div>
  )
}
