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

export const Sidebar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { isCollapsed, isMobileOpen, closeMobileSidebar, isEditorSidebarOpen } = useSidebar();
  const [hoveredPath, setHoveredPath] = useState(null);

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
          backgroundColor: '#070D18',
          borderRight: effectiveCollapsed ? 'none' : '1px solid rgba(255, 255, 255, 0.08)',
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
            padding: '0 16px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'flex-start',
            borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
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
              style={{ width: '28px', height: '28px', objectFit: 'contain', flexShrink: 0 }}
              onError={(e) => {
                e.target.src = '/src/assets/branding/script-engine-logo.png';
              }}
            />
            <span
              style={{
                fontFamily: 'Outfit, sans-serif',
                fontWeight: 800,
                fontSize: '1.1rem',
                letterSpacing: '0.04em',
                color: '#F8FAFC',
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
              height: '44px',
              borderRadius: '10px',
              border: 'none',
              background: 'linear-gradient(90deg, #7C3AED 0%, #3B82F6 50%, #00E5FF 100%)',
              color: '#FFFFFF',
              fontWeight: 700,
              fontSize: '0.88rem',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '10px',
              boxShadow: '0 4px 16px rgba(0, 229, 255, 0.25)',
              transition: 'all 200ms ease'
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
          <div className="sidebar-section-header">MAIN WORKSPACE</div>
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
                style={{
                  position: 'relative',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'flex-start',
                  height: '42px',
                  borderRadius: '10px',
                  padding: '0 14px',
                  marginBottom: '4px',
                  cursor: 'pointer',
                  backgroundColor: isActive
                    ? 'rgba(0, 229, 255, 0.12)'
                    : isHovered
                    ? 'rgba(255, 255, 255, 0.05)'
                    : 'transparent',
                  color: isActive ? '#00E5FF' : isHovered ? '#F8FAFC' : '#94A3B8',
                  fontWeight: isActive ? 600 : 500,
                  transition: 'background-color 150ms ease, color 150ms ease'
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

          {/* Tools & System Group */}
          <div className="sidebar-section-header" style={{ marginTop: '16px' }}>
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
                style={{
                  position: 'relative',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'flex-start',
                  height: '42px',
                  borderRadius: '10px',
                  padding: '0 14px',
                  marginBottom: '4px',
                  cursor: 'pointer',
                  backgroundColor: isActive
                    ? 'rgba(0, 229, 255, 0.12)'
                    : isHovered
                    ? 'rgba(255, 255, 255, 0.05)'
                    : 'transparent',
                  color: isActive ? '#00E5FF' : isHovered ? '#F8FAFC' : '#94A3B8',
                  fontWeight: isActive ? 600 : 500,
                  transition: 'background-color 150ms ease, color 150ms ease'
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

          {/* Account & Support Group */}
          <div className="sidebar-section-header" style={{ marginTop: '16px' }}>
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
                  borderRadius: '10px',
                  padding: '0 14px',
                  marginBottom: '4px',
                  cursor: 'pointer',
                  backgroundColor: isActive
                    ? 'rgba(0, 229, 255, 0.12)'
                    : isHovered
                    ? 'rgba(255, 255, 255, 0.05)'
                    : 'transparent',
                  color: isActive ? '#00E5FF' : isHovered ? '#F8FAFC' : '#94A3B8',
                  fontWeight: isActive ? 600 : 500,
                  transition: 'background-color 150ms ease, color 150ms ease'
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
            padding: '16px',
            borderTop: '1px solid rgba(255, 255, 255, 0.08)',
            flexShrink: 0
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
          <p style={{ fontSize: '0.75rem', color: '#94A3B8', marginTop: '4px' }}>
            Full-Stack AI Screenplay Engine Active.
          </p>
        </div>
      </aside>
    </>
  );
};
