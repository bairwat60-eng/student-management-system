import { useState } from 'react'
import { BookOpen, ChevronRight, LayoutDashboard, Menu, Users, X } from 'lucide-react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'

const links = [
  { to: '/', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/students', label: 'Students', icon: Users },
]

export default function AdminLayout() {
  const [menuOpen, setMenuOpen] = useState(false)
  const location = useLocation()
  const section = location.pathname.startsWith('/students') ? 'Students' : 'Overview'

  return (
    <div className="app-shell">
      {menuOpen && <button className="mobile-scrim" aria-label="Close navigation" onClick={() => setMenuOpen(false)} />}
      <aside className={`sidebar ${menuOpen ? 'sidebar-open' : ''}`}>
        <div className="sidebar-top">
          <NavLink className="brand" to="/" onClick={() => setMenuOpen(false)}>
            <span className="brand-mark"><BookOpen size={19} strokeWidth={2.5} /></span><span>campusly</span>
          </NavLink>
          <button className="sidebar-close" aria-label="Close navigation" onClick={() => setMenuOpen(false)}><X size={20} /></button>
        </div>
        <div className="workspace-card"><span className="workspace-mark">C</span><span><strong>Campusly</strong><small>Administration</small></span></div>
        <p className="nav-caption">WORKSPACE</p>
        <nav className="primary-nav" aria-label="Main navigation">
          {links.map(({ to, label, icon: Icon, end }) => (
            <NavLink key={to} to={to} end={end} onClick={() => setMenuOpen(false)} className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}>
              <Icon size={18} strokeWidth={1.8} /><span>{label}</span>
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-bottom"><div className="admin-avatar">AD</div><div className="admin-copy"><strong>Administrator</strong><small>Campus admin</small></div><span className="online-dot" aria-label="Online" /></div>
      </aside>

      <div className="main-column">
        <header className="topbar">
          <button className="mobile-menu" aria-label="Open navigation" onClick={() => setMenuOpen(true)}><Menu size={20} /></button>
          <div className="breadcrumb"><span>Workspace</span><ChevronRight size={14} /><strong>{section}</strong></div>
          <div className="topbar-right"><span className="term-label"><span className="term-dot" /> Student administration</span><span className="topbar-avatar" aria-label="Administrator">AD</span></div>
        </header>
        <main className="page-content"><Outlet /></main>
        <footer className="app-footer"><span>Campusly Administration</span><span>Student Management System</span></footer>
      </div>
    </div>
  )
}
