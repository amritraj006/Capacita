import React from 'react'
import { LogOut, X } from 'lucide-react'
import { Badge } from '../design-system/Badge'

function SidebarNavContent({
  roleConfig,
  activeNavItem,
  onSelect,
}) {
  return (
    <nav className="flex-1 overflow-y-auto px-3 py-5 space-y-6" aria-label="Primary Navigation">
      {roleConfig.navSections.map((section, idx) => (
        <div key={idx} className="space-y-1">
          <div className="px-3 mb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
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
                className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium transition-colors group cursor-pointer ${
                  isActive
                    ? 'bg-blue-50 text-blue-700'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/80'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <Icon
                    className={`h-4 w-4 shrink-0 transition-colors ${
                      isActive
                        ? 'text-blue-600'
                        : 'text-slate-400 group-hover:text-slate-700'
                    }`}
                  />
                  <span className="truncate">{item.label}</span>
                </div>
                {item.badge && (
                  <span
                    className={`text-[10px] px-1.5 py-0.5 rounded-full font-semibold ${
                      isActive
                        ? 'bg-blue-100 text-blue-700'
                        : 'bg-slate-100 text-slate-600'
                    }`}
                  >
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
      <aside className="hidden lg:flex lg:flex-col lg:w-64 bg-white border-r border-slate-200 shrink-0">
        <div className="h-16 px-5 flex items-center justify-between border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className="h-8 w-8 rounded-lg bg-blue-600 text-white flex items-center justify-center font-bold text-sm tracking-tight shadow-2xs">
              C
            </div>
            <div>
              <span className="text-base font-bold text-slate-900 tracking-tight block leading-tight">
                Capacita
              </span>
              <span className="text-[10px] uppercase font-semibold text-slate-400 tracking-wider">
                Learning Portal
              </span>
            </div>
          </div>
          <Badge variant="info" size="sm">
            {roleConfig.roleBadge}
          </Badge>
        </div>

        <SidebarNavContent
          roleConfig={roleConfig}
          activeNavItem={activeNavItem}
          onSelect={handleSelect}
        />

        <div className="p-3.5 border-t border-slate-100 bg-slate-50/60 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="h-8 w-8 rounded-full bg-blue-50 text-blue-700 border border-blue-100 flex items-center justify-center font-semibold text-xs shrink-0">
              {userInitials}
            </div>
            <div className="min-w-0">
              <p className="text-xs font-semibold text-slate-900 truncate">{displayName}</p>
              <p className="text-[11px] text-slate-500 truncate">{roleConfig.roleName}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onLogout}
            title="Sign Out"
            aria-label="Sign Out"
            className="text-slate-400 hover:text-red-600 p-1.5 rounded-lg hover:bg-red-50 transition-colors cursor-pointer"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </aside>

      {/* Mobile Sidebar Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs"
            onClick={onCloseMobile}
          />
          <aside className="relative w-64 max-w-[80vw] bg-white h-full shadow-xl flex flex-col z-10">
            <div className="h-16 px-5 flex items-center justify-between border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="h-8 w-8 rounded-lg bg-blue-600 text-white flex items-center justify-center font-bold text-sm">
                  C
                </div>
                <span className="font-bold text-slate-900">Capacita</span>
              </div>
              <button
                type="button"
                onClick={onCloseMobile}
                aria-label="Close navigation menu"
                className="text-slate-400 hover:text-slate-700 p-1.5 rounded-lg hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <SidebarNavContent
              roleConfig={roleConfig}
              activeNavItem={activeNavItem}
              onSelect={handleSelect}
            />

            <div className="p-3.5 border-t border-slate-100 bg-slate-50/60 flex items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="text-xs font-semibold text-slate-900 truncate">{displayName}</p>
                <p className="text-[11px] text-slate-500 truncate">{roleConfig.roleName}</p>
              </div>
              <button
                type="button"
                onClick={onLogout}
                className="text-xs font-medium text-red-600 hover:underline flex items-center gap-1"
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
