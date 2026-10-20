import React, { useState, useRef, useEffect } from 'react';
import { ChevronDown, MapPin, Check } from 'lucide-react';

export const JumpToActDropdown = ({
  acts = [],
  selectedAct = '',
  onSelectAct
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [focusedIndex, setFocusedIndex] = useState(-1);
  const containerRef = useRef(null);

  // Close on click outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  // Keyboard navigation
  const handleKeyDown = (e) => {
    if (!isOpen) {
      if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowDown') {
        e.preventDefault();
        setIsOpen(true);
        setFocusedIndex(0);
      }
      return;
    }

    if (e.key === 'Escape') {
      e.preventDefault();
      setIsOpen(false);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setFocusedIndex((prev) => (prev < acts.length - 1 ? prev + 1 : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setFocusedIndex((prev) => (prev > 0 ? prev - 1 : acts.length - 1));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (focusedIndex >= 0 && focusedIndex < acts.length) {
        handleSelect(acts[focusedIndex].name);
      }
    }
  };

  const handleSelect = (actName) => {
    onSelectAct(actName);
    setIsOpen(false);
  };

  const currentActObj = acts.find((a) => a.name === selectedAct);
  const displayLabel = currentActObj ? currentActObj.name : 'Jump to Act...';

  return (
    <div
      className="jump-act-dropdown-container"
      ref={containerRef}
      onKeyDown={handleKeyDown}
    >
      <button
        type="button"
        className={`jump-act-trigger ${isOpen ? 'open' : ''} ${selectedAct ? 'has-selection' : ''}`}
        onClick={() => setIsOpen(!isOpen)}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        title="Jump directly to an Act in timeline"
      >
        <MapPin size={13} className="jump-act-icon" />
        <span className="jump-act-label">{displayLabel}</span>
        <ChevronDown size={13} className={`jump-act-chevron ${isOpen ? 'rotated' : ''}`} />
      </button>

      {isOpen && (
        <div className="jump-act-menu" role="listbox">
          <div className="jump-act-menu-header">
            <span>STORY STRUCTURE ACTS</span>
          </div>

          {acts.map((act, index) => {
            const isSelected = selectedAct === act.name;
            const isFocused = focusedIndex === index;
            const actColor = act.color || '#00D9FF';

            return (
              <div
                key={act.id || act.name || index}
                role="option"
                aria-selected={isSelected}
                className={`jump-act-item ${isSelected ? 'selected' : ''} ${isFocused ? 'focused' : ''}`}
                onClick={() => handleSelect(act.name)}
                onMouseEnter={() => setFocusedIndex(index)}
              >
                <div className="jump-act-item-left">
                  <span
                    className="jump-act-item-badge"
                    style={{
                      borderColor: actColor,
                      color: actColor,
                      backgroundColor: `${actColor}18`
                    }}
                  >
                    {act.name}
                  </span>
                  <span className="jump-act-item-title">
                    {act.title || 'Untitled Act'}
                  </span>
                </div>

                <div className="jump-act-item-right">
                  <span className="jump-act-item-pages">
                    p. {act.startPage}–{act.endPage}
                  </span>
                  {isSelected && <Check size={13} className="jump-act-check-icon" />}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
