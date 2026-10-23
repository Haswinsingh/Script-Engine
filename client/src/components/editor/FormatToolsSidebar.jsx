import React, { useState, useRef, useEffect } from 'react';
import {
  Clapperboard,
  Activity,
  User,
  MessageSquare,
  ArrowLeftRight,
  Camera,
  Type,
  AlertCircle,
  Menu,
  Flag,
  CheckCircle2,
  Music,
  Image as ImageIcon,
  Layers,
  Columns
} from 'lucide-react';
import { useHoverExpand } from '../../hooks/useHoverExpand';

export const TOOLS = [
  { id: 'scene', altId: 'heading', label: 'Scene', shortLabel: 'Scene', icon: Clapperboard, prefix: 'INT. LOCATION - DAY', color: '#6A31DE' },
  { id: 'action', label: 'Action', shortLabel: 'Action', icon: Activity, prefix: '', color: '#FFFFFF' },
  { id: 'character', label: 'Character', shortLabel: 'Character', icon: User, prefix: 'CHARACTER NAME', color: '#2ED8FD' },
  { id: 'parenthetical', label: 'Parentheses', shortLabel: 'Parent.', icon: null, customEmoji: '( )', prefix: '(parenthetical)', color: '#94A3B8' },
  { id: 'dialogue', label: 'Dialogue', shortLabel: 'Dialogue', icon: MessageSquare, prefix: 'Dialogue line here.', color: '#329EF2' },
  { id: 'transition', label: 'Transition', shortLabel: 'Transit.', icon: ArrowLeftRight, prefix: 'CUT TO:', color: '#6A31DE' },
  { id: 'shot', label: 'Shot', shortLabel: 'Shot', icon: Camera, prefix: 'CLOSE ON - ', color: '#FFFFFF' },
  { id: 'text', label: 'Text', shortLabel: 'Text', icon: Type, prefix: 'Text content', color: '#FFFFFF' },
  { id: 'note', label: 'Note', shortLabel: 'Note', icon: AlertCircle, prefix: '[[NOTE: ]]', color: '#FBBF24' },
  { id: 'outline', label: 'Outline', shortLabel: 'Outline', icon: Menu, prefix: '# OUTLINE BEAT', color: '#A78BFA' },
  { id: 'new_act', label: 'New Act', shortLabel: 'New Act', icon: Flag, prefix: 'ACT I', color: '#6A31DE' },
  { id: 'end_act', label: 'End Act', shortLabel: 'End Act', icon: CheckCircle2, prefix: 'END OF ACT I', color: '#94A3B8' },
  { id: 'lyrics', label: 'Lyrics', shortLabel: 'Lyrics', icon: Music, prefix: '♪ (singing) ♪', color: '#F0ABFC' },
  { id: 'image', label: 'Image', shortLabel: 'Image', icon: ImageIcon, prefix: '[CONCEPT IMAGE: ]', color: '#2ED8FD' },
  { id: 'sequence', label: 'Sequence', shortLabel: 'Sequence', icon: Layers, prefix: 'SEQUENCE 1 - MONTAGE', color: '#6A31DE' },
  { id: 'dual', label: 'Dual Dialogue', shortLabel: 'Dual', icon: Columns, prefix: '[DUAL DIALOGUE]', color: '#2ED8FD' }
];

const getToolGlowStyle = (color) => {
  if (color === '#6A31DE') {
    return { color: '#6A31DE', borderColor: '#6A31DE', backgroundColor: 'rgba(106, 49, 222, 0.18)', boxShadow: '0 0 14px rgba(106, 49, 222, 0.35)' };
  }
  if (color === '#FFFFFF') {
    return { color: '#FFFFFF', borderColor: 'rgba(255, 255, 255, 0.5)', backgroundColor: 'rgba(255, 255, 255, 0.12)', boxShadow: '0 0 14px rgba(255, 255, 255, 0.25)' };
  }
  if (color === '#2ED8FD') {
    return { color: '#2ED8FD', borderColor: '#2ED8FD', backgroundColor: 'rgba(46, 216, 253, 0.18)', boxShadow: '0 0 14px rgba(46, 216, 253, 0.35)' };
  }
  if (color === '#329EF2') {
    return { color: '#329EF2', borderColor: '#329EF2', backgroundColor: 'rgba(50, 158, 242, 0.18)', boxShadow: '0 0 14px rgba(50, 158, 242, 0.35)' };
  }
  return { color: color, borderColor: color, backgroundColor: 'rgba(0, 229, 255, 0.15)', boxShadow: '0 0 12px rgba(0, 229, 255, 0.25)' };
};

