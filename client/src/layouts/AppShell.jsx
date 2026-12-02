import React, { useState } from 'react'
import { ROLE_NAVIGATION } from './navigationConfig'
import { Sidebar } from './Sidebar'
import { Header } from './Header'
import { useAuth } from '../context/AuthContext'
import { ChangePasswordModal } from '../pages/auth/ChangePasswordModal'

export function AppShell({
  activeRole,
  activeNavItem = 'dashboard',
  onNavItemClick,
  breadcrumbs = [{ label: 'Overview' }],
  children,
}) {
  const { user, logout } = useAuth()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [passwordModalOpen, setPasswordModalOpen] = useState(false)

  const currentRole = activeRole || user?.role || 'EMPLOYEE'
  const currentRoleConfig = ROLE_NAVIGATION[currentRole] || ROLE_NAVIGATION.EMPLOYEE

  const displayName = user
    ? `${user.first_name || ''} ${user.last_name || ''}`.trim() || user.email
    : 'User'

  const userInitials = user?.first_name
    ? `${user.first_name[0]}${user.last_name ? user.last_name[0] : ''}`.toUpperCase()
    : user?.email
    ? user.email.slice(0, 2).toUpperCase()
    : 'CU'

  return (
    <div className="h-screen overflow-hidden bg-slate-50 flex antialiased text-slate-900">
      <Sidebar
        roleConfig={currentRoleConfig}
        activeNavItem={activeNavItem}
        onNavItemClick={onNavItemClick}
        displayName={displayName}
        userInitials={userInitials}
        onLogout={logout}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex-1 flex flex-col min-w-0 h-full overflow-y-auto">
        <Header
          breadcrumbs={breadcrumbs}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          user={user}
          roleName={currentRoleConfig.roleName}
          displayName={displayName}
          userInitials={userInitials}
          onOpenProfile={() => onNavItemClick?.('my-profile', 'My Profile')}
          onChangePassword={() => setPasswordModalOpen(true)}
          onLogout={logout}
        />

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <div className="max-w-7xl mx-auto space-y-6">{children}</div>
        </main>
      </div>

      <ChangePasswordModal
        isOpen={passwordModalOpen}
        onClose={() => setPasswordModalOpen(false)}
      />
    </div>
  )
}
