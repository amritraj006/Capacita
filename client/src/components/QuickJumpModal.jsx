import React, { useState, useEffect, useMemo, useRef } from 'react'
import { Search, ArrowRight, KeyRound } from 'lucide-react'

export function QuickJumpModal({
  isOpen,
  onClose,
  roleConfig,
  onNavigate,
  onChangePassword,
}) {
  const [query, setQuery] = useState('')
  const [selectedIndex, setSelectedIndex] = useState(0)
  const inputRef = useRef(null)

  const items = useMemo(() => {
    const navItems = []
    ;(roleConfig?.navSections || []).forEach((section) => {
      section.items.forEach((item) => {
        navItems.push({
          id: item.id,
          label: item.label,
          section: section.title,
          icon: item.icon,
          action: () => onNavigate?.(item.id, item.label),
        })
      })
    })
    navItems.push({
      id: '__change_password__',
      label: 'Change Password',
      section: 'Account Security',
      icon: KeyRound,
      action: () => onChangePassword?.(),
    })
    return navItems
  }, [roleConfig, onNavigate, onChangePassword])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return items
    return items.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.section.toLowerCase().includes(q)
    )
  }, [items, query])

  useEffect(() => {
    if (isOpen) {
      setQuery('')
      setSelectedIndex(0)
      setTimeout(() => inputRef.current?.focus(), 20)
    }
  }, [isOpen])

  useEffect(() => {
    setSelectedIndex(0)
  }, [query])

  if (!isOpen) return null

  const handleKeyDown = (e) => {
    if (e.key === 'Escape') {
      e.preventDefault()
      onClose()
    } else if (e.key === 'ArrowDown') {
      e.preventDefault()
      setSelectedIndex((prev) => (filtered.length ? (prev + 1) % filtered.length : 0))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setSelectedIndex((prev) =>
        filtered.length ? (prev - 1 + filtered.length) % filtered.length : 0
      )
    } else if (e.key === 'Enter' && filtered[selectedIndex]) {
      e.preventDefault()
      filtered[selectedIndex].action()
      onClose()
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-[14vh] px-4 bg-slate-900/35"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg bg-white border border-slate-200 rounded-lg shadow-xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
        onKeyDown={handleKeyDown}
      >
        <div className="flex items-center gap-2.5 px-3.5 py-2.5 border-b border-slate-200">
          <Search className="h-4 w-4 text-slate-400 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Jump to a section or action..."
            className="flex-1 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none bg-transparent"
          />
          <kbd className="text-[10px] font-mono text-slate-400 bg-slate-100 border border-slate-200 px-1.5 py-0.5 rounded">
            ESC
          </kbd>
        </div>

        <div className="max-h-72 overflow-y-auto py-1.5">
          {filtered.length === 0 ? (
            <div className="px-4 py-6 text-center text-xs text-slate-400">
              No matching sections found.
            </div>
          ) : (
            filtered.map((item, idx) => {
              const Icon = item.icon
              const isSelected = idx === selectedIndex
              return (
                <button
                  key={item.id}
                  type="button"
                  onMouseEnter={() => setSelectedIndex(idx)}
                  onClick={() => {
                    item.action()
                    onClose()
                  }}
                  className={`w-full px-3.5 py-2 flex items-center justify-between text-left text-xs transition-colors cursor-pointer ${
                    isSelected ? 'bg-slate-100 text-slate-900' : 'text-slate-700'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    {Icon && (
                      <Icon
                        className={`h-4 w-4 shrink-0 ${
                          isSelected ? 'text-blue-600' : 'text-slate-400'
                        }`}
                      />
                    )}
                    <div className="min-w-0">
                      <span className="font-medium block truncate">{item.label}</span>
                      <span className="text-[11px] text-slate-400 block truncate">
                        {item.section}
                      </span>
                    </div>
                  </div>
                  {isSelected && <ArrowRight className="h-3.5 w-3.5 text-slate-400 shrink-0" />}
                </button>
              )
            })
          )}
        </div>
      </div>
    </div>
  )
}
