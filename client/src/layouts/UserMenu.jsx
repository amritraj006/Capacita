import React, { useState, useEffect, useRef } from 'react'
import { ChevronDown, KeyRound, LogOut, User } from 'lucide-react'
import { Badge } from '../design-system/Badge'

export function UserMenu({
  user,
  roleName,
  displayName,
  userInitials,
  onOpenProfile,
  onChangePassword,
  onLogout,
}) {
  const [open, setOpen] = useState(false)
  const menuRef = useRef(null)

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setOpen(false)
      }
    }
    const handleEscape = (e) => {
      if (e.key === 'Escape') setOpen(false)
    }
    if (open) {
      document.addEventListener('mousedown', handleClickOutside)
      document.addEventListener('keydown', handleEscape)
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
      document.removeEventListener('keydown', handleEscape)
    }
  }, [open])

  return (
    <div className="relative" ref={menuRef}>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-haspopup="menu"
        className="flex items-center gap-2 p-1.5 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
      >
        <div className="h-8 w-8 rounded-full bg-blue-600 text-white flex items-center justify-center font-semibold text-xs">
          {userInitials}
        </div>
        <div className="hidden md:block text-left">
          <p className="text-xs font-semibold text-slate-800 leading-tight">{displayName}</p>
          <p className="text-[11px] text-slate-400 leading-none mt-0.5">{roleName}</p>
        </div>
        <ChevronDown className="h-3.5 w-3.5 text-slate-400 hidden md:block" />
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 mt-1.5 w-56 bg-white rounded-xl shadow-lg border border-slate-200 py-1.5 z-30 text-xs"
        >
          <div className="px-4 py-2.5 border-b border-slate-100">
            <p className="font-semibold text-slate-900 truncate">{displayName}</p>
            <p className="text-slate-400 text-[11px] truncate">{user?.email}</p>
            <Badge variant="info" size="sm" className="mt-1.5">
              {roleName}
            </Badge>
          </div>

          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setOpen(false)
              onOpenProfile?.()
            }}
            className="w-full px-4 py-2 text-left text-slate-700 hover:bg-slate-50 flex items-center gap-2 cursor-pointer"
          >
            <User className="h-3.5 w-3.5 text-slate-400" />
            <span>My Profile</span>
          </button>

          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setOpen(false)
              onChangePassword()
            }}
            className="w-full px-4 py-2 text-left text-slate-700 hover:bg-slate-50 flex items-center gap-2 cursor-pointer"
          >
            <KeyRound className="h-3.5 w-3.5 text-slate-400" />
            <span>Change Password</span>
          </button>

          <div className="border-t border-slate-100 my-1" />

          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setOpen(false)
              onLogout()
            }}
            className="w-full px-4 py-2 text-left text-red-600 hover:bg-red-50 flex items-center gap-2 cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5 text-red-500" />
            <span>Sign Out</span>
          </button>
        </div>
      )}
    </div>
  )
}
