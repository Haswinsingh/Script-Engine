import { useState, useCallback, useRef, useEffect } from 'react';

export const useBeatSheetHistory = (initialState, onStateRestore) => {
  const [history, setHistory] = useState([initialState]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const isInternalUpdateRef = useRef(false);

  // Push new state onto history stack
  const recordChange = useCallback((newState) => {
    if (isInternalUpdateRef.current) return;
    setHistory((prev) => {
      const upToCurrent = prev.slice(0, currentIndex + 1);
      // Limit history to 40 steps
      const updated = [...upToCurrent, newState];
      if (updated.length > 40) updated.shift();
      return updated;
    });
    setCurrentIndex((prev) => Math.min(prev + 1, 39));
  }, [currentIndex]);

  // Undo action
  const undo = useCallback(() => {
    if (currentIndex > 0) {
      const targetIndex = currentIndex - 1;
      const targetState = history[targetIndex];
      isInternalUpdateRef.current = true;
      setCurrentIndex(targetIndex);
      onStateRestore(targetState);
      setTimeout(() => {
        isInternalUpdateRef.current = false;
      }, 50);
    }
  }, [currentIndex, history, onStateRestore]);

  // Redo action
  const redo = useCallback(() => {
    if (currentIndex < history.length - 1) {
      const targetIndex = currentIndex + 1;
      const targetState = history[targetIndex];
      isInternalUpdateRef.current = true;
      setCurrentIndex(targetIndex);
      onStateRestore(targetState);
      setTimeout(() => {
        isInternalUpdateRef.current = false;
      }, 50);
    }
  }, [currentIndex, history, onStateRestore]);

  const canUndo = currentIndex > 0;
  const canRedo = currentIndex < history.length - 1;

  // Keyboard shortcut listener
  useEffect(() => {
    const handleKeyDown = (e) => {
      // Ignore if inside text inputs or modals
      const activeTag = document.activeElement?.tagName?.toLowerCase();
      if (activeTag === 'input' || activeTag === 'textarea' || document.activeElement?.isContentEditable) {
        return;
      }

      if ((e.metaKey || e.ctrlKey) && !e.shiftKey && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        undo();
      } else if (
        ((e.metaKey || e.ctrlKey) && e.shiftKey && e.key.toLowerCase() === 'z') ||
        ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'y')
      ) {
        e.preventDefault();
        redo();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [undo, redo]);

  return {
    recordChange,
    undo,
    redo,
    canUndo,
    canRedo
  };
};
