import React, { useState, useRef, useEffect, useCallback, useId } from 'react';
import ReactDOM from 'react-dom';
import { ChevronDown, Check } from 'lucide-react';

/**
 * PremiumSelect / GlassSelect / AppSelect
 * Global Premium Glassmorphic & Neumorphic Dropdown System for Script Engine.
 * 
 * Features:
 * - Theme-aware (Dark / Light / System Default).
 * - React Portal positioning to prevent clipping in overflow: hidden / auto parents.
 * - Viewport collision detection (opens upwards when bottom clearance is tight).
 * - Keyboard navigation (Arrow keys, Enter, Space, Escape, Tab, Type-ahead search).
 * - Screen reader accessible with full WAI-ARIA combobox pattern.
 * - Dual handler compatibility: supports both `onChange(value)` and `onChange(syntheticEvent)` where `e.target.value` is defined.
 * - Supports both `options={[...]}` array and standard `<option>` children.
 */
export const PremiumSelect = ({
  label,
  value,
  defaultValue,
  options = [],
  children,
  onChange,
  onSelect,
  onValueChange,
  name,
  icon: HeaderIcon,
  accentColor = 'cyan', // 'cyan' | 'purple' | 'blue'
  size = 'md', // 'sm' | 'md' | 'lg'
  variant = 'glass', // 'glass' | 'solid'
  className = '',
  placeholder = 'Select option...',
  disabled = false,
  required = false,
  error = false,
  usePortal = true,
  maxHeight = 280,
  style = {},
  triggerStyle = {},
  menuStyle = {},
  minWidth
}) => {
  const [internalValue, setInternalValue] = useState(defaultValue !== undefined ? defaultValue : '');
  const currentValue = value !== undefined ? value : internalValue;

  const [isOpen, setIsOpen] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  const [menuCoords, setMenuCoords] = useState({ top: 0, left: 0, width: 0, openUp: false });

  const containerRef = useRef(null);
  const triggerRef = useRef(null);
  const listboxRef = useRef(null);
  const typeaheadTimerRef = useRef(null);
  const typeaheadStringRef = useRef('');

  const listboxId = useId();

  // Normalize options: extract from children if passed as <option>, or use options prop
  const normalizedOptions = React.useMemo(() => {
    let rawOptions = options;
    if ((!rawOptions || rawOptions.length === 0) && children) {
      rawOptions = React.Children.toArray(children)
        .filter((child) => child && child.type === 'option')
        .map((child) => ({
          value: child.props.value !== undefined ? child.props.value : child.props.children,
          label: child.props.children,
          disabled: child.props.disabled,
          icon: child.props.icon
        }));
    }

    if (!rawOptions || !Array.isArray(rawOptions)) return [];

    return rawOptions.map((opt) => {
      if (typeof opt === 'string' || typeof opt === 'number') {
        return { value: opt, label: String(opt) };
      }
      return {
        value: opt.value !== undefined ? opt.value : opt.label,
        label: opt.label !== undefined ? opt.label : String(opt.value),
        icon: opt.icon,
        disabled: Boolean(opt.disabled),
        badge: opt.badge,
        description: opt.description
      };
    });
  }, [options, children]);

  // Find currently selected option
  const selectedOption = normalizedOptions.find((opt) => String(opt.value) === String(currentValue)) || null;

  // Calculate menu positioning relative to trigger button
  const updateMenuPosition = useCallback(() => {
    if (!triggerRef.current) return;
    const rect = triggerRef.current.getBoundingClientRect();
    const spaceBelow = window.innerHeight - rect.bottom;
    const spaceAbove = rect.top;
    const estimatedHeight = Math.min(maxHeight, normalizedOptions.length * 44 + 16);

    const openUp = spaceBelow < estimatedHeight && spaceAbove > spaceBelow;
    const calculatedWidth = Math.max(rect.width, minWidth || 0);

    // Clamp horizontal placement inside screen viewport
    let left = rect.left;
    if (left + calculatedWidth > window.innerWidth - 12) {
      left = Math.max(12, window.innerWidth - calculatedWidth - 12);
    }

    setMenuCoords({
      top: openUp ? rect.top - 6 : rect.bottom + 6,
      bottom: openUp ? window.innerHeight - rect.top + 6 : undefined,
      left,
      width: calculatedWidth,
      openUp
    });
  }, [maxHeight, normalizedOptions.length, minWidth]);

  // When opening, compute position and focus highlighted index
  useEffect(() => {
    if (isOpen) {
      updateMenuPosition();
      const currentIdx = normalizedOptions.findIndex((opt) => String(opt.value) === String(currentValue));
      setHighlightedIndex(currentIdx >= 0 ? currentIdx : 0);

      const handleScrollOrResize = () => {
        updateMenuPosition();
      };

      window.addEventListener('scroll', handleScrollOrResize, true);
      window.addEventListener('resize', handleScrollOrResize);
      return () => {
        window.removeEventListener('scroll', handleScrollOrResize, true);
        window.removeEventListener('resize', handleScrollOrResize);
      };
    }
  }, [isOpen, currentValue, normalizedOptions, updateMenuPosition]);

  // Click outside to dismiss
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (!isOpen) return;
      const clickedInContainer = containerRef.current && containerRef.current.contains(e.target);
      const clickedInMenu = listboxRef.current && listboxRef.current.contains(e.target);

      if (!clickedInContainer && !clickedInMenu) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside, true);
    document.addEventListener('touchstart', handleClickOutside, true);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside, true);
      document.removeEventListener('touchstart', handleClickOutside, true);
    };
  }, [isOpen]);

  // Selection dispatch with 100% universal handler support
  const handleSelect = (selectedValue) => {
    if (disabled) return;
    const option = normalizedOptions.find((opt) => String(opt.value) === String(selectedValue));
    if (option && option.disabled) return;

    if (value === undefined) {
      setInternalValue(selectedValue);
    }

    // Build synthetic event for compatibility with (e) => setVal(e.target.value)
    const syntheticEvent = {
      target: { name: name || '', value: selectedValue },
      currentTarget: { name: name || '', value: selectedValue },
      value: selectedValue,
      toString: () => String(selectedValue),
      valueOf: () => selectedValue
    };

    if (onSelect) onSelect(selectedValue, syntheticEvent);
    if (onValueChange) onValueChange(selectedValue);
    if (onChange) {
      // Handles both onChange(selectedValue) and onChange(e)
      onChange(syntheticEvent, selectedValue);
    }

    setIsOpen(false);
    triggerRef.current?.focus();
  };

  // Keyboard navigation
  const handleKeyDown = (e) => {
    if (disabled) return;

    if (!isOpen) {
      if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(e.key)) {
        e.preventDefault();
        setIsOpen(true);
      }
      return;
    }

    if (e.key === 'Escape') {
      e.preventDefault();
      setIsOpen(false);
      triggerRef.current?.focus();
      return;
    }

    if (e.key === 'Tab') {
      setIsOpen(false);
      return;
    }

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setHighlightedIndex((prev) => {
        let next = prev + 1;
        while (next < normalizedOptions.length && normalizedOptions[next].disabled) {
          next++;
        }
        return next < normalizedOptions.length ? next : prev;
      });
      return;
    }

    if (e.key === 'ArrowUp') {
      e.preventDefault();
      setHighlightedIndex((prev) => {
        let next = prev - 1;
        while (next >= 0 && normalizedOptions[next].disabled) {
          next--;
        }
        return next >= 0 ? next : prev;
      });
      return;
    }

    if (e.key === 'Home') {
      e.preventDefault();
      const firstEnabled = normalizedOptions.findIndex((o) => !o.disabled);
      if (firstEnabled >= 0) setHighlightedIndex(firstEnabled);
      return;
    }

    if (e.key === 'End') {
      e.preventDefault();
      for (let i = normalizedOptions.length - 1; i >= 0; i--) {
        if (!normalizedOptions[i].disabled) {
          setHighlightedIndex(i);
          break;
        }
      }
      return;
    }

    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      if (highlightedIndex >= 0 && highlightedIndex < normalizedOptions.length) {
        handleSelect(normalizedOptions[highlightedIndex].value);
      }
      return;
    }

    // Typeahead support (typing letters jumps to matching option)
    if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
      clearTimeout(typeaheadTimerRef.current);
      typeaheadStringRef.current += e.key.toLowerCase();
      typeaheadTimerRef.current = setTimeout(() => {
        typeaheadStringRef.current = '';
      }, 500);

      const matchIdx = normalizedOptions.findIndex((opt) =>
        !opt.disabled && opt.label.toLowerCase().startsWith(typeaheadStringRef.current)
      );
      if (matchIdx >= 0) {
        setHighlightedIndex(matchIdx);
      }
    }
  };

  // Dimensions based on size prop
  const isSm = size === 'sm';
  const isLg = size === 'lg';
  const controlHeight = isSm ? '36px' : isLg ? '52px' : '44px';
  const controlFontSize = isSm ? '0.82rem' : isLg ? '0.98rem' : '0.88rem';
  const controlPadding = isSm ? '0 10px' : '0 14px';

  // Accent and focus halo
  const isPurple = accentColor === 'purple';
  const isBlue = accentColor === 'blue';
  const activeAccentColor = isPurple ? '#A855F7' : isBlue ? '#3B82F6' : 'var(--color-cyan, #00E5FF)';
  const activeAccentGlow = isPurple
    ? 'rgba(168, 85, 247, 0.28)'
    : isBlue
    ? 'rgba(59, 130, 246, 0.28)'
    : 'var(--color-cyan-glow, rgba(0, 229, 255, 0.25))';

  // Dropdown Menu Panel JSX
  const menuContent = (
    <ul
      ref={listboxRef}
      id={listboxId}
      role="listbox"
      aria-label={label || placeholder}
      className="glass-dropdown-menu"
      style={{
        position: usePortal ? 'fixed' : 'absolute',
        top: usePortal ? (menuCoords.openUp ? undefined : `${menuCoords.top}px`) : menuCoords.openUp ? 'auto' : 'calc(100% + 6px)',
        bottom: usePortal ? (menuCoords.openUp ? `${menuCoords.bottom}px` : undefined) : menuCoords.openUp ? 'calc(100% + 6px)' : 'auto',
        left: usePortal ? `${menuCoords.left}px` : 0,
        width: usePortal ? `${menuCoords.width}px` : '100%',
        minWidth: minWidth ? `${minWidth}px` : undefined,
        maxHeight: `${maxHeight}px`,
        overflowY: 'auto',
        background: 'var(--glass-bg, rgba(16, 26, 48, 0.94))',
        backdropFilter: 'var(--glass-backdrop-blur, blur(20px))',
        WebkitBackdropFilter: 'var(--glass-backdrop-blur, blur(20px))',
        border: `1px solid ${isOpen ? activeAccentColor : 'var(--glass-border, rgba(255, 255, 255, 0.12))'}`,
        borderRadius: '16px',
        boxShadow: '0 20px 48px -8px rgba(0, 0, 0, 0.65), 0 0 0 1px rgba(255, 255, 255, 0.08)',
        padding: '6px',
        margin: 0,
        listStyle: 'none',
        zIndex: 99999,
        display: 'flex',
        flexDirection: 'column',
        gap: '4px',
        boxSizing: 'border-box',
        animation: 'selectPanelFadeIn 160ms cubic-bezier(0.4, 0, 0.2, 1) forwards',
        outline: 'none',
        ...menuStyle
      }}
    >
      {normalizedOptions.length === 0 ? (
        <li style={{ padding: '12px', fontSize: '0.85rem', color: 'var(--text-dim, #64748B)', textAlign: 'center' }}>
          No options available
        </li>
      ) : (
        normalizedOptions.map((opt, idx) => {
          const isSelected = String(opt.value) === String(currentValue);
          const isHighlighted = idx === highlightedIndex;
          const OptIcon = opt.icon;

          return (
            <li
              key={`${opt.value}-${idx}`}
              role="option"
              aria-selected={isSelected}
              aria-disabled={opt.disabled}
              onClick={() => !opt.disabled && handleSelect(opt.value)}
              onMouseEnter={() => !opt.disabled && setHighlightedIndex(idx)}
              style={{
                minHeight: isSm ? '34px' : '40px',
                padding: isSm ? '0 10px' : '0 14px',
                borderRadius: '10px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                cursor: opt.disabled ? 'not-allowed' : 'pointer',
                opacity: opt.disabled ? 0.45 : 1,
                fontSize: controlFontSize,
                fontWeight: isSelected ? 700 : 500,
                color: isSelected
                  ? '#05060A'
                  : isHighlighted
                  ? 'var(--text-main, #F8FAFC)'
                  : 'var(--text-muted, #94A3B8)',
                background: isSelected
                  ? `linear-gradient(135deg, ${activeAccentColor} 0%, #2196FF 100%)`
                  : isHighlighted
                  ? 'rgba(0, 229, 255, 0.12)'
                  : 'transparent',
                border: isSelected
                  ? '1px solid rgba(255, 255, 255, 0.25)'
                  : isHighlighted
                  ? `1px solid ${activeAccentGlow}`
                  : '1px solid transparent',
                boxShadow: isSelected
                  ? `0 4px 14px ${activeAccentGlow}, inset 0 1px 1px rgba(255, 255, 255, 0.4)`
                  : 'none',
                transition: 'all 120ms cubic-bezier(0.4, 0, 0.2, 1)',
                boxSizing: 'border-box',
                userSelect: 'none'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0, overflow: 'hidden' }}>
                {OptIcon && (
                  <OptIcon
                    size={isSm ? 14 : 16}
                    style={{
                      color: isSelected ? '#05060A' : activeAccentColor,
                      flexShrink: 0
                    }}
                  />
                )}
                <div style={{ display: 'flex', flexDirection: 'column', minWidth: 0 }}>
                  <span style={{ textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}>
                    {opt.label}
                  </span>
                  {opt.description && (
                    <span
                      style={{
                        fontSize: '0.72rem',
                        color: isSelected ? 'rgba(5, 6, 10, 0.75)' : 'var(--text-dim, #64748B)',
                        lineHeight: 1.2
                      }}
                    >
                      {opt.description}
                    </span>
                  )}
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexShrink: 0, marginLeft: '10px' }}>
                {opt.badge && (
                  <span
                    style={{
                      fontSize: '0.68rem',
                      fontWeight: 700,
                      padding: '2px 6px',
                      borderRadius: '4px',
                      background: isSelected ? 'rgba(5, 6, 10, 0.2)' : 'var(--neu-inset-bg, rgba(9, 15, 27, 0.8))',
                      color: isSelected ? '#05060A' : activeAccentColor,
                      border: '1px solid var(--border-subtle, rgba(255, 255, 255, 0.1))'
                    }}
                  >
                    {opt.badge}
                  </span>
                )}
                {isSelected && <Check size={16} color="#05060A" strokeWidth={2.8} />}
              </div>
            </li>
          );
        })
      )}
    </ul>
  );

  return (
    <div
      ref={containerRef}
      className={`glass-select-container ${className}`}
      style={{
        position: 'relative',
        width: '100%',
        boxSizing: 'border-box',
        ...style
      }}
      onKeyDown={handleKeyDown}
    >
      {/* Hidden native input for standard form submission / serialized forms */}
      {name && <input type="hidden" name={name} value={currentValue} />}

      {label && (
        <label
          style={{
            display: 'block',
            fontSize: isSm ? '0.8rem' : '0.88rem',
            fontWeight: 600,
            color: 'var(--text-main, #F8FAFC)',
            marginBottom: '6px',
            letterSpacing: '-0.01em'
          }}
        >
          {label}
          {required && <span style={{ color: '#F43F5E', marginLeft: '4px' }}>*</span>}
        </label>
      )}

      {/* Trigger Button */}
      <button
        ref={triggerRef}
        type="button"
        disabled={disabled}
        onClick={() => !disabled && setIsOpen((prev) => !prev)}
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-controls={listboxId}
        aria-label={label || placeholder}
        style={{
          width: '100%',
          height: controlHeight,
          padding: controlPadding,
          background: variant === 'solid' ? 'var(--bg-card, #0B1528)' : 'var(--neu-inset-bg, rgba(9, 15, 27, 0.75))',
          backdropFilter: 'var(--glass-backdrop-blur, blur(16px))',
          WebkitBackdropFilter: 'var(--glass-backdrop-blur, blur(16px))',
          border: error
            ? '1px solid #F43F5E'
            : isOpen
            ? `1px solid ${activeAccentColor}`
            : '1px solid var(--border-subtle, rgba(255, 255, 255, 0.12))',
          borderRadius: '12px',
          color: selectedOption ? 'var(--text-main, #F8FAFC)' : 'var(--text-dim, #64748B)',
          fontSize: controlFontSize,
          fontWeight: 600,
          fontFamily: 'var(--font-sans)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          cursor: disabled ? 'not-allowed' : 'pointer',
          opacity: disabled ? 0.5 : 1,
          boxShadow: isOpen
            ? `0 0 0 3px ${activeAccentGlow}, 0 4px 16px rgba(0, 229, 255, 0.12)`
            : 'var(--neu-inset-shadow, inset 0 2px 4px rgba(0, 0, 0, 0.35))',
          outline: 'none',
          transition: 'border-color 180ms ease, box-shadow 180ms ease, background-color 180ms ease',
          boxSizing: 'border-box',
          ...triggerStyle
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0, overflow: 'hidden' }}>
          {selectedOption?.icon ? (
            <selectedOption.icon size={isSm ? 15 : 17} style={{ color: activeAccentColor, flexShrink: 0 }} />
          ) : HeaderIcon ? (
            <HeaderIcon size={isSm ? 15 : 17} style={{ color: activeAccentColor, flexShrink: 0 }} />
          ) : null}

          <span
            style={{
              textOverflow: 'ellipsis',
              overflow: 'hidden',
              whiteSpace: 'nowrap',
              color: selectedOption ? 'var(--text-main, #F8FAFC)' : 'var(--text-dim, #64748B)'
            }}
          >
            {selectedOption ? selectedOption.label : placeholder}
          </span>
        </div>

        <ChevronDown
          size={isSm ? 15 : 17}
          style={{
            color: isOpen ? activeAccentColor : 'var(--text-dim, #64748B)',
            transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)',
            transition: 'transform 200ms cubic-bezier(0.4, 0, 0.2, 1), color 200ms ease',
            flexShrink: 0,
            marginLeft: '8px'
          }}
        />
      </button>

      {/* Portal or Local Dropdown List */}
      {isOpen && (usePortal && typeof document !== 'undefined' ? ReactDOM.createPortal(menuContent, document.body) : menuContent)}
    </div>
  );
};

// Aliases for unified developer ergonomics
export const GlassSelect = PremiumSelect;
export const AppSelect = PremiumSelect;
export default PremiumSelect;
