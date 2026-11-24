import React, { useState, useEffect, useLayoutEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  Palette,
  Sliders,
  Layout,
  Keyboard,
  Users,
  Shield,
  User,
  Bell,
  HardDrive,
  Globe,
  Cpu,
  ChevronRight
} from 'lucide-react';
import { useSidebar } from '../../context/SidebarContext';
import { useTheme } from '../../context/ThemeContext';

export const SETTINGS_MENU_ITEMS = [
  // SETTINGS
  { id: 'appearance', label: 'Appearance & Theme', icon: Palette, category: 'settings' },
  { id: 'editor', label: 'Editor Preferences', icon: Sliders, category: 'settings' },
  { id: 'workspace', label: 'Workspace', icon: Layout, category: 'settings' },
  { id: 'shortcuts', label: 'Shortcuts', icon: Keyboard, category: 'settings' },
  { id: 'collaboration', label: 'Collaboration', icon: Users, category: 'settings' },
  { id: 'security', label: 'Security', icon: Shield, category: 'settings' },
  { id: 'account', label: 'Account', icon: User, category: 'settings' },

  // PREFERENCES
  { id: 'notifications', label: 'Notifications', icon: Bell, category: 'preferences' },
  { id: 'storage', label: 'Storage', icon: HardDrive, category: 'preferences' },
  { id: 'language', label: 'Language & Region', icon: Globe, category: 'preferences' },
  { id: 'advanced', label: 'Advanced', icon: Cpu, category: 'preferences' }
];

export const FloatingSettingsMenu = ({ anchorRef, isOpen, onClose }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { isLight } = useTheme();
  const { activeSettingsTab, setActiveSettingsTab, closeMobileSidebar } = useSidebar();
  const menuRef = useRef(null);
  const [position, setPosition] = useState({
    top: 0,
    left: 0,
    isMobile: false,
    ready: false
  });

  // Calculate anchored position relative to the Settings trigger button
  const updatePosition = () => {
    if (!anchorRef?.current) return;
    const anchor = anchorRef.current.getBoundingClientRect();
    const isMobile = window.innerWidth <= 768;

    if (isMobile) {
      setPosition({
        top: 0,
        left: 0,
        isMobile: true,
        ready: true
      });
      return;
    }

    const popupWidth = 286;
    const menuEl = menuRef.current;
    const popupHeight = menuEl ? menuEl.offsetHeight : 520;

    // Anchor to the right of the sidebar Settings item with a 10px margin
    const left = Math.round(anchor.right + 10);

    // Align the bottom of the popup near the bottom of the Settings button
    let top = Math.round(anchor.bottom - popupHeight);

    // Keep within viewport boundaries (below navbar ~64px, and above bottom margin ~16px)
    const minTop = 68;
    const maxTop = window.innerHeight - popupHeight - 16;
    if (top < minTop) top = minTop;
    if (top > maxTop) top = Math.max(minTop, maxTop);

    setPosition({
      top,
      left,
      isMobile: false,
      ready: true
    });
  };

  useLayoutEffect(() => {
    if (isOpen) {
      updatePosition();
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;

    const handleResize = () => updatePosition();
    const handleScroll = () => updatePosition();

    // Close on click outside (excluding anchor button and menu itself)
    const handleClickOutside = (e) => {
      if (
        menuRef.current &&
        !menuRef.current.contains(e.target) &&
        anchorRef?.current &&
        !anchorRef.current.contains(e.target)
      ) {
        onClose();
      }
    };

    // Close on Escape key press
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('resize', handleResize);
    window.addEventListener('scroll', handleScroll, true);
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('touchstart', handleClickOutside);
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('scroll', handleScroll, true);
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('touchstart', handleClickOutside);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose, anchorRef]);

  if (!isOpen) return null;

  const currentTabFromUrl = location.pathname.startsWith('/settings/')
    ? location.pathname.split('/settings/')[1]?.toLowerCase()
    : null;
  const effectiveActiveTab = currentTabFromUrl || activeSettingsTab || 'appearance';

  const handleSelectItem = (item) => {
    setActiveSettingsTab(item.id);
    navigate(`/settings/${item.id}`);
    onClose();
    if (window.innerWidth <= 768 && closeMobileSidebar) {
      closeMobileSidebar();
    }
  };

  const settingsGroup = SETTINGS_MENU_ITEMS.filter((i) => i.category === 'settings');
  const preferencesGroup = SETTINGS_MENU_ITEMS.filter((i) => i.category === 'preferences');

  const content = (
    <div
      className={`floating-settings-overlay ${position.isMobile ? 'mobile-mode' : ''}`}
      onClick={(e) => {
        if (position.isMobile && e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        ref={menuRef}
        role="dialog"
        aria-label="Settings Navigation Menu"
        className={`floating-settings-popover ${isLight ? 'theme-light' : 'theme-dark'} ${position.ready ? 'ready' : 'measuring'}`}
        style={
          position.isMobile
            ? {}
            : {
                position: 'fixed',
                top: `${position.top}px`,
                left: `${position.left}px`,
                width: '286px',
                zIndex: 99999
              }
        }
      >
        {/* Header with Title */}
        <div className="floating-settings-header">
          <div className="floating-settings-title-row">
            <span className="floating-settings-heading">Settings</span>
            <span className="floating-settings-badge">ScriptEngine</span>
          </div>
        </div>

        {/* Scrollable Items List */}
        <div className="floating-settings-body">
          {/* Settings Section */}
          {settingsGroup.length > 0 && (
            <div className="floating-settings-section">
              <div className="floating-settings-section-title">SETTINGS</div>
              {settingsGroup.map((item) => {
                const Icon = item.icon;
                const isActive = effectiveActiveTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelectItem(item)}
                    className={`floating-settings-item ${isActive ? 'active' : ''}`}
                    title={item.label}
                  >
                    <span className="item-icon-wrapper">
                      <Icon size={16} />
                    </span>
                    <span className="item-label">{item.label}</span>
                    {isActive ? (
                      <span className="active-dot" title="Active Section" />
                    ) : (
                      <ChevronRight size={13} className="item-chevron" />
                    )}
                  </button>
                );
              })}
            </div>
          )}

          {/* Preferences Section */}
          {preferencesGroup.length > 0 && (
            <div className="floating-settings-section" style={{ marginTop: '8px' }}>
              <div className="floating-settings-section-title">PREFERENCES</div>
              {preferencesGroup.map((item) => {
                const Icon = item.icon;
                const isActive = effectiveActiveTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelectItem(item)}
                    className={`floating-settings-item ${isActive ? 'active' : ''}`}
                    title={item.label}
                  >
                    <span className="item-icon-wrapper">
                      <Icon size={16} />
                    </span>
                    <span className="item-label">{item.label}</span>
                    {isActive ? (
                      <span className="active-dot" title="Active Section" />
                    ) : (
                      <ChevronRight size={13} className="item-chevron" />
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="floating-settings-footer">
          <span className="footer-version">v2.5 Production</span>
          <span className="footer-status">
            <span className="status-indicator-dot" />
            Active
          </span>
        </div>
      </div>
    </div>
  );

  return createPortal(content, document.body);
};