export const FormatToolsSidebar = ({ activeElementType, onSelectTool }) => {
  const {
    panelRef,
    isExpanded,
    isCollapsed,
    handleMouseEnter,
    handleMouseLeave,
    handleFocus,
    handleBlur,
    handleHeaderClick
  } = useHoverExpand({ debounceMs: 140 });

  const [hasScrollMore, setHasScrollMore] = useState(true);
  const scrollRef = useRef(null);

  const checkScrollPosition = () => {
    if (!scrollRef.current) return;
    const { scrollTop, scrollHeight, clientHeight } = scrollRef.current;
    setHasScrollMore(scrollTop < scrollHeight - clientHeight - 8);
  };

  useEffect(() => {
    checkScrollPosition();
    const el = scrollRef.current;
    if (el) {
      el.addEventListener('scroll', checkScrollPosition);
      window.addEventListener('resize', checkScrollPosition);
      return () => {
        el.removeEventListener('scroll', checkScrollPosition);
        window.removeEventListener('resize', checkScrollPosition);
      };
    }
  }, [isCollapsed]);

  const currentActiveType = activeElementType === 'heading' ? 'scene' : activeElementType;

  return (
    <aside
      ref={panelRef}
      className={`format-tools-sidebar ${isCollapsed ? 'collapsed' : 'expanded'}`}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onFocusCapture={handleFocus}
      onBlurCapture={handleBlur}
      aria-label="Format Tools"
    >
      {/* Fixed Sidebar Header without Arrow Toggle Button */}
      <div
        className="format-tools-header"
        onClick={handleHeaderClick}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            handleHeaderClick();
          }
        }}
        aria-expanded={isExpanded}
        aria-label="Format Tools"
      >
        <span className="format-tools-title" title="FORMAT TOOLS">
          FORMAT TOOLS
        </span>
      </div>

      {/* Scrollable Tool Items Container */}
      <div className="format-tools-scroll-area" ref={scrollRef}>
        <div className={isCollapsed ? 'tools-column-1col' : 'tools-grid-2col'}>
          {TOOLS.map((tool) => {
            const isSelected = currentActiveType === tool.id || currentActiveType === tool.altId;
            const IconComp = tool.icon;
            const activeStyle = isSelected ? getToolGlowStyle(tool.color) : {};

            return (
              <div key={tool.id} className="tool-tile-wrapper">
                <button
                  onClick={() => onSelectTool(tool.id, tool.prefix)}
                  className={`tool-tile ${isSelected ? 'active' : ''}`}
                  style={activeStyle}
                  title={tool.label}
                  aria-label={tool.label}
                >
                  <div className="tool-tile-icon" style={{ color: isSelected ? tool.color : undefined }}>
                    {IconComp ? <IconComp size={18} /> : <span>{tool.customEmoji}</span>}
                  </div>
                  {!isCollapsed && (
                    <span className="tool-tile-label" style={{ color: isSelected ? tool.color : undefined }}>
                      {tool.shortLabel}
                    </span>
                  )}
                </button>

                {/* Hover Tooltip when Collapsed */}
                {isCollapsed && (
                  <div className="collapsed-tool-tooltip">
                    {tool.label}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Bottom Scroll Fade Overlay Indicator */}
      {hasScrollMore && <div className="bottom-scroll-fade" pointerEvents="none" />}
    </aside>
  );
};
