import React, { useState, useRef, useEffect } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { Home, LayoutGrid, FileText, Bell, LogOut, User, Menu, X, ChevronDown } from 'lucide-react'
import { useAuth } from '../../features/auth/context/AuthContext'
import { useComplaints } from '../../features/complaints/context/ComplaintContext'
import { formatDate } from '../../shared/lib/formatDate'
import Logo from '../../shared/ui/atoms/Logo'

export default function Navbar() {
  const { user, isAuthenticated, isAdmin, logout } = useAuth()
  const { notifications, unreadCount, markNotificationRead, markAllNotificationsRead } = useComplaints()
  const [showDropdown, setShowDropdown] = useState(false)
  const [showNotifDropdown, setShowNotifDropdown] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const navigate = useNavigate()
  const dropdownRef = useRef(null)
  const notifRef = useRef(null)

  useEffect(() => {
    function handleClickOutside(e) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setShowDropdown(false)
      }
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setShowNotifDropdown(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const handleNotificationClick = async (notif) => {
    if (!notif.is_read) {
      await markNotificationRead(notif.id)
    }
    setShowNotifDropdown(false)
    if (notif.complaint_id) {
      navigate(`${isAdmin ? '/admin' : '/user'}/complaint/${notif.complaint_id}`)
    }
  }

  const handleLogout = () => {
    logout()
    setShowDropdown(false)
    setMobileMenuOpen(false)
    navigate('/login')
  }

  return (
    <header className="navbar-header">
      <div className="navbar-container">
        <div className="navbar-left">
          <Logo to={isAdmin ? '/admin' : '/'} />

          <nav className="navbar-nav desktop-only">
            {!isAdmin && (
              <NavLink
                to="/"
                end
                className={({ isActive }) =>
                  `nav-pill ${isActive ? 'nav-pill--active' : ''}`
                }
              >
                <Home size={16} />
                <span>Beranda</span>
              </NavLink>
            )}

            {isAuthenticated && (
              <>
                {!isAdmin ? (
                  <>
                    <NavLink
                      to="/user"
                      end
                      className={({ isActive }) =>
                        `nav-pill ${isActive ? 'nav-pill--active' : ''}`
                      }
                    >
                      <LayoutGrid size={16} />
                      <span>Dashboard</span>
                    </NavLink>
                    <NavLink
                      to="/user/my-complaints"
                      className={({ isActive }) =>
                        `nav-pill ${isActive ? 'nav-pill--active' : ''}`
                      }
                    >
                      <FileText size={16} />
                      <span>Pengaduan saya</span>
                    </NavLink>
                  </>
                ) : (
                  <NavLink
                    to="/admin"
                    end
                    className={({ isActive }) =>
                      `nav-pill ${isActive ? 'nav-pill--active' : ''}`
                    }
                  >
                    <LayoutGrid size={16} />
                    <span>Dashboard Admin</span>
                  </NavLink>
                )}
              </>
            )}
          </nav>
        </div>

        <div className="navbar-right">
          {!isAuthenticated ? (
            <div className="auth-nav-buttons desktop-only">
              <Link to="/login" className="btn-nav-login">
                Masuk
              </Link>
              <Link to="/register" className="btn-nav-register">
                Daftar
              </Link>
            </div>
          ) : (
            <div className="user-profile-nav desktop-only">
              <div className="user-dropdown-wrapper" ref={notifRef}>
                <button
                  type="button"
                  className="btn-notification"
                  title="Notifikasi"
                  aria-label="Notifikasi"
                  aria-expanded={showNotifDropdown}
                  onClick={() => {
                    setShowNotifDropdown(!showNotifDropdown)
                    setShowDropdown(false)
                  }}
                >
                  <Bell size={18} />
                  {unreadCount > 0 && <span className="notification-dot"></span>}
                </button>

                {showNotifDropdown && (
                  <div className="user-dropdown-menu notification-dropdown">
                    <div className="dropdown-user-header notification-header">
                      <p className="dropdown-user-name">Notifikasi</p>
                      {unreadCount > 0 && (
                        <button
                          type="button"
                          className="notification-mark-all"
                          onClick={markAllNotificationsRead}
                        >
                          Tandai dibaca
                        </button>
                      )}
                    </div>

                    <div className="dropdown-divider"></div>

                    <div className="notification-list">
                      {notifications.length > 0 ? (
                        notifications.map(notif => (
                          <button
                            key={notif.id}
                            type="button"
                            className={`notification-item ${!notif.is_read ? 'notification-item--unread' : ''}`}
                            onClick={() => handleNotificationClick(notif)}
                          >
                            <span className="notification-item-title">{notif.title}</span>
                            <span className="notification-item-msg">{notif.message}</span>
                            <span className="notification-item-time">{formatDate(notif.created_at, true)}</span>
                          </button>
                        ))
                      ) : (
                        <p className="notification-empty">Belum ada notifikasi.</p>
                      )}
                    </div>
                  </div>
                )}
              </div>

              <div className="user-dropdown-wrapper" ref={dropdownRef}>
                <button
                  type="button"
                  className="user-badge-btn"
                  onClick={() => setShowDropdown(!showDropdown)}
                  aria-expanded={showDropdown}
                >
                  <div className="user-avatar-circle">
                    {user?.avatar ? (
                      <img src={user.avatar} alt={user.full_name} />
                    ) : (
                      <span>{user?.full_name?.charAt(0) || 'U'}</span>
                    )}
                  </div>
                  <div className="user-text-info">
                    <span className="user-name">{user?.full_name}</span>
                    <span className="user-role-label">
                      {isAdmin ? 'Admin Sarpras' : 'Mahasiswa'}
                    </span>
                  </div>
                  <ChevronDown size={14} className="chevron-dropdown" />
                </button>

                {showDropdown && (
                  <div className="user-dropdown-menu">
                    <div className="dropdown-user-header">
                      <p className="dropdown-user-name">{user?.full_name}</p>
                      <p className="dropdown-user-email">{user?.email}</p>
                    </div>

                    <div className="dropdown-divider"></div>

                    {!isAdmin ? (
                      <>
                        <Link
                          to="/user/profile"
                          className="dropdown-item"
                          onClick={() => setShowDropdown(false)}
                        >
                          <User size={14} />
                          <span>Profil</span>
                        </Link>

                        <Link
                          to="/user/my-complaints"
                          className="dropdown-item"
                          onClick={() => setShowDropdown(false)}
                        >
                          <FileText size={14} />
                          <span>Pengaduan Saya</span>
                        </Link>

                        <Link
                          to="/user"
                          className="dropdown-item"
                          onClick={() => setShowDropdown(false)}
                        >
                          <LayoutGrid size={14} />
                          <span>Dashboard Mahasiswa</span>
                        </Link>
                      </>
                    ) : (
                      <Link
                        to="/admin"
                        className="dropdown-item"
                        onClick={() => setShowDropdown(false)}
                      >
                        <LayoutGrid size={14} />
                        <span>Dashboard Admin</span>
                      </Link>
                    )}

                    <div className="dropdown-divider"></div>

                    <button
                      type="button"
                      className="dropdown-item dropdown-item--danger"
                      onClick={handleLogout}
                    >
                      <LogOut size={14} />
                      <span>Keluar</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}

          <button
            type="button"
            className="mobile-menu-toggle"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <div className="mobile-drawer">
          <div className="mobile-drawer-content">
            {isAuthenticated ? (
              <>
                <div className="mobile-user-card">
                  <div className="user-avatar-circle">
                    {user?.avatar ? (
                      <img src={user.avatar} alt={user.full_name} />
                    ) : (
                      <span>{user?.full_name?.charAt(0) || 'U'}</span>
                    )}
                  </div>
                  <div className="user-text-info">
                    <span className="user-name">{user?.full_name}</span>
                    <span className="user-role-label">
                      {isAdmin ? 'Admin Sarpras' : 'Mahasiswa'} • {user?.email}
                    </span>
                  </div>
                </div>

                <div className="mobile-nav-links">
                  {!isAdmin ? (
                    <>
                      <NavLink
                        to="/"
                        end
                        className="mobile-nav-item"
                        onClick={() => setMobileMenuOpen(false)}
                      >
                        <Home size={18} />
                        <span>Beranda</span>
                      </NavLink>
                      <NavLink
                        to="/user"
                        end
                        className="mobile-nav-item"
                        onClick={() => setMobileMenuOpen(false)}
                      >
                        <LayoutGrid size={18} />
                        <span>Dashboard</span>
                      </NavLink>
                      <NavLink
                        to="/user/my-complaints"
                        className="mobile-nav-item"
                        onClick={() => setMobileMenuOpen(false)}
                      >
                        <FileText size={18} />
                        <span>Pengaduan Saya</span>
                      </NavLink>
                      <NavLink
                        to="/user/profile"
                        className="mobile-nav-item"
                        onClick={() => setMobileMenuOpen(false)}
                      >
                        <User size={18} />
                        <span>Profil</span>
                      </NavLink>
                      <NavLink
                        to="/user/create-complaint"
                        className="mobile-nav-item mobile-nav-item--highlight"
                        onClick={() => setMobileMenuOpen(false)}
                      >
                        <span>+ Buat Pengaduan</span>
                      </NavLink>
                    </>
                  ) : (
                    <NavLink
                      to="/admin"
                      end
                      className="mobile-nav-item"
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      <LayoutGrid size={18} />
                      <span>Dashboard Admin</span>
                    </NavLink>
                  )}
                </div>

                <button
                  type="button"
                  className="mobile-logout-btn"
                  onClick={handleLogout}
                >
                  <LogOut size={16} />
                  <span>Keluar</span>
                </button>
              </>
            ) : (
              <div className="mobile-auth-links">
                <Link
                  to="/"
                  className="mobile-nav-item"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <Home size={18} />
                  <span>Beranda</span>
                </Link>
                <Link
                  to="/login"
                  className="mobile-nav-item"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  Masuk ke CampusCare
                </Link>
                <Link
                  to="/register"
                  className="mobile-nav-item mobile-nav-item--highlight"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  Daftar Akun Baru
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  )
}
