import { Link, useLocation } from 'react-router-dom'
import { Flame, LogOut, User, LayoutGrid, BookOpen } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import './Navbar.css'

export default function Navbar() {
  const location = useLocation()
  const { user, logout } = useAuth()
  const isDashboard = location.pathname === '/'
  const currentView = new URLSearchParams(location.search).get('view') || 'all'
  const isAdminPage = location.pathname.includes('/admin')
  const pageLabel = isDashboard ? 'Dashboard' : isAdminPage ? 'Teaching' : 'Learning'

  return (
    <>
      <nav className="navbar" id="main-navbar">
        <div className="navbar-inner">
          <div className="navbar-left">
            <Link to="/" className="navbar-brand" id="navbar-logo">
              <div className="navbar-logo-icon">
                <Flame size={18} strokeWidth={2.3} />
              </div>
              <div className="navbar-brand-text">
                <span className="navbar-logo-text">LearnLog</span>
              </div>
            </Link>
          </div>

          <div className="navbar-right">
            <span className="navbar-profile-dot" title="Signed in account">
              <User size={14} />
            </span>
            <span className="navbar-signedin">Signed in as {user?.username || 'user'}</span>
          </div>
        </div>
      </nav>

      <aside className="app-rail" id="app-nav-rail">
        <Link to="/?view=all" className={`app-rail-link ${isDashboard && currentView === 'all' ? 'active' : ''}`} title="Dashboard">
          <LayoutGrid size={18} />
          <span>Home</span>
        </Link>
        <Link to="/?view=teaching" className={`app-rail-link ${isDashboard && currentView === 'teaching' ? 'active' : isAdminPage ? 'active' : ''}`} title="Teaching">
          <BookOpen size={18} />
          <span>Teaching</span>
        </Link>
        <Link to="/?view=learning" className={`app-rail-link ${isDashboard && currentView === 'learning' ? 'active' : !isAdminPage && !isDashboard ? 'active' : ''}`} title="Learning">
          <BookOpen size={18} />
          <span>Learning</span>
        </Link>
        <button className="app-rail-signout" onClick={logout} id="navbar-logout-btn" title="Sign out">
          <LogOut size={15} />
          <span>Sign out</span>
        </button>
      </aside>
    </>
  )
}
