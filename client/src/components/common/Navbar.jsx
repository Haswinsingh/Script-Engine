import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useProject } from '../../context/ProjectContext';
import { api } from '../../services/api';
import {
  ChevronDown,
  Folder,
  Save,
  User,
  Bell,
  Search,
  LogOut,
  Settings,
  HelpCircle,
  Sparkles,
  Download,
  CheckCircle,
  AlertTriangle,
  Info,
  Sun,
  Moon
} from 'lucide-react';

import { useSidebar } from '../../context/SidebarContext';
import { useTheme } from '../../context/ThemeContext';
import { useSearch } from '../../context/SearchContext';

export const Navbar = ({ onReplayIntro, onToggleSidebar, onFeaturesClick }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuth();
  const { activeProject, saveStatus } = useProject();
  const { isCollapsed, toggleSidebar, isEditorSidebarOpen, toggleEditorSidebar, isMobileOpen } = useSidebar();
  const { theme, toggleTheme, resolvedTheme, isLight } = useTheme();
  const { openGlobalSearch } = useSearch();
  const [showProfileMenu, setShowProfileMenu] = useState(false);

  const isEditorPage = location.pathname.includes('/editor');
  const isEditorWorkspace = location.pathname.includes('/projects/') && !location.pathname.includes('/projects/create');
  const isPublicNavPage = location.pathname === '/' || location.pathname === '/features';

  const handleToggle = onToggleSidebar || (isEditorWorkspace ? toggleEditorSidebar : toggleSidebar);
  const effectiveCollapsed = isEditorWorkspace ? !isEditorSidebarOpen : isCollapsed;

  const [isMobileView, setIsMobileView] = useState(window.innerWidth <= 768);

  useEffect(() => {
    const handleResize = () => setIsMobileView(window.innerWidth <= 768);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const isSidebarOpen = isMobileView ? isMobileOpen : !effectiveCollapsed;

  const [showNotifMenu, setShowNotifMenu] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const notifMenuRef = useRef(null);

  const fetchNotifs = async () => {
    if (!user) return;
    try {
      const data = await api.get('/notifications');
      setNotifications(data.notifications || []);
    } catch (err) {}
  };

  useEffect(() => {
    fetchNotifs();
  }, [user]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (notifMenuRef.current && !notifMenuRef.current.contains(event.target)) {
        setShowNotifMenu(false);
      }
    };
    const handleEscape = (e) => {
      if (e.key === 'Escape') setShowNotifMenu(false);
    };

    if (showNotifMenu) {
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('keydown', handleEscape);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [showNotifMenu]);

  useEffect(() => {
    setShowNotifMenu(false);
  }, [location.pathname]);

  const handleMarkAllRead = async (e) => {
    e.stopPropagation();
    try {
      await api.put('/notifications/read-all');
      fetchNotifs();
    } catch (err) {}
  };

  const handleNotifClick = async (n) => {
    if (!n.isRead && !n.read) {
      try {
        await api.put(`/notifications/${n._id || n.id}/read`);
        fetchNotifs();
      } catch (err) {}
    }
    setShowNotifMenu(false);
    if (n.action && typeof n.action === 'string' && n.action.toLowerCase().includes('project')) {
      navigate('/dashboard'); // simple fallback if no ID available
    }
  };

  const getRelativeTime = (dateString) => {
    if (!dateString) return '';
    const diffMs = new Date() - new Date(dateString);
    const diffMins = Math.floor(diffMs / 60000);
    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins} min ago`;
    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
    const diffDays = Math.floor(diffHours / 24);
    if (diffDays === 1) return 'Yesterday';
    return `${diffDays} days ago`;
  };

  const getIcon = (type, category, title = '') => {
    const t = (type || category || title).toLowerCase();
    if (t.includes('ai') || t.includes('synopsis') || t.includes('generate')) return <Sparkles size={16} />;
    if (t.includes('project') || t.includes('script') || t.includes('folder')) return <Folder size={16} />;
    if (t.includes('export') || t.includes('pdf') || t.includes('download')) return <Download size={16} />;
    if (t.includes('save') || t.includes('success')) return <CheckCircle size={16} />;
    if (t.includes('fail') || t.includes('error')) return <AlertTriangle size={16} />;
    return <Info size={16} />;
  };

  const unreadCount = notifications.filter(n => !n.isRead && !n.read).length;

  return (
    <nav className="studio-navbar">
      {/* Left: Logo & Brand Name */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
        {handleToggle && !isPublicNavPage && (
          <button
            className={`animated-hamburger-btn ${isSidebarOpen ? 'open' : ''}`}
            onClick={handleToggle}
            aria-label={isSidebarOpen ? 'Close navigation' : 'Open navigation'}
            aria-expanded={isSidebarOpen}
            title={isSidebarOpen ? 'Close Sidebar Menu' : 'Open Sidebar Menu'}
          >
            <span className="hamburger-line line-1" />
            <span className="hamburger-line line-2" />
            <span className="hamburger-line line-3" />
          </button>
        )}

        <div
          className="brand-badge"
          onClick={() => navigate(user ? '/dashboard' : '/')}
          title="Script Engine"
        >
          <img
            src="/script-engine-logo.png"
            alt="Script Engine Logo"
            className="badge-logo-mark"
            onError={(e) => {
              e.target.src = '/src/assets/branding/script-engine-logo.png';
            }}
          />
          <div className="badge-text" style={{ fontFamily: 'var(--font-heading)', fontWeight: 800, fontSize: '1.25rem', letterSpacing: '0.04em' }}>
            SCRIPT <span style={{ color: '#00E5FF' }}>ENGINE</span>
          </div>
        </div>
      </div>

      {/* Center Navigation Links */}
      {isPublicNavPage ? (
        <div className="nav-links-center">
          <span
            className={`nav-link-item ${location.pathname === '/features' ? 'active' : ''}`}
            onClick={() => {
              if (onFeaturesClick) {
                onFeaturesClick();
              } else {
                navigate('/features');
              }
            }}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                navigate('/features');
              }
            }}
          >
            Features <ChevronDown size={14} style={{ display: 'inline', marginLeft: 2 }} />
          </span>
          <span onClick={() => navigate('/dashboard/templates')} className="nav-link-item">
            Templates
          </span>
          <a
            href="#about"
            className="nav-link-item"
            onClick={(e) => {
              e.preventDefault();
              window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' });
            }}
          >
            About
          </a>
        </div>
      ) : activeProject && isEditorPage ? (
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, minWidth: 0, overflow: 'hidden' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.85rem', color: '#94A3B8', minWidth: 0, overflow: 'hidden' }}>
            <Folder size={16} color="#00E5FF" style={{ flexShrink: 0 }} />
            <span style={{ fontWeight: 600, color: '#F8FAFC', maxWidth: 220, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{activeProject.title}</span>
          </div>
          <span
            className="glass-pill"
            style={{
              padding: '4px 12px',
              fontSize: '0.75rem',
              color: saveStatus === 'Saving...' ? '#F59E0B' : '#10B981',
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              flexShrink: 0
            }}
          >
            <Save size={12} /> {saveStatus === 'Saving...' ? 'Saving to Cloud...' : 'Autosaved'}
          </span>
        </div>
      ) : null}

      {/* Right Controls */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        {/* Quick Theme Toggle */}
        <button
          onClick={toggleTheme}
          className="control-btn theme-toggle-btn"
          title={`Switch to ${resolvedTheme === 'dark' ? 'Light' : 'Dark'} Mode (current: ${theme})`}
          aria-label="Toggle theme appearance"
          style={{ width: 36, height: 36, padding: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
        >
          {resolvedTheme === 'dark' ? (
            <Sun size={15} color="#FBBF24" className="theme-toggle-icon" />
          ) : (
            <Moon size={15} color="#38BDF8" className="theme-toggle-icon" />
          )}
        </button>

        {isPublicNavPage || !user ? (
          /* Landing page view: Search and Notifications replaced with Login and Sign Up buttons */
          <>
            <button
              onClick={() => navigate('/login')}
              className="nav-btn-login"
            >
              Login
            </button>
            <button
              onClick={() => navigate('/signup')}
              className="nav-btn-signup"
            >
              Sign Up
            </button>
          </>
        ) : (
          /* Workspace / Dashboard view: Search, Notifications bell, and Profile Avatar */
          <>
            <button
              onClick={() => (openGlobalSearch ? openGlobalSearch() : navigate('/search'))}
              className="control-btn"
              title="Global Script Discovery (Ctrl + K)"
              aria-label="Global Script Discovery"
            >
              <Search size={14} />
            </button>

            {/* Notifications Dropdown */}
            <div style={{ position: 'relative' }} ref={notifMenuRef}>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setShowNotifMenu(!showNotifMenu);
                }}
                className="control-btn"
                title="Notifications"
                style={{ padding: 8, position: 'relative' }}
              >
                <Bell size={16} />
                {unreadCount > 0 && (
                  <span style={{
                    position: 'absolute', top: 4, right: 6, width: 8, height: 8,
                    background: '#2ed8fd', borderRadius: '50%', boxShadow: '0 0 6px rgba(46, 216, 253, 0.6)'
                  }} />
                )}
              </button>

              {showNotifMenu && (
                <div className="notif-dropdown-panel">
                  <div style={{ padding: '16px', borderBottom: '1px solid rgba(255,255,255,0.08)', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <div>
                      <div style={{ fontWeight: 600, color: '#F8FAFC', fontSize: '0.95rem' }}>Notifications</div>
                      <div style={{ fontSize: '0.75rem', color: '#64748B', marginTop: 2 }}>Updates and activity</div>
                    </div>
                    <button 
                      onClick={handleMarkAllRead} 
                      style={{ background: 'transparent', border: 'none', color: '#2ed8fd', fontSize: '0.75rem', fontWeight: 600, cursor: 'pointer' }}
                    >
                      Mark all read
                    </button>
                  </div>
                  
                  <div style={{ maxHeight: '420px', overflowY: 'auto' }}>
                    {notifications.length === 0 ? (
                      <div style={{ padding: '40px 16px', textAlign: 'center', color: '#64748b' }}>
                        <div style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: 40, height: 40, borderRadius: '50%', background: 'rgba(255,255,255,0.03)', marginBottom: 12 }}>
                          <CheckCircle size={20} color="#94A3B8" />
                        </div>
                        <div style={{ fontSize: '0.95rem', fontWeight: 600, color: '#F8FAFC' }}>All caught up!</div>
                        <div style={{ fontSize: '0.8rem', marginTop: 4 }}>No new notifications here.</div>
                      </div>
                    ) : (
                      notifications.map((n) => (
                        <div 
                          key={n._id || n.id} 
                          className={`notif-dropdown-item ${!n.isRead && !n.read ? 'unread' : ''}`}
                          onClick={() => handleNotifClick(n)}
                        >
                          {(!n.isRead && !n.read) ? (
                            <div className="notif-unread-dot" style={{ marginTop: 4 }} />
                          ) : (
                            <div style={{ width: 8, flexShrink: 0 }} />
                          )}
                          <div className="notif-icon-wrapper" style={{ marginTop: 0 }}>
                            {getIcon(n.type, n.category, n.title)}
                          </div>
                          <div style={{ flex: 1, minWidth: 0 }}>
                            <div style={{ color: (!n.isRead && !n.read) ? '#F8FAFC' : '#cbd5e1', fontSize: '0.85rem', fontWeight: 600 }}>{n.title}</div>
                            <div style={{ color: '#94a3b8', fontSize: '0.75rem', marginTop: 2, lineHeight: 1.3 }}>{n.message}</div>
                            <div style={{ color: '#64748b', fontSize: '0.7rem', marginTop: 6 }}>{getRelativeTime(n.createdAt || n.timestamp)}</div>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                  
                  <div 
                    onClick={() => {
                      setShowNotifMenu(false);
                      navigate('/notifications');
                    }}
                    style={{ padding: '12px', borderTop: '1px solid rgba(255,255,255,0.08)', textAlign: 'center', color: '#94A3B8', fontSize: '0.8rem', cursor: 'pointer', transition: 'color 0.2s', fontWeight: 600 }}
                    onMouseOver={(e) => e.currentTarget.style.color = '#F8FAFC'}
                    onMouseOut={(e) => e.currentTarget.style.color = '#94A3B8'}
                  >
                    View all notifications &rarr;
                  </div>
                </div>
              )}
            </div>

            {/* Profile Menu Dropdown */}
            <div style={{ position: 'relative' }}>
              <div
                onClick={() => setShowProfileMenu(!showProfileMenu)}
                className="clay-pill"
                style={{
                  width: 38,
                  height: 38,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                  overflow: 'hidden',
                  borderRadius: '50%',
                  background: 'linear-gradient(145deg, rgba(16, 26, 48, 0.9) 0%, rgba(9, 15, 30, 0.95) 100%)',
                  border: '1.5px solid rgba(0, 229, 255, 0.45)',
                  boxShadow: '0 4px 12px rgba(0, 229, 255, 0.2), inset 0 1px 1px 0 rgba(255, 255, 255, 0.25)',
                  transition: 'all 200ms ease'
                }}
                title={user ? user.name : 'Account Menu'}
              >
                {user && user.avatar ? (
                  <img src={user.avatar} alt={user.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                ) : (
                  <User size={18} color="#00E5FF" />
                )}
              </div>

              {showProfileMenu && (
                <div
                  className="clay-card profile-dropdown-panel"
                  style={{
                    position: 'absolute',
                    top: 50,
                    right: 0,
                    width: 230,
                    padding: '8px 0',
                    zIndex: 200,
                    background: 'linear-gradient(145deg, rgba(16, 26, 48, 0.96) 0%, rgba(9, 15, 30, 0.98) 100%)',
                    borderRadius: '16px',
                    border: '1px solid rgba(255, 255, 255, 0.09)',
                    boxShadow: '0 20px 48px -10px rgba(0, 0, 0, 0.75), 0 0 0 1px rgba(255, 255, 255, 0.08), inset 0 1px 1px 0 rgba(255, 255, 255, 0.15), inset 0 -2px 4px rgba(0,0,0,0.4)',
                    backdropFilter: 'blur(20px)'
                  }}
                >
                  <div style={{ padding: '12px 16px', borderBottom: '1px solid rgba(255,255,255,0.07)' }}>
                    <div style={{ fontWeight: 700, fontSize: '0.9rem', color: '#F8FAFC' }}>{user ? user.name : 'User'}</div>
                    <div style={{ fontSize: '0.75rem', color: '#64748B' }}>{user ? user.email : ''}</div>
                  </div>
                  <button
                    onClick={() => {
                      setShowProfileMenu(false);
                      navigate('/profile');
                    }}
                    className="dropdown-item"
                  >
                    <User size={14} /> My Profile
                  </button>
                  <button
                    onClick={() => {
                      setShowProfileMenu(false);
                      navigate('/settings');
                    }}
                    className="dropdown-item"
                  >
                    <Settings size={14} /> Settings
                  </button>
                  <button
                    onClick={() => {
                      setShowProfileMenu(false);
                      navigate('/support');
                    }}
                    className="dropdown-item"
                  >
                    <HelpCircle size={14} /> Support & FAQ
                  </button>
                  <div style={{ borderTop: '1px solid rgba(255,255,255,0.07)', margin: '4px 0' }} />
                  <button
                    onClick={() => {
                      setShowProfileMenu(false);
                      logout();
                      navigate('/login');
                    }}
                    className="dropdown-item text-danger"
                  >
                    <LogOut size={14} /> Sign Out
                  </button>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </nav>
  );
};
