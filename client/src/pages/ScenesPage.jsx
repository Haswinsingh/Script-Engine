import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useParams } from 'react-router-dom';
import { Navbar } from '../components/common/Navbar';
import { Sidebar } from '../components/common/Sidebar';
import { ProjectNavPanel } from '../components/editor/ProjectNavPanel';
import { BackToScriptEditor } from '../components/common/BackToScriptEditor';
import { useProject } from '../context/ProjectContext';
import {
  Plus, Trash2, Move, Type, Square, Circle, Minus, MousePointer2,
  Pencil, Eraser, Download, Copy, Grid, Maximize, Minimize, Settings, Image as ImageIcon,
  ChevronDown, ChevronUp, Check, Target, User, Eye, Users, Focus, Maximize2, PenTool, Brush, Hand, ArrowRightLeft
} from 'lucide-react';
import { CanvasDrawingBoard } from '../components/editor/CanvasDrawingBoard';

const DEFAULT_SHORTCUTS = {
  undo: { key: 'z', ctrlKey: true, shiftKey: false, altKey: false, metaKey: false, label: 'Ctrl + Z' },
  redo: { key: 'y', ctrlKey: true, shiftKey: false, altKey: false, metaKey: false, label: 'Ctrl + Y' },
  eraser: { key: 'e', ctrlKey: false, shiftKey: false, altKey: false, metaKey: false, label: 'E' },
  brush: { key: 'b', ctrlKey: false, shiftKey: false, altKey: false, metaKey: false, label: 'B' },
  pan: { key: ' ', ctrlKey: false, shiftKey: false, altKey: false, metaKey: false, label: 'Space' },
  zoomIn: { key: '+', ctrlKey: false, shiftKey: false, altKey: false, metaKey: false, label: '+' },
  zoomOut: { key: '-', ctrlKey: false, shiftKey: false, altKey: false, metaKey: false, label: '-' },
  fitPage: { key: 'f', ctrlKey: false, shiftKey: false, altKey: false, metaKey: false, label: 'F' }
};

const formatKey = (e) => {
  let label = '';
  if (e.ctrlKey) label += 'Ctrl + ';
  if (e.shiftKey) label += 'Shift + ';
  if (e.altKey) label += 'Alt + ';
  if (e.metaKey) label += 'Meta + ';
  label += e.key === ' ' ? 'Space' : e.key.toUpperCase();
  return {
    key: e.key.toLowerCase(),
    ctrlKey: e.ctrlKey,
    shiftKey: e.shiftKey,
    altKey: e.altKey,
    metaKey: e.metaKey,
    label
  };
};

const SHOT_TYPES = [
  {
    group: "CLOSE SHOTS",
    options: [
      { value: "ECU", label: "Extreme Close Up (ECU)", icon: Target },
      { value: "CU", label: "Close Up (CU)", icon: User },
      { value: "MCU", label: "Medium Close Up (MCU)", icon: User }
    ]
  },
  {
    group: "MEDIUM SHOTS",
    options: [
      { value: "MS", label: "Medium Shot (MS)", icon: User }
    ]
  },
  {
    group: "WIDE SHOTS",
    options: [
      { value: "Wide", label: "Wide Shot (WS)", icon: Maximize2 }
    ]
  },
  {
    group: "SPECIAL",
    options: [
      { value: "POV", label: "Point of View (POV)", icon: Eye },
      { value: "OTS", label: "Over the Shoulder (OTS)", icon: Users }
    ]
  }
];

