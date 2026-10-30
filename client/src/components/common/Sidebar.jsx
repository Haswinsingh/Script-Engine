import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  PlusCircle,
  Grid,
  Clock,
  FileText,
  Settings,
  Trash2,
  HelpCircle,
  User,
  Sparkles,
  Search
} from 'lucide-react';
import { useSidebar } from '../../context/SidebarContext';
import { useTheme } from '../../context/ThemeContext';

export const Sidebar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { isCollapsed, isMobileOpen, closeMobileSidebar, isEditorSidebarOpen } = useSidebar();
  const { isLight } = useTheme();
  const [hoveredPath, setHoveredPath] = useState(null);

  const getItemStyle = (isActive, isHovered) => ({
    position: 'relative',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'flex-start',
    height: '42px',
    borderRadius: '12px',
    padding: '0 14px',
    marginBottom: '5px',
    cursor: 'pointer',
    background: isActive
      ? (isLight ? 'linear-gradient(135deg, rgba(2, 132, 199, 0.12) 0%, rgba(241, 245, 249, 0.95) 100%)' : 'linear-gradient(90deg, rgba(0, 229, 255, 0.16) 0%, rgba(33, 150, 243, 0.12) 100%)')
      : isHovered
      ? (isLight ? 'rgba(15, 23, 42, 0.05)' : 'linear-gradient(145deg, rgba(255, 255, 255, 0.06) 0%, rgba(255, 255, 255, 0.02) 100%)')
      : 'transparent',
    border: isActive
      ? (isLight ? '1px solid rgba(2, 132, 199, 0.3)' : '1px solid rgba(0, 229, 255, 0.35)')
      : isHovered
      ? (isLight ? '1px solid rgba(15, 23, 42, 0.08)' : '1px solid rgba(255, 255, 255, 0.08)')
      : '1px solid transparent',
    boxShadow: isActive
      ? (isLight ? '0 4px 14px -2px rgba(2, 132, 199, 0.2), inset 0 1px 1px 0 rgba(255, 255, 255, 0.8)' : '0 4px 14px -2px rgba(0, 229, 255, 0.22), inset 0 1px 1px 0 rgba(255, 255, 255, 0.15), inset 0 -1px 2px 0 rgba(0, 0, 0, 0.3)')
      : isHovered
      ? (isLight ? '0 2px 8px rgba(15, 23, 42, 0.06)' : '0 2px 8px rgba(0, 0, 0, 0.2)')
      : 'none',
    color: isActive ? 'var(--color-cyan, #00E5FF)' : isHovered ? (isLight ? '#0F172A' : '#F8FAFC') : (isLight ? '#475569' : '#94A3B8'),
    fontWeight: isActive ? 600 : 500,
    transition: 'all 180ms ease'
  });

  const isEditorWorkspace = location.pathname.includes('/projects/') && !location.pathname.includes('/projects/create');
  const effectiveCollapsed = isEditorWorkspace ? !isEditorSidebarOpen : isCollapsed;

  const mainNav = [
    { label: 'Dashboard', path: '/dashboard', icon: Grid },
    { label: 'Recents', path: '/dashboard/recents', icon: Clock },
    { label: 'Templates', path: '/dashboard/templates', icon: FileText }
  ];

  const workspaceNav = [
    { label: 'Global Search', path: '/search', icon: Search },
    { label: 'Trash Bin', path: '/trash', icon: Trash2 }
  ];

  const accountNav = [
    { label: 'Settings', path: '/settings', icon: Settings },
    { label: 'Support & FAQ', path: '/support', icon: HelpCircle },
    { label: 'My Profile', path: '/profile', icon: User }
  ];

  const handleNav = (path) => {
    navigate(path);
    closeMobileSidebar();
  };

  useEffect(() => {
    if (isMobileOpen && window.innerWidth <= 768) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isMobileOpen]);

  return (
    <>
      {/* Mobile Backdrop Overlay */}
      {isMobileOpen && (
        <div
          onClick={closeMobileSidebar}
          className="sidebar-mobile-backdrop"
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.65)',
            backdropFilter: 'blur(4px)',
            zIndex: 90,
            transition: 'opacity 300ms ease'
          }}
        />
      )}

      {/* Main Studio Sidebar */}
      <aside
        className={`studio-sidebar ${effectiveCollapsed ? 'collapsed' : ''} ${isMobileOpen ? 'mobile-open' : ''}`}
        style={{
          width: effectiveCollapsed ? '0px' : '280px',
          minWidth: effectiveCollapsed ? '0px' : '280px',
          height: 'auto',
          minHeight: 0,
          background: isLight ? 'linear-gradient(180deg, #FFFFFF 0%, #F8FAFC 100%)' : 'linear-gradient(180deg, #090F1C 0%, #060B14 100%)',
          borderRight: effectiveCollapsed ? 'none' : (isLight ? '1px solid rgba(15, 23, 42, 0.08)' : '1px solid rgba(255, 255, 255, 0.08)'),
          boxShadow: effectiveCollapsed ? 'none' : (isLight ? '4px 0 20px -4px rgba(15, 23, 42, 0.05)' : '4px 0 24px -4px rgba(0, 0, 0, 0.5), inset -1px 0 0 rgba(255, 255, 255, 0.04)'),
          display: 'flex',
          flexDirection: 'column',
          transition: 'width 300ms cubic-bezier(0.4, 0, 0.2, 1), min-width 300ms cubic-bezier(0.4, 0, 0.2, 1), opacity 200ms ease',
          zIndex: 95,
          overflow: 'hidden',
          userSelect: 'none',
          opacity: effectiveCollapsed ? 0 : 1,
          pointerEvents: effectiveCollapsed ? 'none' : 'auto',
          flexShrink: 0
        }}
      >
        {/* Top Header Logo */}
        <div
          style={{
            height: '64px',
            padding: '0 18px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'flex-start',
            borderBottom: isLight ? '1px solid rgba(15, 23, 42, 0.08)' : '1px solid rgba(255, 255, 255, 0.07)',
            flexShrink: 0
          }}
        >
          <div
            onClick={() => handleNav('/dashboard')}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              cursor: 'pointer'
            }}
          >
            <img
              src="/script-engine-logo.png"
              alt="Script Engine Logo"
              style={{ width: '28px', height: '28px', objectFit: 'contain', flexShrink: 0, filter: 'drop-shadow(0 2px 8px rgba(0,229,255,0.3))' }}
              onError={(e) => {
                e.target.src = '/src/assets/branding/script-engine-logo.png';
              }}
            />
            <span
              style={{
                fontFamily: 'var(--font-heading)',
                fontWeight: 800,
                fontSize: '1.1rem',
                letterSpacing: '0.04em',
                color: isLight ? '#0F172A' : '#F8FAFC',
                whiteSpace: 'nowrap'
              }}
            >
              SCRIPT <span style={{ color: '#00E5FF' }}>ENGINE</span>
            </span>
          </div>
        </div>

        {/* New Project CTA Button */}
        <div style={{ padding: '16px 16px', flexShrink: 0, position: 'relative' }}>
          <button
            onClick={() => handleNav('/projects/create')}
            onMouseEnter={() => setHoveredPath('new-project')}
            onMouseLeave={() => setHoveredPath(null)}
            className="create-project-btn"
            style={{
              width: '100%',
              height: '46px',
              borderRadius: '12px',
              border: '1px solid rgba(255, 255, 255, 0.18)',
              background: 'linear-gradient(135deg, #00E5FF 0%, #2196FF 50%, #7C3AED 100%)',
              color: '#FFFFFF',
              fontWeight: 700,
              fontSize: '0.9rem',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '10px',
              boxShadow: hoveredPath === 'new-project'
                ? '0 12px 28px -4px rgba(0, 229, 255, 0.45), 0 4px 12px rgba(124, 58, 237, 0.3), inset 0 1px 1px 0 rgba(255, 255, 255, 0.55), inset 0 -2px 4px 0 rgba(0, 0, 0, 0.35)'
                : '0 6px 18px -4px rgba(0, 229, 255, 0.32), 0 2px 8px rgba(124, 58, 237, 0.2), inset 0 1px 1px 0 rgba(255, 255, 255, 0.45), inset 0 -2px 4px 0 rgba(0, 0, 0, 0.35)',
              transition: 'all 200ms cubic-bezier(0.4, 0, 0.2, 1)',
              transform: hoveredPath === 'new-project' ? 'translateY(-1px)' : 'none'
            }}
          >
            <PlusCircle size={18} />
            <span style={{ whiteSpace: 'nowrap' }}>New Project</span>
          </button>
        </div>

        {/* Navigation Section List */}
        <div
          className="sidebar-nav-list"
          style={{
            flex: 1,
            overflowY: 'auto',
            padding: '8px 12px'
          }}
        >
          {/* Main Workspace Group */}
          <div className="sidebar-section-header" style={{ fontSize: '0.72rem', letterSpacing: '0.08em', color: '#64748B', fontWeight: 700, padding: '0 8px', marginBottom: '8px' }}>MAIN WORKSPACE</div>
          {mainNav.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            const isHovered = hoveredPath === item.path;

            return (
              <div
                key={item.path}
                onClick={() => handleNav(item.path)}
                onMouseEnter={() => setHoveredPath(item.path)}
                onMouseLeave={() => setHoveredPath(null)}
                className={`sidebar-item ${isActive ? 'active' : ''}`}
                style={getItemStyle(isActive, isHovered)}
              >
                <Icon size={18} style={{ flexShrink: 0 }} />
                <span
                  style={{
                    marginLeft: '12px',
                    fontSize: '0.88rem',
                    whiteSpace: 'nowrap',
                    opacity: 1,
                    transition: 'opacity 200ms ease'
                  }}
                >
                  {item.label}
                </span>
              </div>
            );
          })}

          {/* Tools & System Group */}
          <div className="sidebar-section-header" style={{ marginTop: '16px', fontSize: '0.72rem', letterSpacing: '0.08em', color: '#64748B', fontWeight: 700, padding: '0 8px', marginBottom: '8px' }}>
            TOOLS & SYSTEM
          </div>
          {workspaceNav.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            const isHovered = hoveredPath === item.path;

            return (
              <div
                key={item.path}
                onClick={() => handleNav(item.path)}
                onMouseEnter={() => setHoveredPath(item.path)}
                onMouseLeave={() => setHoveredPath(null)}
                className={`sidebar-item ${isActive ? 'active' : ''}`}
                style={getItemStyle(isActive, isHovered)}
              >
                <Icon size={18} style={{ flexShrink: 0 }} />
                <span
                  style={{
                    marginLeft: '12px',
                    fontSize: '0.88rem',
                    whiteSpace: 'nowrap',
                    opacity: 1,
                    transition: 'opacity 200ms ease'
                  }}
                >
                  {item.label}
                </span>
              </div>
            );
          })}

          {/* Account & Support Group */}
          <div className="sidebar-section-header" style={{ marginTop: '16px', fontSize: '0.72rem', letterSpacing: '0.08em', color: '#64748B', fontWeight: 700, padding: '0 8px', marginBottom: '8px' }}>
            ACCOUNT & SUPPORT
          </div>
          {accountNav.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            const isHovered = hoveredPath === item.path;

            return (
              <div
                key={item.path}
                onClick={() => handleNav(item.path)}
                onMouseEnter={() => setHoveredPath(item.path)}
                onMouseLeave={() => setHoveredPath(null)}
                className={`sidebar-item ${isActive ? 'active' : ''}`}
                style={{
                  position: 'relative',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'flex-start',
                  height: '42px',
                  borderRadius: '12px',
                  padding: '0 14px',
                  marginBottom: '5px',
                  cursor: 'pointer',
                  background: isActive
                    ? 'linear-gradient(90deg, rgba(0, 229, 255, 0.16) 0%, rgba(33, 150, 243, 0.12) 100%)'
                    : isHovered
                    ? 'linear-gradient(145deg, rgba(255, 255, 255, 0.06) 0%, rgba(255, 255, 255, 0.02) 100%)'
                    : 'transparent',
                  border: isActive
                    ? '1px solid rgba(0, 229, 255, 0.35)'
                    : isHovered
                    ? '1px solid rgba(255, 255, 255, 0.08)'
                    : '1px solid transparent',
                  boxShadow: isActive
                    ? '0 4px 14px -2px rgba(0, 229, 255, 0.22), inset 0 1px 1px 0 rgba(255, 255, 255, 0.15), inset 0 -1px 2px 0 rgba(0, 0, 0, 0.3)'
                    : isHovered
                    ? '0 2px 8px rgba(0, 0, 0, 0.2)'
                    : 'none',
                  color: isActive ? '#00E5FF' : isHovered ? '#F8FAFC' : '#94A3B8',
                  fontWeight: isActive ? 600 : 500,
                  transition: 'all 180ms ease'
                }}
              >
                <Icon size={18} style={{ flexShrink: 0 }} />
                <span
                  style={{
                    marginLeft: '12px',
                    fontSize: '0.88rem',
                    whiteSpace: 'nowrap',
                    opacity: 1,
                    transition: 'opacity 200ms ease'
                  }}
                >
                  {item.label}
                </span>
              </div>
            );
          })}
        </div>

        {/* Footer Brand Card */}
        <div
          style={{
            padding: '14px 16px',
            borderTop: isLight ? '1px solid rgba(15, 23, 42, 0.08)' : '1px solid rgba(255, 255, 255, 0.07)',
            flexShrink: 0
          }}
        >
          <div
            style={{
              padding: '12px 14px',
              borderRadius: '14px',
              background: isLight ? 'linear-gradient(145deg, #FFFFFF 0%, #F1F5F9 100%)' : 'linear-gradient(145deg, rgba(16, 26, 48, 0.65) 0%, rgba(9, 15, 30, 0.85) 100%)',
              border: isLight ? '1px solid rgba(15, 23, 42, 0.08)' : '1px solid rgba(255, 255, 255, 0.08)',
              boxShadow: isLight ? '0 4px 14px rgba(15, 23, 42, 0.06)' : '0 4px 14px rgba(0, 0, 0, 0.35), inset 0 1px 1px 0 rgba(255, 255, 255, 0.1)'
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                color: '#00E5FF',
                fontWeight: 700,
                fontSize: '0.85rem'
              }}
            >
              <Sparkles size={16} />
              <span>SCRIPT ENGINE AI</span>
            </div>
            <p style={{ fontSize: '0.74rem', color: isLight ? '#475569' : '#94A3B8', marginTop: '4px', lineHeight: 1.4 }}>
              Full-Stack Screenplay Engine active.
            </p>
          </div>
        </div>
      </aside>
    </>
  );
};
