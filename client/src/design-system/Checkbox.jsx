import React from 'react'

export function Checkbox({
  label,
  description,
  id,
  className = '',
  ...props
}) {
  const checkboxId = id || (label ? label.toLowerCase().replace(/\s+/g, '-') : undefined)

  return (
    <label
      htmlFor={checkboxId}
      className={`inline-flex items-start gap-2.5 cursor-pointer select-none ${className}`}
    >
      <input
        id={checkboxId}
        type="checkbox"
        className="mt-0.5 h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-600 cursor-pointer"
        {...props}
      />
      {(label || description) && (
        <span className="text-xs leading-tight">
          {label && <span className="font-medium text-slate-800 block">{label}</span>}
          {description && <span className="text-slate-500 block mt-0.5">{description}</span>}
        </span>
      )}
    </label>
  )
}
