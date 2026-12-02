import React from 'react'
import { Menu } from 'lucide-react'
import { Breadcrumbs } from '../design-system/Breadcrumbs'
import { NotificationDropdown } from '../components/NotificationDropdown'
import { UserMenu } from './UserMenu'

export function Header({
  breadcrumbs,
  onOpenMobileMenu,
  user,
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
        <NotificationDropdown />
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
