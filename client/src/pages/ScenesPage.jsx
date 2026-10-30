import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { useParams } from 'react-router-dom';
import { Navbar } from '../components/common/Navbar';
import { Sidebar } from '../components/common/Sidebar';
import { ProjectNavPanel } from '../components/editor/ProjectNavPanel';
import { useProject } from '../context/ProjectContext';

import { StoryboardToolbar } from '../components/storyboard/StoryboardToolbar';
import { StoryboardPagesRail } from '../components/storyboard/StoryboardPagesRail';
import { StoryboardSidebar } from '../components/storyboard/StoryboardSidebar';
import { StoryboardFunctionPanel } from '../components/storyboard/StoryboardFunctionPanel';
import { StoryboardCanvas } from '../components/storyboard/StoryboardCanvas';
import { SceneInfoPanel } from '../components/storyboard/SceneInfoPanel';
import { LayersPanel } from '../components/storyboard/LayersPanel';
import { StoryboardStatusBar } from '../components/storyboard/StoryboardStatusBar';
import { ObjectPropertiesBar } from '../components/storyboard/ObjectPropertiesBar';
import { getElementBounds } from '../components/storyboard/drawingEngine';
import { MediaLibraryModal } from '../components/storyboard/MediaLibraryModal';
import { OverviewModal } from '../components/storyboard/OverviewModal';
import { ExportModal } from '../components/storyboard/ExportModal';
import { StoryboardPreviewModal } from '../components/storyboard/StoryboardPreviewModal';
import '../components/storyboard/storyboard.css';

// Default layers per storyboard
const EMPTY_ARRAY = Object.freeze([]);
const EMPTY_OBJECT = Object.freeze({});

const DEFAULT_LAYERS = [
  { id: 'background', name: 'Background', hidden: false, locked: false },
  { id: 'sketch', name: 'Sketch', hidden: false, locked: false },
  { id: 'characters', name: 'Characters', hidden: false, locked: false },
  { id: 'props', name: 'Props', hidden: false, locked: false },
  { id: 'camera', name: 'Camera', hidden: false, locked: false },
  { id: 'notes', name: 'Notes', hidden: false, locked: false }
];

// Default clean shot generator
const createDefaultShot = (sceneNum = 1, shotNum = 1) => ({
  id: `shot_${Date.now()}_${shotNum}`,
  elements: [],
  metadata: {
    scene: `${sceneNum}A`,
    shot: `${shotNum}`,
    location: 'INT. STUDIO - DAY',
    shotType: 'Medium Shot',
    cameraAngle: 'Eye Level',
    cameraMovement: 'Static',
    lens: '35mm Standard Narrative',
    characters: '',
    action: '',
    dialogue: ''
  }
});

// Default page generator
const createDefaultPage = (pageIndex = 0) => ({
  id: `page_${Date.now()}_${pageIndex}`,
  name: `PAGE ${pageIndex + 1}`,
  shots: [createDefaultShot(pageIndex + 1, 1)]
});

// Backward-compatible normalizer for legacy storyboard database records
const normalizeStoryboardData = (parsedData) => {
  const rawPages = parsedData?.pages;
  if (!Array.isArray(rawPages) || rawPages.length === 0) {
    return {
      pages: [createDefaultPage(0)],
      aspectRatio: parsedData?.aspectRatio || '16:9 Cinematic',
      layers: parsedData?.layers || DEFAULT_LAYERS
    };
  }

  const normalizedPages = rawPages.map((p, pIdx) => {
    // 1. Format: already has p.shots
    if (p.shots && Array.isArray(p.shots) && p.shots.length > 0) {
      return {
        ...p,
        name: p.name || `PAGE ${pIdx + 1}`,
        shots: p.shots.map((s, sIdx) => ({
          id: s.id || `shot_${pIdx}_${sIdx}`,
          elements: s.elements || [],
          metadata: {
            scene: s.metadata?.scene || `${pIdx + 1}A`,
            shot: s.metadata?.shot || `${sIdx + 1}`,
            location: s.metadata?.location || '',
            shotType: s.metadata?.shotType || 'Medium Shot',
            cameraAngle: s.metadata?.cameraAngle || 'Eye Level',
            cameraMovement: s.metadata?.cameraMovement || 'Static',
            lens: s.metadata?.lens || '35mm Standard Narrative',
            characters: s.metadata?.characters || '',
            action: s.metadata?.action || '',
            dialogue: s.metadata?.dialogue || '',
            ...(s.metadata || {})
          }
        }))
      };
    }

    // 2. Format: p.frames
    if (p.frames && Array.isArray(p.frames) && p.frames.length > 0) {
      return {
        id: p.id || `page_${Date.now()}_${pIdx}`,
        name: p.name || `PAGE ${pIdx + 1}`,
        shots: p.frames.map((f, fIdx) => ({
          id: f.id || `shot_${pIdx}_${fIdx}`,
          elements: f.elements || [],
          metadata: {
            scene: f.metadata?.scene || `${pIdx + 1}A`,
            shot: f.metadata?.shot || `${fIdx + 1}`,
            location: f.metadata?.location || '',
            shotType: f.metadata?.shotType || f.metadata?.camera || 'Medium Shot',
            cameraAngle: f.metadata?.cameraAngle || 'Eye Level',
            cameraMovement: f.metadata?.cameraMovement || f.metadata?.movement || 'Static',
            lens: f.metadata?.lens || '35mm Standard Narrative',
            characters: f.metadata?.characters || '',
            action: f.metadata?.action || '',
            dialogue: f.metadata?.dialogue || '',
            ...(f.metadata || {})
          }
        }))
      };
    }

    // 3. Format: legacy single-page elements
    return {
      id: p.id || `page_${Date.now()}_${pIdx}`,
      name: p.name || `PAGE ${pIdx + 1}`,
      shots: [
        {
          id: `shot_${p.id || Date.now()}_1`,
          elements: p.elements || [],
          metadata: {
            scene: p.metadata?.scene || `${pIdx + 1}A`,
            shot: p.metadata?.shot || '1',
            location: p.metadata?.location || '',
            shotType: p.metadata?.camera || 'Medium Shot',
            cameraAngle: 'Eye Level',
            cameraMovement: p.metadata?.movement || 'Static',
            lens: p.metadata?.lens || '35mm Standard Narrative',
            characters: p.metadata?.characters || '',
            action: p.metadata?.action || '',
            dialogue: '',
            ...(p.metadata || {})
          }
        }
      ]
    };
  });

  return {
    pages: normalizedPages,
    aspectRatio: parsedData.aspectRatio || '16:9 Cinematic',
    layers: parsedData.layers || DEFAULT_LAYERS
  };
};