const ShotTypeDropdown = ({ value, onChange }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [openUpward, setOpenUpward] = useState(false);
  const [focusedIndex, setFocusedIndex] = useState(-1);
  const containerRef = useRef(null);

  const flatOptions = SHOT_TYPES.flatMap(g => g.options);
  const selectedOption = flatOptions.find(o => o.value === value);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleOpen = () => {
    if (containerRef.current) {
      const rect = containerRef.current.getBoundingClientRect();
      const spaceBelow = window.innerHeight - rect.bottom;
      if (spaceBelow < 250 && rect.top > 250) {
        setOpenUpward(true);
      } else {
        setOpenUpward(false);
      }
    }
    setIsOpen(!isOpen);
    setFocusedIndex(flatOptions.findIndex(o => o.value === value));
  };

  const handleKeyDown = (e) => {
    if (!isOpen) {
      if (e.key === 'Enter' || e.key === 'ArrowDown' || e.key === ' ') {
        e.preventDefault();
        handleOpen();
      }
      return;
    }

    if (e.key === 'Escape') {
      e.preventDefault();
      setIsOpen(false);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setFocusedIndex(prev => (prev + 1) % flatOptions.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setFocusedIndex(prev => (prev - 1 + flatOptions.length) % flatOptions.length);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (focusedIndex >= 0 && focusedIndex < flatOptions.length) {
        onChange(flatOptions[focusedIndex].value);
        setIsOpen(false);
      }
    }
  };

  return (
    <div className="custom-dropdown-container" ref={containerRef} onKeyDown={handleKeyDown}>
      <button
        className="custom-dropdown-button"
        onClick={(e) => { e.preventDefault(); handleOpen(); }}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={isOpen}
      >
        <span>{selectedOption ? selectedOption.label : 'Select Shot Type...'}</span>
        {isOpen ? <ChevronUp size={16} color="#2ed8fd" /> : <ChevronDown size={16} color="#2ed8fd" />}
      </button>

      <div className={`custom-dropdown-panel ${isOpen ? 'open' : ''} ${openUpward ? 'open-up' : ''}`} role="listbox">
        {SHOT_TYPES.map((group, gIdx) => (
          <div key={gIdx} className="dropdown-group">
            <div className="dropdown-group-label">{group.group}</div>
            {group.options.map((opt) => {
              const Icon = opt.icon;
              const isSelected = value === opt.value;
              const isFocused = flatOptions[focusedIndex]?.value === opt.value;

              return (
                <div
                  key={opt.value}
                  className={`dropdown-option ${isSelected ? 'selected' : ''} ${isFocused ? 'focused' : ''}`}
                  onClick={() => { onChange(opt.value); setIsOpen(false); }}
                  role="option"
                  aria-selected={isSelected}
                >
                  <Icon size={14} className="dropdown-option-icon" />
                  <span>{opt.label}</span>
                  {isSelected && <Check size={14} className="dropdown-check" />}
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
};

// Custom SVG-based Storyboard Editor
export const ScenesPage = () => {
  const { projectId } = useParams();
  const { activeProject, updateStoryboardData, loadProjectData, saveStatus } = useProject();

  const [pages, setPages] = useState([{ id: 'page_1', elements: [], metadata: {} }]);
  const [history, setHistory] = useState([[{ id: 'page_1', elements: [], metadata: {} }]]);
  const [historyIndex, setHistoryIndex] = useState(0);
  const [activePageId, setActivePageId] = useState('page_1');
  const overviewContainerRef = useRef(null);
  const sceneRefs = useRef({});
  const [transitionPositions, setTransitionPositions] = useState([]);
  const [editingTransitionId, setEditingTransitionId] = useState(null);
  const [hoveredTransitionId, setHoveredTransitionId] = useState(null);
  const [aspectRatio, setAspectRatio] = useState('16:9'); // 16:9, 9:16, 4:3

  const [tool, setTool] = useState('pencil'); // select, pencil, brush, marker, pen, eraser, text, rect, circle, line, pan
  const [color, setColor] = useState('#000000');
  const [strokeWidth, setStrokeWidth] = useState(2);
  const [pressureEnabled, setPressureEnabled] = useState(true);

  const [isComicView, setIsComicView] = useState(false);
  const canvasBoardRef = useRef(null);

  const [shortcuts, setShortcuts] = useState(() => {
    const saved = localStorage.getItem('storyboard_shortcuts');
    return saved ? JSON.parse(saved) : DEFAULT_SHORTCUTS;
  });
  const [showSettings, setShowSettings] = useState(false);
  const [recordingShortcut, setRecordingShortcut] = useState(null);

  // Load Storyboard Data
  useEffect(() => {
    if (projectId) loadProjectData(projectId);
  }, [projectId]);

  useEffect(() => {
    if (activeProject?.storyboardData) {
      try {
        const data = JSON.parse(activeProject.storyboardData);
        if (data.pages && data.pages.length > 0) {
          setPages(data.pages);
          setActivePageId(data.pages[0].id);
          if (data.aspectRatio) setAspectRatio(data.aspectRatio);
        }
      } catch (e) {
        console.warn('Failed to parse storyboard data');
      }
    }
  }, [activeProject]);

  const saveStoryboard = (newPages, newRatio = aspectRatio, skipHistory = false) => {
    setPages(newPages);
    updateStoryboardData({ pages: newPages, aspectRatio: newRatio });

    if (!skipHistory) {
      setHistory((prev) => {
        const newHist = prev.slice(0, historyIndex + 1);
        newHist.push(newPages);
        if (newHist.length > 50) newHist.shift();
        return newHist;
      });
      setHistoryIndex((prev) => Math.min(prev + 1, 49));
    }
  };

  const undo = () => {
    if (historyIndex > 0) {
      const idx = historyIndex - 1;
      setHistoryIndex(idx);
      const prev = history[idx];
      setPages(prev);
      updateStoryboardData({ pages: prev, aspectRatio });
    }
  };

  const redo = () => {
    if (historyIndex < history.length - 1) {
      const idx = historyIndex + 1;
      setHistoryIndex(idx);
      const next = history[idx];
      setPages(next);
      updateStoryboardData({ pages: next, aspectRatio });
    }
  };

  const getCanvasStyle = () => {
    if (aspectRatio === '16:9') return { aspectRatio: '16/9', width: '100%', maxWidth: '800px', margin: '0 auto', background: '#fff', cursor: tool === 'select' ? 'default' : 'crosshair' };
    if (aspectRatio === '9:16') return { aspectRatio: '9/16', height: '600px', margin: '0 auto', background: '#fff', cursor: tool === 'select' ? 'default' : 'crosshair' };
    return { aspectRatio: '4/3', width: '100%', maxWidth: '700px', margin: '0 auto', background: '#fff', cursor: tool === 'select' ? 'default' : 'crosshair' };
  };

  const activePage = pages.find((p) => p.id === activePageId) || pages[0];
  const activeElements = activePage?.elements || [];

  const updateActivePage = (updates) => {
    const newPages = pages.map((p) => (p.id === activePageId ? { ...p, ...updates } : p));
    saveStoryboard(newPages);
  };

  const updateMetadata = (field, value) => {
    updateActivePage({ metadata: { ...activePage.metadata, [field]: value } });
  };

  const handleElementsChange = (newElements) => {
    updateActivePage({ elements: newElements });
  };

  const handleAddPage = () => {
    const newPage = { id: 'page_' + Date.now(), elements: [], metadata: {} };
    saveStoryboard([...pages, newPage]);
    setActivePageId(newPage.id);
  };

  const handleDeletePage = (id) => {
    if (pages.length === 1) return;
    const newPages = pages.filter((p) => p.id !== id);
    saveStoryboard(newPages);
    if (activePageId === id) setActivePageId(newPages[0].id);
  };

  const handleDuplicatePage = () => {
    const clone = JSON.parse(JSON.stringify(activePage));
    clone.id = 'page_' + Date.now();
    saveStoryboard([...pages, clone]);
    setActivePageId(clone.id);
  };

  useEffect(() => {
    const handleKeyDown = (e) => {
      // Allow capturing shortcuts if recording
      if (recordingShortcut) {
        e.preventDefault();
        const newShortcut = formatKey(e);
        const newShortcuts = { ...shortcuts, [recordingShortcut]: newShortcut };
        setShortcuts(newShortcuts);
        localStorage.setItem('storyboard_shortcuts', JSON.stringify(newShortcuts));
        setRecordingShortcut(null);
        return;
      }

      // Do not intercept if user is typing text
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.isContentEditable) return;

      const matches = (shortcut) => {
        return shortcut &&
          e.key.toLowerCase() === shortcut.key.toLowerCase() &&
          e.ctrlKey === shortcut.ctrlKey &&
          e.shiftKey === shortcut.shiftKey &&
          e.altKey === shortcut.altKey &&
          e.metaKey === shortcut.metaKey;
      };

      if (matches(shortcuts.undo)) {
        e.preventDefault();
        undo();
      } else if (matches(shortcuts.redo)) {
        e.preventDefault();
        redo();
      } else if (matches(shortcuts.eraser)) {
        e.preventDefault();
        setTool('eraser');
      } else if (matches(shortcuts.brush)) {
        e.preventDefault();
        setTool('brush');
      } else if (matches(shortcuts.pan)) {
        e.preventDefault();
        setTool('pan');
      } else if (matches(shortcuts.zoomIn)) {
        e.preventDefault();
        canvasBoardRef.current?.zoomIn?.();
      } else if (matches(shortcuts.zoomOut)) {
        e.preventDefault();
        canvasBoardRef.current?.zoomOut?.();
      } else if (matches(shortcuts.fitPage)) {
        e.preventDefault();
        canvasBoardRef.current?.fitPage?.();
      } else {
        // Fallback hardcoded tools for convenience if they don't conflict
        if (e.key.toLowerCase() === 'v' && !e.ctrlKey && !e.metaKey) setTool('select');
        if (e.key.toLowerCase() === 'p' && !e.ctrlKey && !e.metaKey) setTool('pencil');
        if (e.key.toLowerCase() === 't' && !e.ctrlKey && !e.metaKey) setTool('text');
        if (e.key.toLowerCase() === 'r' && !e.ctrlKey && !e.metaKey) setTool('rect');
        if (e.key.toLowerCase() === 'c' && !e.ctrlKey && !e.metaKey) setTool('circle');
        if (e.key.toLowerCase() === 'l' && !e.ctrlKey && !e.metaKey) setTool('line');
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeElements, undo, redo, shortcuts, recordingShortcut]);

  return (
    <div className="studio-app-root">
      <Navbar />
      <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
        <Sidebar />
        <ProjectNavPanel />

        <main className="dashboard-main-pane" style={{ padding: 0, display: 'flex', flexDirection: 'column' }}>

          {/* TOP TOOLBAR */}
          <div style={{ padding: '12px 24px', background: 'rgba(15,23,42,0.9)', borderBottom: '1px solid rgba(255,255,255,0.05)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
              <BackToScriptEditor />
              <div style={{ width: '1px', height: '24px', background: 'rgba(255,255,255,0.1)' }} />

              <div style={{ display: 'flex', gap: 4 }}>
                <button className={`control-btn ${tool === 'select' ? 'active' : ''}`} onClick={() => setTool('select')} title="Select (V)"><MousePointer2 size={16} /></button>
                <button className={`control-btn ${tool === 'pan' ? 'active' : ''}`} onClick={() => setTool('pan')} title={`Pan (${shortcuts.pan.label})`}><Hand size={16} /></button>
                <button className={`control-btn ${tool === 'pencil' ? 'active' : ''}`} onClick={() => setTool('pencil')} title="Pencil (P)"><Pencil size={16} /></button>
                <button className={`control-btn ${tool === 'brush' ? 'active' : ''}`} onClick={() => setTool('brush')} title={`Brush (${shortcuts.brush.label})`}><Brush size={16} /></button>
                <button className={`control-btn ${tool === 'pen' ? 'active' : ''}`} onClick={() => setTool('pen')} title="Pen"><PenTool size={16} /></button>
                <button className={`control-btn ${tool === 'eraser' ? 'active' : ''}`} onClick={() => setTool('eraser')} title={`Eraser (${shortcuts.eraser.label})`}><Eraser size={16} /></button>
                <div style={{ width: '1px', height: '16px', background: 'rgba(255,255,255,0.1)', margin: '0 4px' }} />
                <button className={`control-btn ${tool === 'text' ? 'active' : ''}`} onClick={() => setTool('text')} title="Text (T)"><Type size={16} /></button>
                <button className={`control-btn ${tool === 'rect' ? 'active' : ''}`} onClick={() => setTool('rect')} title="Rectangle (R)"><Square size={16} /></button>
                <button className={`control-btn ${tool === 'circle' ? 'active' : ''}`} onClick={() => setTool('circle')} title="Circle (C)"><Circle size={16} /></button>
                <button className={`control-btn ${tool === 'line' ? 'active' : ''}`} onClick={() => setTool('line')} title="Line (L)"><Minus size={16} /></button>
              </div>

              <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginLeft: 12 }}>
                <input type="color" value={color} onChange={(e) => setColor(e.target.value)} style={{ width: 24, height: 24, padding: 0, border: 'none', background: 'transparent', cursor: 'pointer' }} />
                <select value={strokeWidth} onChange={(e) => setStrokeWidth(Number(e.target.value))} className="input-field" style={{ padding: '2px 8px', fontSize: '12px', height: 24 }}>
                  <option value={1}>Thin</option>
                  <option value={2}>Normal</option>
                  <option value={4}>Thick</option>
                  <option value={8}>Marker</option>
                </select>
                <label style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: '0.7rem', color: '#94a3b8', cursor: 'pointer', marginLeft: 8 }}>
                  <input type="checkbox" checked={pressureEnabled} onChange={(e) => setPressureEnabled(e.target.checked)} /> Pen Pressure
                </label>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <select value={aspectRatio} onChange={(e) => saveStoryboard(pages, e.target.value)} className="input-field" style={{ padding: '4px 12px', fontSize: '12px' }}>
                <option value="16:9">16:9 Cinematic</option>
                <option value="9:16">9:16 Vertical</option>
                <option value="4:3">4:3 Classic</option>
              </select>

              <button onClick={() => setIsComicView(!isComicView)} className={`control-btn ${isComicView ? 'active' : ''}`} title="Storyboard Overview">
                <Grid size={16} /> <span style={{ marginLeft: 6 }}>Overview</span>
              </button>

              <button className="control-btn" onClick={() => window.print()} title="Export PDF/Print">
                <Download size={16} />
              </button>

              <button className="control-btn" onClick={() => setShowSettings(true)} title="Tablet Shortcuts & Settings">
                <Settings size={16} />
              </button>

              <div style={{ color: saveStatus === 'Saving...' ? '#f59e0b' : '#10b981', fontSize: '0.75rem', fontWeight: 600, marginLeft: 8 }}>
                ● {saveStatus || 'Saved'}
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
            {/* LEFT SIDEBAR: Page Thumbnails */}
            {!isComicView && (
              <div style={{ width: '180px', background: 'rgba(15,23,42,0.6)', borderRight: '1px solid rgba(255,255,255,0.05)', overflowY: 'auto', padding: '12px', display: 'flex', flexDirection: 'column', gap: 12 }}>
                <button className="cta-btn primary" onClick={handleAddPage} style={{ width: '100%', justifyContent: 'center' }}>
                  <Plus size={16} /> Add Page
                </button>

                {pages.map((p, idx) => (
                  <div
                    key={p.id}
                    onClick={() => setActivePageId(p.id)}
                    style={{
                      aspectRatio: aspectRatio.replace(':', '/'),
                      background: '#fff',
                      borderRadius: 4,
                      border: activePageId === p.id ? '2px solid #00f2fe' : '2px solid transparent',
                      cursor: 'pointer',
                      position: 'relative',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: '#000',
                      fontSize: '0.8rem',
                      fontWeight: 'bold',
                      opacity: activePageId === p.id ? 1 : 0.7
                    }}
                  >
                    PAGE {idx + 1}
                    <button onClick={(e) => { e.stopPropagation(); handleDeletePage(p.id); }} style={{ position: 'absolute', top: 4, right: 4, background: 'rgba(0,0,0,0.5)', color: '#fff', border: 'none', borderRadius: '50%', padding: 4, cursor: 'pointer' }}>
                      <Trash2 size={12} />
                    </button>
                  </div>
                ))}
              </div>
            )}

            {/* MAIN CANVAS AREA */}
            <div style={{ flex: 1, overflow: 'hidden', display: 'flex', flexDirection: 'column', background: '#0a0f1e' }}>
              {isComicView ? (
                <div style={{ flex: 1, overflow: 'auto', padding: '24px' }}>
                  <div ref={overviewContainerRef} style={{ display: 'flex', flexWrap: 'wrap', gap: 24, justifyContent: 'center', alignItems: 'flex-start', position: 'relative' }}>
                    {pages.map((p, idx) => (
                      <div key={p.id} style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                        <div style={{ color: '#00f2fe', fontSize: '0.8rem', fontWeight: 600 }}>PAGE {idx + 1}</div>
                        <div
                          style={{
                          width: '300px',
                          background: '#fff',
                          border: '1px solid rgba(255,255,255,0.1)',
                          aspectRatio: aspectRatio.replace(':', '/'),
                          position: 'relative'
                        }}
                      >
                        <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, pointerEvents: 'none' }}>
                          <CanvasDrawingBoard
                            elements={p.elements}
                            onChange={() => { }}
                            tool="select"
                            color="#000"
                            strokeWidth={2}
                            aspectRatio={aspectRatio}
                            pressureEnabled={false}
                          />
                        </div>
                      </div>
                      <div style={{ fontSize: '0.75rem', color: '#94a3b8', maxWidth: '300px' }}>
                        {p.metadata.scene ? `SCENE ${p.metadata.scene} ` : ''}
                        {p.metadata.action || ''}
                      </div>
                    </div>
                  ))}

                  {/* TRANSITION OVERLAYS - Canva Style */}
                  {transitionPositions.map(t => (
                    <div
                      key={t.id}
                      onMouseEnter={() => setHoveredTransitionId(t.id)}
                      onMouseLeave={() => setHoveredTransitionId(null)}
                      style={{
                        position: 'absolute',
                        left: t.x,
                        top: t.y,
                        width: 48,
                        height: 48,
                        transform: 'translate(-50%, -50%)',
                        zIndex: 10,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        cursor: 'pointer'
                      }}
                    >
                      {(hoveredTransitionId === t.id || t.hasTransition || editingTransitionId === t.id) && (
                        <div
                          onClick={() => setEditingTransitionId(t.id)}
                          style={{
                            width: 28,
                            height: 28,
                            background: t.hasTransition ? '#00f2fe' : '#1e293b',
                            border: t.hasTransition ? 'none' : '1px solid #475569',
                            color: t.hasTransition ? '#0a0f1e' : '#fff',
                            borderRadius: '50%',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            boxShadow: '0 4px 12px rgba(0,0,0,0.5)',
                            transition: 'all 0.2s',
                            transform: (hoveredTransitionId === t.id || editingTransitionId === t.id) ? 'scale(1.1)' : 'scale(1)'
                          }}
                          title={t.hasTransition ? `Change transition (${t.text})` : 'Add transition'}
                        >
                          {t.hasTransition ? <ArrowRightLeft size={14} /> : <Plus size={14} />}
                        </div>
                      )}

                      {/* Transition Panel Popover */}
                      {editingTransitionId === t.id && (
                        <div 
                          style={{
                            position: 'absolute',
                            top: 48,
                            left: '50%',
                            transform: 'translateX(-50%)',
                            background: '#0f172a',
                            border: '1px solid #1e293b',
                            borderRadius: 8,
                            width: 160,
                            padding: '8px 0',
                            boxShadow: '0 20px 40px rgba(0,0,0,0.5)',
                            zIndex: 9999,
                            display: 'flex',
                            flexDirection: 'column'
                          }}
                          onMouseLeave={() => setEditingTransitionId(null)}
                        >
                          <div style={{ padding: '4px 16px', fontSize: '0.7rem', color: '#94a3b8', fontWeight: 600, borderBottom: '1px solid #1e293b', marginBottom: 4 }}>
                            TRANSITIONS
                          </div>
                          {[
                            { val: '', label: 'None' },
                            { val: 'CUT TO:', label: 'Cut' },
                            { val: 'DISSOLVE TO:', label: 'Dissolve' },
                            { val: 'FADE TO:', label: 'Fade' },
                            { val: 'SMASH CUT TO:', label: 'Smash Cut' },
                            { val: 'MATCH CUT TO:', label: 'Match Cut' },
                            { val: 'WIPE TO:', label: 'Wipe' }
                          ].map(opt => (
                            <div
                              key={opt.val}
                              onClick={(e) => {
                                 e.stopPropagation();
                                 setTransitionForPage(t.id, opt.val);
                                 setEditingTransitionId(null);
                              }}
                              style={{
                                 padding: '8px 16px',
                                 fontSize: '0.8rem',
                                 color: t.text === opt.val ? '#00f2fe' : '#fff',
                                 cursor: 'pointer',
                                 background: t.text === opt.val ? 'rgba(0, 242, 254, 0.1)' : 'transparent'
                              }}
                              onMouseEnter={(e) => { if (t.text !== opt.val) e.currentTarget.style.background = '#1e293b'; }}
                              onMouseLeave={(e) => { if (t.text !== opt.val) e.currentTarget.style.background = 'transparent'; }}
                            >
                              {opt.label}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
              ) : (
                <CanvasDrawingBoard
                  ref={canvasBoardRef}
                  elements={activeElements}
                  onChange={handleElementsChange}
                  tool={tool}
                  color={color}
                  strokeWidth={strokeWidth}
                  aspectRatio={aspectRatio}
                  pressureEnabled={pressureEnabled}
                />
              )}
            </div>

            {/* RIGHT SIDEBAR: Scene Metadata */}
            {!isComicView && (
              <div style={{ width: '280px', background: 'rgba(15,23,42,0.8)', borderLeft: '1px solid rgba(255,255,255,0.05)', overflowY: 'auto', padding: '20px', display: 'flex', flexDirection: 'column', gap: 16 }}>
                <h3 style={{ fontSize: '0.9rem', color: '#fff', fontWeight: 600, borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: 8, margin: 0 }}>Scene Information</h3>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                  <div>
                    <label style={{ fontSize: '0.7rem', color: '#94a3b8', marginBottom: 4, display: 'block' }}>SCENE</label>
                    <input type="text" className="input-field" value={activePage.metadata.scene || ''} onChange={(e) => updateMetadata('scene', e.target.value)} placeholder="e.g. 1A" />
                  </div>
                  <div>
                    <label style={{ fontSize: '0.7rem', color: '#94a3b8', marginBottom: 4, display: 'block' }}>SHOT</label>
                    <input type="text" className="input-field" value={activePage.metadata.shot || ''} onChange={(e) => updateMetadata('shot', e.target.value)} placeholder="e.g. 2" />
                  </div>
                </div>

                <div>
                  <label style={{ fontSize: '0.7rem', color: '#94a3b8', marginBottom: 4, display: 'block' }}>LOCATION</label>
                  <input type="text" className="input-field" value={activePage.metadata.location || ''} onChange={(e) => updateMetadata('location', e.target.value)} placeholder="INT. CLASSROOM" />
                </div>

                <div>
                  <label style={{ fontSize: '0.7rem', color: '#94a3b8', marginBottom: 4, display: 'block' }}>CAMERA / SHOT TYPE</label>
                  <ShotTypeDropdown
                    value={activePage.metadata.camera || ''}
                    onChange={(val) => updateMetadata('camera', val)}
                  />
                </div>

                <div>
                  <label style={{ fontSize: '0.7rem', color: '#94a3b8', marginBottom: 4, display: 'block' }}>CHARACTERS</label>
                  <input type="text" className="input-field" value={activePage.metadata.characters || ''} onChange={(e) => updateMetadata('characters', e.target.value)} placeholder="John, Sarah" />
                </div>

                <div>
                  <label style={{ fontSize: '0.7rem', color: '#94a3b8', marginBottom: 4, display: 'block' }}>ACTION / NOTES</label>
                  <textarea className="input-field" rows={4} value={activePage.metadata.action || ''} onChange={(e) => updateMetadata('action', e.target.value)} placeholder="Describe what happens in this shot..."></textarea>
                </div>

                <div style={{ marginTop: 'auto' }}>
                  <button className="control-btn" style={{ width: '100%', justifyContent: 'center' }} onClick={handleDuplicatePage}>
                    <Copy size={16} /> Duplicate Page
                  </button>
                </div>
              </div>
            )}
          </div>

        </main>
      </div>

      {showSettings && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(0,0,0,0.8)', zIndex: 9999,
          display: 'flex', alignItems: 'center', justifyContent: 'center'
        }}>
          <div style={{
            background: '#0f172a', border: '1px solid #1e293b',
            borderRadius: 8, width: 400, padding: 24,
            boxShadow: '0 20px 40px rgba(0,0,0,0.5)'
          }}>
            <h2 style={{ margin: '0 0 20px 0', fontSize: '1.2rem', color: '#fff' }}>XP-Pen Tablet Shortcuts</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {Object.entries(shortcuts).map(([action, keys]) => (
                <div key={action} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ color: '#94a3b8', textTransform: 'capitalize' }}>
                    {action.replace(/([A-Z])/g, ' $1').trim()}
                  </div>
                  <button
                    onClick={() => setRecordingShortcut(action)}
                    style={{
                      background: recordingShortcut === action ? '#00f2fe' : '#1e293b',
                      color: recordingShortcut === action ? '#000' : '#fff',
                      border: 'none', padding: '6px 12px', borderRadius: 4,
                      minWidth: 100, cursor: 'pointer', fontSize: '0.8rem',
                      fontWeight: 600
                    }}
                  >
                    {recordingShortcut === action ? 'Press key...' : keys.label}
                  </button>
                </div>
              ))}
            </div>
            <div style={{ marginTop: 24, display: 'flex', justifyContent: 'flex-end', gap: 12 }}>
              <button
                className="control-btn"
                onClick={() => {
                  setShortcuts(DEFAULT_SHORTCUTS);
                  localStorage.setItem('storyboard_shortcuts', JSON.stringify(DEFAULT_SHORTCUTS));
                }}
              >
                Reset Default
              </button>
              <button className="cta-btn primary" onClick={() => setShowSettings(false)}>Done</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

