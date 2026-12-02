import React from 'react'
import { LogOut, X } from 'lucide-react'

function SidebarNavContent({ roleConfig, activeNavItem, onSelect }) {
  return (
    <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5" aria-label="Primary Navigation">
      {roleConfig.navSections.map((section, idx) => (
        <div key={idx} className="space-y-0.5">
          <div className="px-2.5 mb-1.5 text-[11px] font-medium text-slate-400">
            {section.title}
          </div>
          {section.items.map((item) => {
            const Icon = item.icon
            const isActive = activeNavItem === item.id
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelect(item.id, item.label)}
                className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-slate-100 text-slate-900 font-semibold'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <Icon
                    className={`h-4 w-4 shrink-0 ${
                      isActive ? 'text-blue-600' : 'text-slate-400'
                    }`}
                  />
                  <span className="truncate">{item.label}</span>
                </div>
                {item.badge && (
                  <span className="text-[11px] px-1.5 py-0.5 rounded bg-slate-200/70 text-slate-700 font-medium tabular-nums">
                    {item.badge}
                  </span>
                )}
              </button>
            )
          })}
        </div>
      ))}
    </nav>
  )
}

export function Sidebar({
  roleConfig,
  activeNavItem,
  onNavItemClick,
  displayName,
  userInitials,
  onLogout,
  mobileOpen,
  onCloseMobile,
}) {
  const handleSelect = (id, label) => {
    onNavItemClick?.(id, label)
    if (mobileOpen && onCloseMobile) {
      onCloseMobile()
    }
  }

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-60 bg-white border-r border-slate-200 shrink-0">
        <div className="h-14 px-4 flex items-center justify-between border-b border-slate-200">
          <div className="flex items-center gap-2.5">
            <img src="/logo.svg" alt="Capacita" className="h-7 w-7 object-contain" />
            <span className="text-sm font-semibold text-slate-900 tracking-tight">
              Capacita
            </span>
          </div>
          <span className="text-[11px] font-medium text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded">
            {roleConfig.roleBadge}
          </span>
        </div>

        <SidebarNavContent
          roleConfig={roleConfig}
          activeNavItem={activeNavItem}
          onSelect={handleSelect}
        />

        <div className="p-3 border-t border-slate-200 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <div className="h-7 w-7 rounded-full bg-slate-100 border border-slate-200 text-slate-700 flex items-center justify-center font-medium text-[11px] shrink-0">
              {userInitials}
            </div>
            <div className="min-w-0">
              <p className="text-xs font-medium text-slate-900 truncate">{displayName}</p>
              <p className="text-[11px] text-slate-400 truncate">{roleConfig.roleName}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onLogout}
            title="Sign Out"
            aria-label="Sign Out"
            className="text-slate-400 hover:text-slate-700 p-1.5 rounded-md hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5" />
          </button>
        </div>
      </aside>

      {/* Mobile Sidebar Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/30"
            onClick={onCloseMobile}
          />
          <aside className="relative w-64 max-w-[80vw] bg-white h-full border-r border-slate-200 flex flex-col z-10">
            <div className="h-14 px-4 flex items-center justify-between border-b border-slate-200">
              <div className="flex items-center gap-2">
                <img src="/logo.svg" alt="Capacita" className="h-7 w-7 object-contain" />
                <span className="text-sm font-semibold text-slate-900">Capacita</span>
              </div>
              <button
                type="button"
                onClick={onCloseMobile}
                aria-label="Close navigation menu"
                className="text-slate-400 hover:text-slate-700 p-1 rounded-md hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <SidebarNavContent
              roleConfig={roleConfig}
              activeNavItem={activeNavItem}
              onSelect={handleSelect}
            />

            <div className="p-3 border-t border-slate-200 flex items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="text-xs font-medium text-slate-900 truncate">{displayName}</p>
                <p className="text-[11px] text-slate-400 truncate">{roleConfig.roleName}</p>
              </div>
              <button
                type="button"
                onClick={onLogout}
                className="text-xs font-medium text-slate-600 hover:text-slate-900 flex items-center gap-1"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>Sign Out</span>
              </button>
            </div>
          </aside>
        </div>
      )}
    </>
  )
}
