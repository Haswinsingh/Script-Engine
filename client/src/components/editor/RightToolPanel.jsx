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
  Music,
  Image as ImageIcon,
  Layers,
  Columns,
  ChevronUp,
  ChevronDown
} from 'lucide-react';

export const TOOLS = [
  { id: 'heading', label: 'Scene', icon: '🎬', lucideIcon: Clapperboard, prefix: 'INT. LOCATION - DAY\n' },
  { id: 'action', label: 'Action', icon: '🏃', lucideIcon: Activity, prefix: '' },
  { id: 'character', label: 'Character', icon: '👤', lucideIcon: User, prefix: '\n\nCHARACTER NAME\n' },
  { id: 'parenthetical', label: 'Parenthetical', icon: '()', lucideIcon: null, prefix: '(parenthetical)\n' },
  { id: 'dialogue', label: 'Dialogue', icon: '💬', lucideIcon: MessageSquare, prefix: 'Dialogue line here.\n' },
  { id: 'transition', label: 'Transition', icon: '↔', lucideIcon: ArrowLeftRight, prefix: '\nCUT TO:\n' },
  { id: 'shot', label: 'Shot', icon: '🎥', lucideIcon: Camera, prefix: '\nANGLE ON - ' },
  { id: 'text', label: 'Text', icon: 'A', lucideIcon: Type, prefix: '\nText content\n' },
  { id: 'note', label: 'Note', icon: '!', lucideIcon: AlertCircle, prefix: '\n[[NOTE: ]] ' },
  { id: 'outline', label: 'Outline', icon: '☰', lucideIcon: Menu, prefix: '\n# OUTLINE BEAT\n' },
  { id: 'new_act', label: 'New Act', icon: '⚑', lucideIcon: Flag, prefix: '\n\nACT I\n' },
  { id: 'end_act', label: 'End Act', icon: '⚑', lucideIcon: Flag, prefix: '\n\nEND OF ACT I\n' },
  { id: 'lyrics', label: 'Lyrics', icon: '♪', lucideIcon: Music, prefix: '\n♪ (singing) ♪\n' },
  { id: 'image', label: 'Image', icon: '🖼', lucideIcon: ImageIcon, prefix: '\n[CONCEPT IMAGE: ]\n' },
  { id: 'sequence', label: 'Sequence', icon: '☷', lucideIcon: Layers, prefix: '\nSEQUENCE 1 - MONTAGE\n' },
  { id: 'dual', label: 'Dual', icon: '◉', lucideIcon: Columns, prefix: '\n[DUAL DIALOGUE]\n' }
];

export const RightToolPanel = ({ activeElementType, onSelectTool }) => {
  const scrollRef = useRef(null);
  const [canScrollUp, setCanScrollUp] = useState(false);
  const [canScrollDown, setCanScrollDown] = useState(true);

  const checkScroll = () => {
    if (!scrollRef.current) return;
    const { scrollTop, scrollHeight, clientHeight } = scrollRef.current;
    setCanScrollUp(scrollTop > 5);
    setCanScrollDown(scrollTop < scrollHeight - clientHeight - 5);
  };

  useEffect(() => {
    checkScroll();
    const el = scrollRef.current;
    if (el) {
      el.addEventListener('scroll', checkScroll);
      window.addEventListener('resize', checkScroll);
      return () => {
        el.removeEventListener('scroll', checkScroll);
        window.removeEventListener('resize', checkScroll);
      };
    }
  }, []);

  const scrollByAmount = (amount) => {
    if (scrollRef.current) {
      scrollRef.current.scrollBy({ top: amount, behavior: 'smooth' });
    }
  };

  return (
    <aside className="right-tool-panel-container">
      {/* Scroll Up Indicator */}
      {canScrollUp && (
        <button
          className="tool-scroll-indicator top"
          onClick={() => scrollByAmount(-100)}
          aria-label="Scroll tools up"
        >
          <ChevronUp size={14} />
        </button>
      )}

      {/* Main Scrollable Tool Menu */}
      <div className="right-tool-panel-scroll" ref={scrollRef}>
        <div className="tool-menu-header">
          <span>FORMAT TOOLS</span>
        </div>

        <div className="tool-menu-list">
          {TOOLS.map((tool) => {
            const isSelected = activeElementType === tool.id;
            return (
              <button
                key={tool.id}
                onClick={() => onSelectTool(tool.id, tool.prefix)}
                className={`tool-menu-item ${isSelected ? 'active' : ''}`}
                title={`Format as ${tool.label}`}
              >
                <span className="tool-item-icon" aria-hidden="true">
                  {tool.icon}
                </span>
                <span className="tool-item-label">{tool.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Scroll Down Indicator */}
      {canScrollDown && (
        <button
          className="tool-scroll-indicator bottom"
          onClick={() => scrollByAmount(100)}
          aria-label="Scroll tools down"
        >
          <ChevronDown size={14} />
        </button>
      )}
    </aside>
  );
};
