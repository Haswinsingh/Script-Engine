import React, { useEffect, useRef } from 'react';
import {
  Edit2,
  Copy,
  Trash2,
  FileText,
  Palette,
  ArrowRight,
  Sparkles
} from 'lucide-react';
import { BEAT_COLORS } from './beatSheetConstants';

export const BeatContextMenu = ({
  x,
  y,
  beat,
  onClose,
  onEdit,
  onDuplicate,
  onDelete,
  onOpenInScript,
  onChangeColor,
  onMoveToBrainstorm,
  onMoveToPage
}) => {
  const menuRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        onClose();
      }
    };
    window.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('scroll', onClose);
    return () => {
      window.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('scroll', onClose);
    };
  }, [onClose]);

  if (!beat) return null;

  // Keep menu inside viewport
  const style = {
    top: Math.min(y, window.innerHeight - 260),
    left: Math.min(x, window.innerWidth - 220)
  };

  return (
    <div className="beat-context-menu" ref={menuRef} style={style}>
      <div className="context-menu-header">
        <span className="context-menu-title" title={beat.title}>
          {beat.title}
        </span>
      </div>

      <button
        className="context-menu-item"
        onClick={() => {
          onEdit(beat);
          onClose();
        }}
      >
        <Edit2 size={13} /> Edit Beat
      </button>

      <button
        className="context-menu-item"
        onClick={() => {
          onDuplicate(beat);
          onClose();
        }}
      >
        <Copy size={13} /> Duplicate
      </button>

      {beat.pageStart != null && (
        <button
          className="context-menu-item"
          onClick={() => {
            onOpenInScript(beat);
            onClose();
          }}
        >
          <FileText size={13} color="#00E5FF" /> Open in Script (p.{beat.pageStart})
        </button>
      )}

      {beat.act ? (
        <button
          className="context-menu-item"
          onClick={() => {
            onMoveToBrainstorm(beat._id || beat.id);
            onClose();
          }}
        >
          <ArrowRight size={13} /> Move to Brainstorm
        </button>
      ) : (
        <button
          className="context-menu-item"
          onClick={() => {
            onMoveToPage(beat);
            onClose();
          }}
        >
          <ArrowRight size={13} /> Assign to Page
        </button>
      )}

      {/* Color Submenu Row */}
      <div className="context-menu-divider" />
      <div className="context-menu-color-row">
        {BEAT_COLORS.map((c) => (
          <button
            key={c.id}
            className="context-color-chip"
            style={{ backgroundColor: c.hex }}
            onClick={() => {
              onChangeColor(beat._id || beat.id, c.hex);
              onClose();
            }}
            title={c.label}
          />
        ))}
      </div>
      <div className="context-menu-divider" />

      <button
        className="context-menu-item danger"
        onClick={() => {
          onDelete(beat);
          onClose();
        }}
      >
        <Trash2 size={13} /> Delete Beat
      </button>
    </div>
  );
};
