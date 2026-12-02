import React from 'react'
import { Button } from './Button'

export function EmptyState({
  icon: Icon,
  title = 'No records found',
  description,
  actionLabel,
  onAction,
  className = '',
}) {
  return (
    <div className={`text-center py-8 px-4 ${className}`}>
      {Icon && (
        <div className="mx-auto w-9 h-9 rounded-md bg-slate-100 flex items-center justify-center text-slate-400 mb-2.5">
          <Icon className="h-4 w-4" />
        </div>
      )}
      <h3 className="text-sm font-medium text-slate-900">{title}</h3>
      {description && (
        <p className="mt-1 text-xs text-slate-500 max-w-sm mx-auto">{description}</p>
      )}
      {actionLabel && onAction && (
        <div className="mt-4">
          <Button variant="secondary" size="sm" onClick={onAction}>
            {actionLabel}
          </Button>
        </div>
      )}
    </div>
  )
}
