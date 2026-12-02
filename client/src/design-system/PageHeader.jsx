import React from 'react'

export function PageHeader({ icon: Icon, title, description, actions, className = '' }) {
  return (
    <div
      className={`flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200 ${className}`}
    >
      <div className="min-w-0">
        <div className="flex items-center gap-2.5">
          {Icon && (
            <div className="h-8 w-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
              <Icon className="h-4.5 w-4.5" />
            </div>
          )}
          <h1 className="text-xl font-semibold tracking-tight text-slate-900 truncate">{title}</h1>
        </div>
        {description && <p className="text-xs text-slate-500 mt-1">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2 shrink-0">{actions}</div>}
    </div>
  )
}
