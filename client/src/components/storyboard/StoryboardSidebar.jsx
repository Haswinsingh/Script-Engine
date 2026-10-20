import React from 'react';
import {
  LayoutGrid,
  Clapperboard,
  Focus,
  Users,
  MapPin,
  Package,
  Camera,
  FileText,
  Clock,
  Play,
  ChevronLeft,
  ChevronRight,
  X
} from 'lucide-react';

export const STORYBOARD_NAV_ITEMS = [
  { id: 'storyboard', label: 'Storyboard', icon: LayoutGrid, tooltip: 'Storyboard & Pages' },
  { id: 'scenes', label: 'Scenes', icon: Clapperboard, tooltip: 'Scene List & Management' },
  { id: 'shots', label: 'Shots', icon: Focus, tooltip: 'Shot List & Numbering' },
  { id: 'characters', label: 'Characters', icon: Users, tooltip: 'Characters in Storyboard' },
  { id: 'locations', label: 'Locations', icon: MapPin, tooltip: 'Locations & Environments' },
  { id: 'props', label: 'Props', icon: Package, tooltip: 'Props & Scene Assets' },
  { id: 'camera', label: 'Camera', icon: Camera, tooltip: 'Camera Framing & Lens' },
  { id: 'notes', label: 'Notes', icon: FileText, tooltip: 'Action, Dialogue & Notes' },
  { id: 'timeline', label: 'Timeline', icon: Clock, tooltip: 'Shot Sequence Timeline' },
  { id: 'preview', label: 'Preview', icon: Play, tooltip: 'Full Screen Animatic Preview' }
];

export const StoryboardSidebar = ({
  activeFunction = 'storyboard',
  onSelectFunction = () => {},
  isCollapsed = false,
  onToggleCollapse = () => {},
  onCloseMobile = () => {}
}) => {
  return (
    <div className={`sb-sidebar ${isCollapsed ? 'collapsed' : 'expanded'}`}>
      {/* Sidebar Header */}
      <div className="sb-sidebar-header">
        {!isCollapsed && (
          <div className="sb-sidebar-brand">
            <span className="sb-sidebar-title">STORYBOARD</span>
          </div>
        )}

        <div className="sb-sidebar-header-actions">
          {/* Collapse / Expand Toggle Button (Desktop) */}
          <button
            type="button"
            className="sb-sidebar-icon-btn sb-collapse-toggle-btn"
            onClick={onToggleCollapse}
            title={isCollapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
            aria-label={isCollapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
          >
            {isCollapsed ? <ChevronRight size={15} /> : <ChevronLeft size={15} />}
          </button>

          {/* Close Button (Mobile drawer only) */}
          <button
            type="button"
            className="sb-sidebar-icon-btn sb-mobile-close-btn"
            onClick={onCloseMobile}
            title="Close Sidebar"
            aria-label="Close Sidebar"
          >
            <X size={15} />
          </button>
        </div>
      </div>

      {/* Navigation Items List */}
      <nav className="sb-sidebar-nav" aria-label="Storyboard Tools">
        {STORYBOARD_NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeFunction === item.id;

          return (
            <button
              key={item.id}
              type="button"
              className={`sb-sidebar-item ${isActive ? 'active' : ''} ${item.id === 'preview' ? 'sb-item-preview' : ''}`}
              onClick={() => onSelectFunction(item.id)}
              data-tooltip={item.label}
              title={isCollapsed ? item.tooltip : undefined}
              aria-current={isActive ? 'page' : undefined}
            >
              <div className="sb-sidebar-item-icon-wrapper">
                <Icon size={17} className="sb-sidebar-item-icon" />
              </div>
              {!isCollapsed && (
                <span className="sb-sidebar-item-label">{item.label}</span>
              )}
              {isActive && !isCollapsed && (
                <span className="sb-sidebar-active-indicator" />
              )}
            </button>
          );
        })}
      </nav>

      {/* Sidebar Footer with Collapse State Prompt */}
      <div className="sb-sidebar-footer">
        <button
          type="button"
          className="sb-sidebar-footer-toggle-btn"
          onClick={onToggleCollapse}
          title={isCollapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
        >
          {isCollapsed ? (
            <ChevronRight size={15} />
          ) : (
            <>
              <ChevronLeft size={14} />
              <span>Collapse</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
};
