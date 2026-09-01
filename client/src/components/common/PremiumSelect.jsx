import React, { useState, useRef, useEffect } from 'react';
import { ChevronDown, Check } from 'lucide-react';

export const PremiumSelect = ({
  label,
  value,
  options = [],
  onChange,
  icon: HeaderIcon,
  name,
  accentColor = 'cyan', // 'cyan' | 'purple'
  className = '',
  placeholder = 'Select option...'
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  const containerRef = useRef(null);
  const listboxRef = useRef(null);

  // Normalize options to objects { value, label, icon }
  const normalizedOptions = options.map((opt) => {
    if (typeof opt === 'string') {
      return { value: opt, label: opt };
    }
    return opt;
  });

  // Find currently selected option
  const selectedOption = normalizedOptions.find((opt) => opt.value === value) || normalizedOptions[0];

  // Close when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Keyboard navigation
  const handleKeyDown = (e) => {
    if (e.key === 'Escape') {
      setIsOpen(false);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (!isOpen) {
        setIsOpen(true);
        setHighlightedIndex(0);
      } else {
        setHighlightedIndex((prev) => (prev + 1) % normalizedOptions.length);
      }
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (!isOpen) {
        setIsOpen(true);
        setHighlightedIndex(normalizedOptions.length - 1);
      } else {
        setHighlightedIndex((prev) => (prev - 1 + normalizedOptions.length) % normalizedOptions.length);
      }
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      if (isOpen && highlightedIndex >= 0 && highlightedIndex < normalizedOptions.length) {
        handleSelect(normalizedOptions[highlightedIndex].value);
      } else {
        setIsOpen((prev) => !prev);
      }
    }
  };

  const handleSelect = (selectedValue) => {
    if (onChange) {
      onChange(selectedValue);
      onChange({ target: { name: name || '', value: selectedValue } });
    }
    setIsOpen(false);
  };

  const isPurple = accentColor === 'purple';
  const borderFocusColor = isPurple ? 'rgba(168, 85, 247, 0.6)' : 'rgba(0, 229, 255, 0.6)';
  const glowShadow = isPurple
    ? '0 0 0 2px rgba(168, 85, 247, 0.15), 0 0 20px rgba(168, 85, 247, 0.2)'
    : '0 0 0 2px rgba(0, 229, 255, 0.15), 0 0 20px rgba(0, 229, 255, 0.2)';
  const iconColor = isPurple ? '#A855F7' : '#00E5FF';

  return (
    <div
      ref={containerRef}
      className={`premium-select-container ${className}`}
      style={{
        position: 'relative',
        width: '100%',
        zIndex: isOpen ? 9999 : 'auto'
      }}
      onKeyDown={handleKeyDown}
    >
      {label && (
        <label
          style={{
            display: 'block',
            fontSize: '0.88rem',
            fontWeight: 600,
            color: '#CBD5E1',
            marginBottom: '8px'
          }}
        >
          {label}
        </label>
      )}

      {/* Select Control Trigger */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        style={{
          width: '100%',
          height: '48px',
          padding: '0 14px',
          background: 'rgba(10, 18, 35, 0.88)',
          backdropFilter: 'blur(16px)',
          WebkitBackdropFilter: 'blur(16px)',
          border: isOpen ? `1px solid ${borderFocusColor}` : '1px solid rgba(255, 255, 255, 0.14)',
          borderRadius: '12px',
          color: '#F8FAFC',
          fontSize: '0.92rem',
          fontWeight: 600,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          cursor: 'pointer',
          boxShadow: isOpen ? glowShadow : '0 4px 16px rgba(0, 0, 0, 0.25)',
          outline: 'none',
          transition: 'all 200ms cubic-bezier(0.4, 0, 0.2, 1)',
          position: 'relative'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', overflow: 'hidden' }}>
          {selectedOption?.icon ? (
            <selectedOption.icon size={18} style={{ color: iconColor, flexShrink: 0 }} />
          ) : HeaderIcon ? (
            <HeaderIcon size={18} style={{ color: iconColor, flexShrink: 0 }} />
          ) : null}

          <span style={{ textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}>
            {selectedOption ? selectedOption.label : placeholder}
          </span>
        </div>

        <ChevronDown
          size={18}
          style={{
            color: isOpen ? iconColor : '#94A3B8',
            transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)',
            transition: 'transform 200ms cubic-bezier(0.4, 0, 0.2, 1), color 200ms ease',
            flexShrink: 0
          }}
        />
      </button>

      {/* Custom Dropdown Panel */}
      {isOpen && (
        <ul
          ref={listboxRef}
          role="listbox"
          style={{
            position: 'absolute',
            top: 'calc(100% + 6px)',
            left: 0,
            width: '100%',
            maxHeight: '260px',
            overflowY: 'auto',
            background: 'rgba(7, 13, 26, 0.96)',
            backdropFilter: 'blur(20px)',
            WebkitBackdropFilter: 'blur(20px)',
            border: isPurple ? '1px solid rgba(168, 85, 247, 0.4)' : '1px solid rgba(0, 229, 255, 0.4)',
            borderRadius: '12px',
            boxShadow: '0 20px 50px rgba(0, 0, 0, 0.75), 0 0 20px rgba(0, 229, 255, 0.15)',
            padding: '6px',
            margin: 0,
            listStyle: 'none',
            zIndex: 9999,
            display: 'flex',
            flexDirection: 'column',
            gap: '5px',
            boxSizing: 'border-box',
            animation: 'selectPanelFadeIn 180ms cubic-bezier(0.4, 0, 0.2, 1) forwards'
          }}
        >
          {normalizedOptions.map((opt, idx) => {
            const isSelected = opt.value === value;
            const isHighlighted = idx === highlightedIndex;
            const OptIcon = opt.icon;

            return (
              <li
                key={opt.value}
                role="option"
                aria-selected={isSelected}
                onClick={() => handleSelect(opt.value)}
                onMouseEnter={() => setHighlightedIndex(idx)}
                style={{
                  height: '46px',
                  minHeight: '46px',
                  padding: '0 14px',
                  borderRadius: '8px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  cursor: 'pointer',
                  fontSize: '0.9rem',
                  fontWeight: isSelected ? 700 : 500,
                  color: isSelected ? '#FFFFFF' : '#CBD5E1',
                  background: isSelected
                    ? isPurple
                      ? 'linear-gradient(90deg, rgba(168, 85, 247, 0.8), rgba(124, 58, 237, 0.9))'
                      : 'linear-gradient(90deg, rgba(124, 58, 237, 0.75), rgba(0, 229, 255, 0.85))'
                    : isHighlighted
                    ? 'rgba(0, 229, 255, 0.12)'
                    : 'transparent',
                  border: isHighlighted && !isSelected ? '1px solid rgba(0, 229, 255, 0.25)' : '1px solid transparent',
                  boxShadow: isSelected ? '0 4px 12px rgba(0, 229, 255, 0.25)' : 'none',
                  transition: 'all 150ms ease',
                  boxSizing: 'border-box'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  {OptIcon && (
                    <OptIcon
                      size={16}
                      style={{
                        color: isSelected ? '#FFFFFF' : iconColor,
                        flexShrink: 0
                      }}
                    />
                  )}
                  <span>{opt.label}</span>
                </div>

                {isSelected && <Check size={16} style={{ color: '#FFFFFF', flexShrink: 0 }} />}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
};

export default PremiumSelect;
