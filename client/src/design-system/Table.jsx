import React from 'react'

export function Table({ children, className = '' }) {
  return (
    <div className="w-full overflow-x-auto">
      <table className={`w-full text-left border-collapse ${className}`}>
        {children}
      </table>
    </div>
  )
}

export function TableHeader({ children }) {
  return (
    <thead className="bg-slate-50 border-b border-slate-200 text-[11px] font-medium text-slate-500 uppercase tracking-wide">
      {children}
    </thead>
  )
}

export function TableBody({ children }) {
  return <tbody className="divide-y divide-slate-200/80 bg-white text-xs text-slate-700">{children}</tbody>
}

export function TableRow({ children, hover = true, className = '', ...props }) {
  return (
    <tr
      className={`${hover ? 'hover:bg-slate-50/70 transition-colors' : ''} ${className}`}
      {...props}
    >
      {children}
    </tr>
  )
}

export function TableHead({ children, className = '' }) {
  return <th className={`px-4 py-2.5 font-medium whitespace-nowrap ${className}`}>{children}</th>
}

export function TableCell({ children, className = '', ...props }) {
  return (
    <td className={`px-4 py-3 align-middle ${className}`} {...props}>
      {children}
    </td>
  )
}
