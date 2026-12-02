import React from 'react'

export function PageHeader({ title, description, actions, className = '' }) {
  return (
    <div
      className={`flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-4 border-b border-slate-200 ${className}`}
    >
      <div className="min-w-0">
        <h1 className="text-lg font-semibold tracking-tight text-slate-900 truncate">{title}</h1>
        {description && <p className="text-xs text-slate-500 mt-0.5">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2 shrink-0">{actions}</div>}
    </div>
  )
}
