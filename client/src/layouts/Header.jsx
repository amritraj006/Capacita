import React from 'react'
import { Menu, Search } from 'lucide-react'
import { Breadcrumbs } from '../design-system/Breadcrumbs'
import { NotificationDropdown } from '../components/NotificationDropdown'
import { UserMenu } from './UserMenu'

export function Header({
  breadcrumbs,
  onOpenMobileMenu,
  onOpenQuickJump,
  onNavigate,
  user,
  role,
  roleName,
  displayName,
  userInitials,
  onOpenProfile,
  onChangePassword,
  onLogout,
}) {
  return (
    <header className="h-14 bg-white border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between gap-4 sticky top-0 z-20 shrink-0">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
          className="lg:hidden p-2 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 cursor-pointer"
        >
          <Menu className="h-5 w-5" />
        </button>
        <div className="hidden sm:block truncate">
          <Breadcrumbs items={breadcrumbs} />
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-3">
        <button
          type="button"
          onClick={onOpenQuickJump}
          className="hidden md:inline-flex items-center justify-between gap-4 h-8 px-2.5 text-xs text-slate-500 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-md transition-colors cursor-pointer"
        >
          <span className="inline-flex items-center gap-1.5">
            <Search className="h-3.5 w-3.5 text-slate-400" />
            <span>Quick jump...</span>
          </span>
          <kbd className="text-[10px] font-mono text-slate-400 bg-white border border-slate-200 px-1 py-0.5 rounded">
            ⌘K
          </kbd>
        </button>

        <NotificationDropdown role={role} onNavigate={onNavigate} />
        <UserMenu
          user={user}
          roleName={roleName}
          displayName={displayName}
          userInitials={userInitials}
          onOpenProfile={onOpenProfile}
          onChangePassword={onChangePassword}
          onLogout={onLogout}
        />
      </div>
    </header>
  )
}
