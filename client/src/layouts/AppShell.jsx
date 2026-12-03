import React, { useState, useEffect } from 'react'
import { ROLE_NAVIGATION } from './navigationConfig'
import { Sidebar } from './Sidebar'
import { Header } from './Header'
import { useAuth } from '../context/AuthContext'
import { ChangePasswordModal } from '../pages/auth/ChangePasswordModal'
import { QuickJumpModal } from '../components/QuickJumpModal'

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
  const [quickJumpOpen, setQuickJumpOpen] = useState(false)

  const currentRole = activeRole || user?.role || 'EMPLOYEE'
  const currentRoleConfig = ROLE_NAVIGATION[currentRole] || ROLE_NAVIGATION.EMPLOYEE

  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setQuickJumpOpen((prev) => !prev)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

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
          onOpenQuickJump={() => setQuickJumpOpen(true)}
          onNavigate={onNavItemClick}
          user={user}
          role={currentRole}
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

      <QuickJumpModal
        isOpen={quickJumpOpen}
        onClose={() => setQuickJumpOpen(false)}
        roleConfig={currentRoleConfig}
        onNavigate={onNavItemClick}
        onChangePassword={() => setPasswordModalOpen(true)}
      />

      <ChangePasswordModal
        isOpen={passwordModalOpen}
        onClose={() => setPasswordModalOpen(false)}
      />
    </div>
  )
}
