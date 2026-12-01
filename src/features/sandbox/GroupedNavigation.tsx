import { ChevronDown } from 'lucide-react'
import { useEffect, useState } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import { navigationGroups } from './navigation'

export default function GroupedNavigation({ collapsed, workspace }: { collapsed: boolean; workspace: string }) {
  const { pathname } = useLocation()
  const [closed, setClosed] = useState<string[]>(() => {
    try { const value = JSON.parse(localStorage.getItem('lebati-navigation-groups') ?? 'null'); return Array.isArray(value) ? value.filter((entry) => typeof entry === 'string') : navigationGroups.filter((group) => !group.items.some((item) => item.path === pathname)).map((group) => group.name) } catch { return [] }
  })
  useEffect(() => {
    const active = navigationGroups.find((group) => group.items.some((item) => item.path === pathname))?.name
    setClosed((previous) => { const next = previous.filter((name) => name !== active); localStorage.setItem('lebati-navigation-groups', JSON.stringify(next)); return next })
  }, [pathname])
  return <>{navigationGroups.map((group, index) => {
    const hidden = closed.includes(group.name)
    return <div key={group.name} className="mb-3">
      {!collapsed && <button type="button" className="mb-1 hidden w-full items-center justify-between gap-1 px-3 py-2 text-left text-[10px] uppercase tracking-wider opacity-65 lg:flex"
        aria-expanded={!hidden} aria-controls={'nav-group-' + index} onClick={() => {
          const next = closed.includes(group.name) ? closed.filter((entry) => entry !== group.name) : [...closed, group.name]
          setClosed(next); localStorage.setItem('lebati-navigation-groups', JSON.stringify(next))
        }}>{group.name}<ChevronDown size={12} className={hidden ? '-rotate-90' : ''} aria-hidden="true" /></button>}
      <div id={'nav-group-' + index} className={'sb-nav-group ' + (hidden && !collapsed ? 'sb-nav-group-closed' : '')}><div className="space-y-1">
        {group.items.map(({ path, label, icon: Icon }) => {
          const title = workspace === 'nsfas' && label === 'Beneficiary Registry' ? 'Student Registry' : label
          return <NavLink key={path} to={path} end={path === '/dashboard'} aria-label={title} title={title}
            className={({ isActive }) => 'sb-nav-item flex items-center justify-center gap-3 rounded-xl px-2 py-2.5 text-[13px] ' + (collapsed ? '' : 'lg:justify-start lg:px-3 ') + (isActive ? 'sb-nav-active' : 'hover:bg-slate-400/10')}>
            <Icon size={18} strokeWidth={1.65} className="shrink-0" aria-hidden="true" /><span className={collapsed ? 'hidden' : 'hidden lg:inline'}>{title}</span>
          </NavLink>
        })}
      </div></div>
    </div>
  })}</>
}
