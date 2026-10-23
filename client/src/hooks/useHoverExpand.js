import { useState, useRef, useEffect, useCallback } from 'react';

/**
 * Custom Hook: useHoverExpand
 * Provides smooth hover-to-expand and touch-toggle behavior with debounce protection,
 * outside-click dismissal, and keyboard accessibility.
 * Reused across navigation and tool sidebars (ProjectNavPanel, FormatToolsSidebar).
 */
export const useHoverExpand = ({ debounceMs = 140 } = {}) => {
  const [isHovered, setIsHovered] = useState(false);
  const [isTouchExpanded, setIsTouchExpanded] = useState(false);

  const panelRef = useRef(null);
  const leaveTimerRef = useRef(null);

  // Expansion state: desktop hover or touch toggle
  const isExpanded = isHovered || isTouchExpanded;
  const isCollapsed = !isExpanded;

  // Mouse hover expand/collapse handlers with debounce buffer
  const handleMouseEnter = useCallback(() => {
    if (leaveTimerRef.current) {
      clearTimeout(leaveTimerRef.current);
      leaveTimerRef.current = null;
    }
    setIsHovered(true);
  }, []);

  const handleMouseLeave = useCallback(() => {
    if (leaveTimerRef.current) {
      clearTimeout(leaveTimerRef.current);
    }
    // Debounce to prevent accidental collapsing and flickering
    leaveTimerRef.current = setTimeout(() => {
      setIsHovered(false);
    }, debounceMs);
  }, [debounceMs]);

  // Keyboard accessibility
  const handleFocus = useCallback(() => {
    if (leaveTimerRef.current) {
      clearTimeout(leaveTimerRef.current);
      leaveTimerRef.current = null;
    }
    setIsHovered(true);
  }, []);

  const handleBlur = useCallback((e) => {
    if (panelRef.current && !panelRef.current.contains(e.relatedTarget)) {
      setIsHovered(false);
      setIsTouchExpanded(false);
    }
  }, []);

  // Touch device toggle support
  const handleHeaderClick = useCallback(() => {
    setIsTouchExpanded((prev) => !prev);
  }, []);

  // Close touch expansion when tapping outside
  useEffect(() => {
    if (!isTouchExpanded) return;

    const handleOutsideClick = (e) => {
      if (panelRef.current && !panelRef.current.contains(e.target)) {
        setIsTouchExpanded(false);
      }
    };

    document.addEventListener('pointerdown', handleOutsideClick);
    return () => {
      document.removeEventListener('pointerdown', handleOutsideClick);
    };
  }, [isTouchExpanded]);

  // Clean up timer on unmount
  useEffect(() => {
    return () => {
      if (leaveTimerRef.current) {
        clearTimeout(leaveTimerRef.current);
      }
    };
  }, []);

  return {
    panelRef,
    isExpanded,
    isCollapsed,
    isHovered,
    isTouchExpanded,
    setIsTouchExpanded,
    handleMouseEnter,
    handleMouseLeave,
    handleFocus,
    handleBlur,
    handleHeaderClick
  };
};