export const ScenesPage = () => {
  const { projectId } = useParams();
  const { activeProject, updateStoryboardData, loadProjectData, saveStatus } = useProject();

  // Page & Shot State
  const [pages, setPages] = useState(() => [createDefaultPage(0)]);
  const [activePageId, setActivePageId] = useState(null);
  const [activeShotIndex, setActiveShotIndex] = useState(0);

  // Storyboard Sidebar Navigation & Function Panel State
  const [activeFunction, setActiveFunction] = useState('storyboard');
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isFunctionPanelOpen, setIsFunctionPanelOpen] = useState(true);
  const [isMobileDrawerOpen, setIsMobileDrawerOpen] = useState(false);

  // Layers State
  const [layers, setLayers] = useState(DEFAULT_LAYERS);
  const [activeLayerId, setActiveLayerId] = useState('sketch');
  const [isLayersOpen, setIsLayersOpen] = useState(false);

  // Drawing Tools State (Independent Left & Right Click Colors)
  const [activeTool, setActiveTool] = useState('pencil');
  const [brushType, setBrushType] = useState('pencil');
  const [leftClickColor, setLeftClickColor] = useState('#000000');
  const [rightClickColor, setRightClickColor] = useState('#ffffff');
  const strokeColor = leftClickColor;
  const setStrokeColor = setLeftClickColor;
  const fillColor = rightClickColor;
  const setFillColor = setRightClickColor;
  const [strokeWidth, setStrokeWidth] = useState(2);
  const [brushOpacity, setBrushOpacity] = useState(1);
  const [brushHardness, setBrushHardness] = useState(100);
  const [brushSmoothing, setBrushSmoothing] = useState(50);
  const [brushCap, setBrushCap] = useState('round');
  const [selectedIds, setSelectedIds] = useState(EMPTY_ARRAY);
  const [strokeStyle, setStrokeStyle] = useState('solid');
  const [activeShape, setActiveShape] = useState('rect');
  const [aspectRatio, setAspectRatio] = useState('16:9 Cinematic');
  const [zoom, setZoom] = useState(1);

  // Status bar & feedback state derived below

  // Scene Information Panel visibility (responsive drawer/panel)
  const [isSceneInfoOpen, setIsSceneInfoOpen] = useState(window.innerWidth >= 1024);

  // Modals
  const [isMediaOpen, setIsMediaOpen] = useState(false);
  const [isOverviewOpen, setIsOverviewOpen] = useState(false);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [isExportOpen, setIsExportOpen] = useState(false);

  // Canvas Reference
  const canvasRef = useRef(null);

  // Undo / Redo History Stack
  const [history, setHistory] = useState([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const isHistoryAction = useRef(false);

  // Initial Project Load
  useEffect(() => {
    if (projectId) {
      loadProjectData(projectId);
    }
  }, [projectId]);

  const lastCommittedDataRef = useRef(null);
  const isInitializedRef = useRef(false);
  const currentProjectIdRef = useRef(projectId);

  // Reset initialization when project changes
  useEffect(() => {
    if (currentProjectIdRef.current !== projectId) {
      currentProjectIdRef.current = projectId;
      isInitializedRef.current = false;
      lastCommittedDataRef.current = null;
    }
  }, [projectId]);

  // Sync Project Storyboard Data
  useEffect(() => {
    // If incoming storyboardData matches what was just saved by this client, skip reload
    if (activeProject?.storyboardData && activeProject.storyboardData === lastCommittedDataRef.current) {
      return;
    }

    if (activeProject?.storyboardData) {
      try {
        const parsed = JSON.parse(activeProject.storyboardData);
        const normalized = normalizeStoryboardData(parsed);
        lastCommittedDataRef.current = activeProject.storyboardData;
        setPages(normalized.pages);
        setAspectRatio(normalized.aspectRatio);
        setLayers(normalized.layers);

        // Only reset activePageId and shot index on initial load
        if (!isInitializedRef.current) {
          setActivePageId(normalized.pages[0]?.id || null);
          setActiveShotIndex(0);
          setHistory([normalized.pages]);
          setHistoryIndex(0);
          isInitializedRef.current = true;
        }
        return;
      } catch (e) {
        console.warn('Failed to parse storyboardData:', e);
      }
    }

    if (!isInitializedRef.current) {
      const initial = [createDefaultPage(0)];
      setPages(initial);
      setActivePageId(initial[0].id);
      setActiveShotIndex(0);
      setHistory([initial]);
      setHistoryIndex(0);
      isInitializedRef.current = true;
    }
  }, [activeProject?.storyboardData]);

  // Current active page & shot references (strictly memoized to prevent render cascading)
  const activePage = useMemo(() => {
    return pages.find(p => p.id === activePageId) || pages[0] || null;
  }, [pages, activePageId]);

  const activeShots = useMemo(() => {
    return activePage?.shots || EMPTY_ARRAY;
  }, [activePage]);

  const activeShot = useMemo(() => {
    return activeShots[activeShotIndex] || activeShots[0] || null;
  }, [activeShots, activeShotIndex]);

  const activeElements = useMemo(() => {
    return activeShot?.elements || EMPTY_ARRAY;
  }, [activeShot]);

  const activeMetadata = useMemo(() => {
    return activeShot?.metadata || EMPTY_OBJECT;
  }, [activeShot]);

  // Derived selected elements and selection info - pure derivation, ZERO loop danger
  const selectedElements = useMemo(() => {
    if (!selectedIds.length || !activeElements.length) return EMPTY_ARRAY;
    return activeElements.filter(el => selectedIds.includes(el.id));
  }, [activeElements, selectedIds]);

  const selectionInfo = useMemo(() => {
    if (selectedElements.length === 0) return 'No selection';
    if (selectedElements.length === 1) {
      const el = selectedElements[0];
      const b = getElementBounds(el);
      return `${el.type.toUpperCase()} (${Math.round(b.width)}×${Math.round(b.height)}) at (${Math.round(b.x)}, ${Math.round(b.y)})`;
    }
    return `${selectedElements.length} objects selected`;
  }, [selectedElements]);

  const historyIndexRef = useRef(historyIndex);
  useEffect(() => {
    historyIndexRef.current = historyIndex;
  }, [historyIndex]);

  // Save changes to backend and push to undo/redo history (historyIndex decoupled to stabilize identity)
  const commitStoryboard = useCallback((newPages, newRatio = aspectRatio, pushHistory = true) => {
    setPages(newPages);
    const serialized = JSON.stringify({ pages: newPages, aspectRatio: newRatio, layers });
    lastCommittedDataRef.current = serialized;
    updateStoryboardData({ pages: newPages, aspectRatio: newRatio, layers });

    if (pushHistory && !isHistoryAction.current) {
      setHistory(prev => {
        const nextHist = prev.slice(0, historyIndexRef.current + 1);
        nextHist.push(JSON.parse(JSON.stringify(newPages)));
        if (nextHist.length > 50) nextHist.shift();
        return nextHist;
      });
      setHistoryIndex(prev => Math.min(prev + 1, 49));
    }
    isHistoryAction.current = false;
  }, [aspectRatio, layers, updateStoryboardData]);

  // History Actions: Undo & Redo
  const handleUndo = useCallback(() => {
    if (historyIndex > 0) {
      isHistoryAction.current = true;
      const targetIdx = historyIndex - 1;
      const targetPages = history[targetIdx];
      setHistoryIndex(targetIdx);
      setPages(targetPages);
      updateStoryboardData({ pages: targetPages, aspectRatio, layers });
    }
  }, [historyIndex, history, aspectRatio, layers, updateStoryboardData]);

  const handleRedo = useCallback(() => {
    if (historyIndex < history.length - 1) {
      isHistoryAction.current = true;
      const targetIdx = historyIndex + 1;
      const targetPages = history[targetIdx];
      setHistoryIndex(targetIdx);
      setPages(targetPages);
      updateStoryboardData({ pages: targetPages, aspectRatio, layers });
    }
  }, [historyIndex, history, aspectRatio, layers, updateStoryboardData]);

  // Elements Update for Active Shot
  const handleUpdateElements = useCallback((newElements) => {
    if (!activePage || !activeShot) return;

    const newPages = pages.map(p => {
      if (p.id !== activePage.id) return p;
      return {
        ...p,
        shots: p.shots.map((s, idx) => {
          if (idx !== activeShotIndex) return s;
          return { ...s, elements: newElements };
        })
      };
    });

    commitStoryboard(newPages, aspectRatio, true);
  }, [activePage, activeShot, activeShotIndex, pages, commitStoryboard, aspectRatio]);

  // Metadata Update for Active Shot
  const handleUpdateMetadata = useCallback((newMetadata) => {
    if (!activePage || !activeShot) return;

    const newPages = pages.map(p => {
      if (p.id !== activePage.id) return p;
      return {
        ...p,
        shots: p.shots.map((s, idx) => {
          if (idx !== activeShotIndex) return s;
          return { ...s, metadata: newMetadata };
        })
      };
    });

    commitStoryboard(newPages, aspectRatio, false);
  }, [activePage, activeShot, activeShotIndex, pages, commitStoryboard, aspectRatio]);

  // Page Operations
  const handleAddPage = useCallback(() => {
    const newPage = createDefaultPage(pages.length);
    const newPages = [...pages, newPage];
    commitStoryboard(newPages);
    setActivePageId(newPage.id);
    setActiveShotIndex(0);
  }, [pages, commitStoryboard]);

  const handleDuplicatePage = useCallback((pageId) => {
    const target = pages.find(p => p.id === pageId) || activePage;
    if (!target) return;

    const cloned = JSON.parse(JSON.stringify(target));
    cloned.id = `page_${Date.now()}_dup`;
    cloned.name = `${cloned.name} (Copy)`;
    cloned.shots = cloned.shots.map((s, idx) => ({ ...s, id: `shot_${Date.now()}_${idx}` }));

    const idx = pages.findIndex(p => p.id === target.id);
    const newPages = [...pages];
    newPages.splice(idx + 1, 0, cloned);

    commitStoryboard(newPages);
    setActivePageId(cloned.id);
    setActiveShotIndex(0);
  }, [pages, activePage, commitStoryboard]);

  const handleDeletePage = useCallback((pageId) => {
    if (pages.length <= 1) return;
    const newPages = pages.filter(p => p.id !== pageId);
    commitStoryboard(newPages);

    if (activePageId === pageId) {
      setActivePageId(newPages[0].id);
      setActiveShotIndex(0);
    }
  }, [pages, activePageId, commitStoryboard]);

  const handleMovePage = useCallback((index, direction) => {
    const targetIdx = index + direction;
    if (targetIdx < 0 || targetIdx >= pages.length) return;

    const newPages = [...pages];
    const [moved] = newPages.splice(index, 1);
    newPages.splice(targetIdx, 0, moved);

    commitStoryboard(newPages);
  }, [pages, commitStoryboard]);

  const handleRenamePage = useCallback((pageId, newName) => {
    const newPages = pages.map(p => p.id === pageId ? { ...p, name: newName } : p);
    commitStoryboard(newPages, aspectRatio, false);
  }, [pages, aspectRatio, commitStoryboard]);

  // Shot Operations
  const handleAddShot = useCallback(() => {
    if (!activePage) return;
    const nextShotNum = activeShots.length + 1;
    const pageNum = pages.findIndex(p => p.id === activePage.id) + 1;
    const newShot = createDefaultShot(pageNum, nextShotNum);

    const newPages = pages.map(p => {
      if (p.id !== activePage.id) return p;
      return { ...p, shots: [...p.shots, newShot] };
    });

    commitStoryboard(newPages);
    setActiveShotIndex(activeShots.length);
  }, [activePage, activeShots, pages, commitStoryboard]);

  const handleDuplicateShot = useCallback(() => {
    if (!activePage || !activeShot) return;
    const cloned = JSON.parse(JSON.stringify(activeShot));
    cloned.id = `shot_${Date.now()}_dup`;
    cloned.metadata.shot = `${parseInt(cloned.metadata.shot || '1', 10) + 1}`;

    const newPages = pages.map(p => {
      if (p.id !== activePage.id) return p;
      const updatedShots = [...p.shots];
      updatedShots.splice(activeShotIndex + 1, 0, cloned);
      return { ...p, shots: updatedShots };
    });

    commitStoryboard(newPages);
    setActiveShotIndex(activeShotIndex + 1);
  }, [activePage, activeShot, activeShotIndex, pages, commitStoryboard]);

  const handleClearShot = useCallback(() => {
    handleUpdateElements([]);
  }, [handleUpdateElements]);

  const handleDeleteShot = useCallback((indexToDelete) => {
    if (!activePage || activeShots.length <= 1) return;
    const targetIdx = indexToDelete !== undefined ? indexToDelete : activeShotIndex;
    const newShots = activeShots.filter((_, idx) => idx !== targetIdx);

    const newPages = pages.map(p => {
      if (p.id !== activePage.id) return p;
      return { ...p, shots: newShots };
    });

    commitStoryboard(newPages);
    setActiveShotIndex(prev => Math.min(prev, newShots.length - 1));
  }, [activePage, activeShots, activeShotIndex, pages, commitStoryboard]);

  const handleMoveShot = useCallback((index, direction) => {
    if (!activePage) return;
    const targetIdx = index + direction;
    if (targetIdx < 0 || targetIdx >= activeShots.length) return;

    const newShots = [...activeShots];
    const [moved] = newShots.splice(index, 1);
    newShots.splice(targetIdx, 0, moved);

    const newPages = pages.map(p => {
      if (p.id !== activePage.id) return p;
      return { ...p, shots: newShots };
    });

    commitStoryboard(newPages);
    setActiveShotIndex(targetIdx);
  }, [activePage, activeShots, pages, commitStoryboard]);

  // Layer Operations
  const handleAddLayer = useCallback(() => {
    const newLayer = {
      id: `layer_${Date.now()}`,
      name: `Layer ${layers.length + 1}`,
      hidden: false,
      locked: false
    };
    const updated = [...layers, newLayer];
    setLayers(updated);
    setActiveLayerId(newLayer.id);
    updateStoryboardData({ pages, aspectRatio, layers: updated });
  }, [layers, pages, aspectRatio, updateStoryboardData]);

  const handleDeleteLayer = useCallback((layerId) => {
    if (layers.length <= 1) return;
    const updated = layers.filter(l => l.id !== layerId);
    setLayers(updated);
    if (activeLayerId === layerId) {
      setActiveLayerId(updated[0].id);
    }
    updateStoryboardData({ pages, aspectRatio, layers: updated });
  }, [layers, activeLayerId, pages, aspectRatio, updateStoryboardData]);

  const handleDuplicateLayer = useCallback(() => {
    const currentLayer = layers.find(l => l.id === activeLayerId);
    if (!currentLayer) return;
    const newLayer = {
      id: `layer_${Date.now()}`,
      name: `${currentLayer.name} Copy`,
      hidden: false,
      locked: false
    };
    const dupElements = activeElements
      .filter(el => el.layerId === activeLayerId)
      .map(el => ({
        ...JSON.parse(JSON.stringify(el)),
        id: `el_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`,
        layerId: newLayer.id,
        x: (el.x || 0) + 15,
        y: (el.y || 0) + 15
      }));
    const updatedLayers = [...layers, newLayer];
    setLayers(updatedLayers);
    setActiveLayerId(newLayer.id);
    handleUpdateElements([...activeElements, ...dupElements]);
    updateStoryboardData({ pages, aspectRatio, layers: updatedLayers });
  }, [layers, activeLayerId, activeElements, handleUpdateElements, updateStoryboardData, pages, aspectRatio]);

  const handleToggleLayerVisibility = useCallback((layerId) => {
    const updated = layers.map(l => l.id === layerId ? { ...l, hidden: !l.hidden } : l);
    setLayers(updated);
  }, [layers]);

  const handleToggleLayerLock = useCallback((layerId) => {
    const updated = layers.map(l => l.id === layerId ? { ...l, locked: !l.locked } : l);
    setLayers(updated);
  }, [layers]);

  const handleReorderLayer = useCallback((index, direction) => {
    const targetIdx = index + direction;
    if (targetIdx < 0 || targetIdx >= layers.length) return;
    const updated = [...layers];
    const [moved] = updated.splice(index, 1);
    updated.splice(targetIdx, 0, moved);
    setLayers(updated);
  }, [layers]);

  const handleRenameLayer = useCallback((layerId, newName) => {
    const updated = layers.map(l => l.id === layerId ? { ...l, name: newName } : l);
    setLayers(updated);
  }, [layers]);

  // Global Keyboard Shortcuts
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName) || e.target.isContentEditable) {
        return;
      }

      // Undo: Ctrl + Z
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && !e.shiftKey) {
        e.preventDefault();
        handleUndo();
        return;
      }

      // Redo: Ctrl + Y or Ctrl + Shift + Z
      if (((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') ||
          ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'z')) {
        e.preventDefault();
        handleRedo();
        return;
      }

      // Select All: Ctrl + A
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'a') {
        e.preventDefault();
        canvasRef.current?.selectAll?.();
        return;
      }

      // Deselect: Escape
      if (e.key === 'Escape') {
        e.preventDefault();
        canvasRef.current?.deselectAll?.();
        return;
      }

      // Delete selected
      if (e.key === 'Delete' || e.key === 'Backspace') {
        if (canvasRef.current?.deleteSelected) {
          e.preventDefault();
          canvasRef.current.deleteSelected();
        }
        return;
      }

      // Copy: Ctrl + C
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'c') {
        canvasRef.current?.copySelected?.();
        return;
      }

      // Paste: Ctrl + V
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'v') {
        canvasRef.current?.pasteSelected?.();
        return;
      }

      // Duplicate: Ctrl + D
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'd') {
        e.preventDefault();
        canvasRef.current?.copySelected?.();
        canvasRef.current?.pasteSelected?.();
        return;
      }

      // Tool Shortcuts
      const k = e.key.toLowerCase();
      if (!e.ctrlKey && !e.metaKey && !e.altKey) {
        if (k === 'v') setActiveTool('select');
        else if (k === 'h' || k === ' ') setActiveTool('pan');
        else if (k === 'p') setActiveTool('pencil');
        else if (k === 'b') setActiveTool('brush');
        else if (k === 'e') setActiveTool('eraser');
        else if (k === 'i') setActiveTool('eyedropper');
        else if (k === 't') setActiveTool('text');
        else if (k === 'z') setActiveTool('zoom');
        else if (k === 'l') setIsLayersOpen(prev => !prev);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleUndo, handleRedo]);

  // Stable handler for selection updates
  const handleSelectionChange = useCallback((newIds) => {
    setSelectedIds((prev) => {
      if (prev.length === newIds.length && prev.every((id, idx) => id === newIds[idx])) {
        return prev;
      }
      return newIds;
    });
  }, []);

  const handleSelectColor = useCallback((hex, target = 'left') => {
    if (target === 'right') {
      setRightClickColor(hex);
    } else {
      setLeftClickColor(hex);
    }
  }, []);

  const handleAspectRatioChange = useCallback((newRatio) => {
    setAspectRatio(newRatio);
    commitStoryboard(pages, newRatio, false);
  }, [pages, commitStoryboard]);

  const handleRotate = useCallback((angle) => {
    if (angle === '90_cw') canvasRef.current?.rotateSelected?.(90);
    else if (angle === '90_ccw') canvasRef.current?.rotateSelected?.(-90);
    else if (angle === '180') canvasRef.current?.rotateSelected?.(180);
    else if (angle === 'flip_h') canvasRef.current?.rotateSelected?.(180);
  }, []);

  const handleCrop = useCallback(() => {
    canvasRef.current?.fitCanvas?.();
  }, []);

  const handleOpenImageUpload = useCallback(() => setIsMediaOpen(true), []);
  const handleToggleLayers = useCallback(() => setIsLayersOpen(prev => !prev), []);
  const handleDeleteActiveLayer = useCallback(() => handleDeleteLayer(activeLayerId), [handleDeleteLayer, activeLayerId]);
  const handleBringToFront = useCallback(() => canvasRef.current?.bringToFront?.(), []);
  const handleSendToBack = useCallback(() => canvasRef.current?.sendToBack?.(), []);
  const handleOpenOverview = useCallback(() => setIsOverviewOpen(true), []);
  const handleOpenPreview = useCallback(() => setIsPreviewOpen(true), []);
  const handleOpenExport = useCallback(() => setIsExportOpen(true), []);
  const handleOpenSettings = useCallback(() => {}, []);
  const handleToggleSidebarDrawer = useCallback(() => setIsMobileDrawerOpen(prev => !prev), []);
  const handleToggleFunctionPanel = useCallback(() => setIsFunctionPanelOpen(prev => !prev), []);

  const handleUpdateSingleElement = useCallback((arg1, arg2) => {
    if (!activePage || !activeShot) return;
    const updatesMap = typeof arg1 === 'string' ? { [arg1]: arg2 } : (arg1 || EMPTY_OBJECT);

    const newPages = pages.map(p => {
      if (p.id !== activePage.id) return p;
      return {
        ...p,
        shots: p.shots.map((s, idx) => {
          if (idx !== activeShotIndex) return s;
          return {
            ...s,
            elements: (s.elements || EMPTY_ARRAY).map(el => {
              if (updatesMap[el.id]) {
                return { ...el, ...updatesMap[el.id] };
              }
              return el;
            })
          };
        })
      };
    });
    commitStoryboard(newPages, aspectRatio, true);
  }, [activePage, activeShot, activeShotIndex, pages, commitStoryboard, aspectRatio]);

  const handleDeleteSelected = useCallback(() => {
    canvasRef.current?.deleteSelected?.();
  }, []);

  const handleDuplicateSelected = useCallback(() => {
    canvasRef.current?.copySelected?.();
    canvasRef.current?.pasteSelected?.();
  }, []);

  const handleRotateSelected = useCallback((angle) => {
    canvasRef.current?.rotateSelected?.(angle);
  }, []);

  const currentPageIndex = pages.findIndex(p => p.id === activePage?.id);

  return (
    <div className="studio-app-root">
      {/* 1. GLOBAL HEADER */}
      <Navbar />

      {/* 2. MAIN APPLICATION WORKSPACE SHELL */}
      <div className="studio-workspace-container">
        {/* App Global Sidebar */}
        <Sidebar />

        {/* Global Project Navigation Sidebar */}
        <ProjectNavPanel />

        {/* 3. DEDICATED STORYBOARD WORKSPACE (Sidebar + Function Panel + Center Stage) */}
        <div className={`storyboard-workspace-container ${isSidebarCollapsed ? 'sb-sidebar-collapsed' : 'sb-sidebar-expanded'}`}>
          {/* Mobile Backdrop for Sidebar Drawer */}
          {isMobileDrawerOpen && (
            <div
              className="sb-mobile-backdrop"
              onClick={() => setIsMobileDrawerOpen(false)}
            />
          )}

        {/* 1. DEDICATED STORYBOARD SIDEBAR */}
        <aside className={`storyboard-sidebar-col ${isSidebarCollapsed ? 'collapsed' : 'expanded'} ${isMobileDrawerOpen ? 'mobile-open' : ''}`}>
          <StoryboardSidebar
            activeFunction={activeFunction}
            onSelectFunction={(fn) => {
              if (fn === 'preview') {
                setIsPreviewOpen(true);
              } else {
                setActiveFunction(fn);
                setIsFunctionPanelOpen(true);
              }
            }}
            isCollapsed={isSidebarCollapsed}
            onToggleCollapse={() => setIsSidebarCollapsed(prev => !prev)}
            onCloseMobile={() => setIsMobileDrawerOpen(false)}
          />
        </aside>

        {/* 2. FUNCTION / PAGES SUB-PANEL */}
        {isFunctionPanelOpen && (
          <aside className={`storyboard-function-panel-col ${isMobileDrawerOpen ? 'mobile-open' : ''}`}>
            <StoryboardFunctionPanel
              activeFunction={activeFunction}
              onClose={() => setIsFunctionPanelOpen(false)}
              onSelectFunction={setActiveFunction}
              pages={pages}
              activePageId={activePage?.id}
              activeShotIndex={activeShotIndex}
              activePage={activePage}
              activeShot={activeShot}
              activeMetadata={activeMetadata}
              onChangeMetadata={handleUpdateMetadata}
              onSelectPage={(id) => {
                setActivePageId(id);
                setActiveShotIndex(0);
                setSelectedIds(EMPTY_ARRAY);
              }}
              onSelectShot={(idx) => {
                setActiveShotIndex(idx);
                setSelectedIds(EMPTY_ARRAY);
              }}
              onAddPage={handleAddPage}
              onAddShot={handleAddShot}
              onDuplicatePage={handleDuplicatePage}
              onDeletePage={handleDeletePage}
              onMovePage={handleMovePage}
              onRenamePage={handleRenamePage}
              onDuplicateShot={handleDuplicateShot}
              onDeleteShot={handleDeleteShot}
              onMoveShot={handleMoveShot}
              onClearShot={handleClearShot}
              onOpenPreview={() => setIsPreviewOpen(true)}
              onOpenOverview={() => setIsOverviewOpen(true)}
              onOpenExport={() => setIsExportOpen(true)}
              projectScenes={activeProject?.scenes || []}
              projectCharacters={activeProject?.characters || []}
            />
          </aside>
        )}

        {/* RIGHT COLUMN: Stage (Toolbar + Canvas Area + Status Bar) */}
        <div className="storyboard-stage-wrapper">
          {/* Top Row: Dedicated Storyboard Toolbar */}
          <div className="storyboard-toolbar-slot">
            <StoryboardToolbar
              activeTool={activeTool}
              setActiveTool={setActiveTool}
              brushType={brushType}
              setBrushType={setBrushType}
              brushOpacity={brushOpacity}
              setBrushOpacity={setBrushOpacity}
              brushHardness={brushHardness}
              setBrushHardness={setBrushHardness}
              brushSmoothing={brushSmoothing}
              setBrushSmoothing={setBrushSmoothing}
              brushCap={brushCap}
              setBrushCap={setBrushCap}
              leftClickColor={leftClickColor}
              setLeftClickColor={setLeftClickColor}
              rightClickColor={rightClickColor}
              setRightClickColor={setRightClickColor}
              strokeColor={strokeColor}
              setStrokeColor={setStrokeColor}
              fillColor={fillColor}
              setFillColor={setFillColor}
              strokeWidth={strokeWidth}
              setStrokeWidth={setStrokeWidth}
              strokeStyle={strokeStyle}
              setStrokeStyle={setStrokeStyle}
              activeShape={activeShape}
              setActiveShape={setActiveShape}
              aspectRatio={aspectRatio}
              setAspectRatio={handleAspectRatioChange}
              canUndo={historyIndex > 0}
              canRedo={historyIndex < history.length - 1}
              onUndo={handleUndo}
              onRedo={handleRedo}
              onRotate={handleRotate}
              onCrop={handleCrop}
              onOpenImageUpload={handleOpenImageUpload}
              onToggleLayers={handleToggleLayers}
              isLayersOpen={isLayersOpen}
              onAddLayer={handleAddLayer}
              onDuplicateLayer={handleDuplicateLayer}
              onDeleteLayer={handleDeleteActiveLayer}
              onBringToFront={handleBringToFront}
              onSendToBack={handleSendToBack}
              onOpenOverview={handleOpenOverview}
              onOpenPreview={handleOpenPreview}
              onOpenExport={handleOpenExport}
              onOpenSettings={handleOpenSettings}
              onToggleSidebarDrawer={handleToggleSidebarDrawer}
              isFunctionPanelOpen={isFunctionPanelOpen}
              onToggleFunctionPanel={handleToggleFunctionPanel}
              saveStatus={saveStatus}
            />
          </div>

          {/* Center Row: Canvas Viewport + Scene Information */}
          <div className="storyboard-canvas-row">
            <div className="canvas-viewport" style={{ position: 'relative' }}>
              {selectedElements.length > 0 && activeTool === 'select' && (
                <ObjectPropertiesBar
                  selectedElements={selectedElements}
                  layers={layers}
                  onUpdateElement={handleUpdateSingleElement}
                  onDeleteSelected={handleDeleteSelected}
                  onDuplicateSelected={handleDuplicateSelected}
                  onBringToFront={handleBringToFront}
                  onSendToBack={handleSendToBack}
                  onRotate={handleRotateSelected}
                />
              )}
              <StoryboardCanvas
                ref={canvasRef}
                elements={activeElements}
                onUpdateElements={handleUpdateElements}
                selectedIds={selectedIds}
                onSelectionChange={handleSelectionChange}
                activeTool={activeTool}
                brushType={brushType}
                brushOpacity={brushOpacity}
                brushHardness={brushHardness}
                brushSmoothing={brushSmoothing}
                brushCap={brushCap}
                leftClickColor={leftClickColor}
                rightClickColor={rightClickColor}
                strokeColor={strokeColor}
                fillColor={fillColor}
                strokeWidth={strokeWidth}
                strokeStyle={strokeStyle}
                activeShape={activeShape}
                activeLayerId={activeLayerId}
                layers={layers}
                aspectRatio={aspectRatio}
                zoom={zoom}
                setZoom={setZoom}
                onSelectColor={handleSelectColor}
              />
            </div>

            {/* Right Scene Information Panel */}
            {isSceneInfoOpen && (
              <aside className="storyboard-scene-info-col">
                <SceneInfoPanel
                  metadata={activeMetadata}
                  onChangeMetadata={handleUpdateMetadata}
                  onDuplicateShot={handleDuplicateShot}
                  onClearShot={handleClearShot}
                  shotNumber={activeShotIndex + 1}
                  totalShots={activeShots.length || 1}
                />
              </aside>
            )}
          </div>

          {/* Bottom Row: Status Bar */}
          <div className="storyboard-status-bar-slot">
            <StoryboardStatusBar
              currentPage={currentPageIndex >= 0 ? currentPageIndex + 1 : 1}
              totalPages={pages.length || 1}
              selectionInfo={selectionInfo}
              canvasWidth={
                aspectRatio === '4:3' || aspectRatio === '4:3 Standard' ? 1024 :
                aspectRatio === '1:1' || aspectRatio === '1:1 Square' ? 800 :
                aspectRatio === '9:16' || aspectRatio === '9:16 Vertical' ? 720 :
                aspectRatio === '16:9' ? 1280 :
                (typeof aspectRatio === 'string' && aspectRatio.startsWith('Custom:')) ? Number(aspectRatio.replace('Custom:', '').split('x')[0]) || 1152 :
                1152
              }
              canvasHeight={
                aspectRatio === '4:3' || aspectRatio === '4:3 Standard' ? 768 :
                aspectRatio === '1:1' || aspectRatio === '1:1 Square' ? 800 :
                aspectRatio === '9:16' || aspectRatio === '9:16 Vertical' ? 1280 :
                aspectRatio === '16:9' ? 720 :
                (typeof aspectRatio === 'string' && aspectRatio.startsWith('Custom:')) ? Number(aspectRatio.replace('Custom:', '').split('x')[1]) || 648 :
                648
              }
              activeTool={activeTool}
              zoom={zoom}
              onZoomIn={() => canvasRef.current?.zoomIn?.()}
              onZoomOut={() => canvasRef.current?.zoomOut?.()}
              onFitCanvas={() => canvasRef.current?.fitCanvas?.()}
              onResetZoom={() => canvasRef.current?.resetZoom?.()}
              saveStatus={saveStatus}
              isSceneInfoOpen={isSceneInfoOpen}
              onToggleSceneInfo={() => setIsSceneInfoOpen(prev => !prev)}
            />
          </div>
        </div>
      </div>
    </div>

      {/* Floating Layers Panel */}
      {isLayersOpen && (
        <LayersPanel
          layers={layers}
          activeLayerId={activeLayerId}
          onSelectLayer={(id) => setActiveLayerId(id)}
          onAddLayer={handleAddLayer}
          onDeleteLayer={handleDeleteLayer}
          onToggleVisibility={handleToggleLayerVisibility}
          onToggleLock={handleToggleLayerLock}
          onReorderLayer={handleReorderLayer}
          onRenameLayer={handleRenameLayer}
          onClose={() => setIsLayersOpen(false)}
        />
      )}

      {/* Modals */}
      <MediaLibraryModal
        isOpen={isMediaOpen}
        onClose={() => setIsMediaOpen(false)}
        onSelectImage={(dataUrl) => canvasRef.current?.insertImageElement?.(dataUrl)}
      />

      <OverviewModal
        isOpen={isOverviewOpen}
        onClose={() => setIsOverviewOpen(false)}
        pages={pages}
        activePageId={activePage?.id}
        activeShotIndex={activeShotIndex}
        onSelectFrame={(pId, sIdx) => {
          setActivePageId(pId);
          setActiveShotIndex(sIdx);
          setIsOverviewOpen(false);
        }}
        onDuplicatePage={handleDuplicatePage}
        onDeletePage={handleDeletePage}
      />

      <ExportModal
        isOpen={isExportOpen}
        onClose={() => setIsExportOpen(false)}
        pages={pages}
        activePage={activePage}
        activeShot={activeShot}
        projectTitle={activeProject?.name || 'Script Engine Storyboard'}
      />

      <StoryboardPreviewModal
        isOpen={isPreviewOpen}
        onClose={() => setIsPreviewOpen(false)}
        pages={pages}
        activePageId={activePage?.id}
        activeShotIndex={activeShotIndex}
        aspectRatio={aspectRatio}
        projectTitle={activeProject?.name || 'Script Engine Storyboard'}
      />
    </div>
  );
};
