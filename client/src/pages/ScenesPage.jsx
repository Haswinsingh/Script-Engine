import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useParams } from 'react-router-dom';
import { Navbar } from '../components/common/Navbar';
import { Sidebar } from '../components/common/Sidebar';
import { ProjectNavPanel } from '../components/editor/ProjectNavPanel';
import { useProject } from '../context/ProjectContext';

import { StoryboardToolbar } from '../components/storyboard/StoryboardToolbar';
import { StoryboardPagesRail } from '../components/storyboard/StoryboardPagesRail';
import { StoryboardCanvas } from '../components/storyboard/StoryboardCanvas';
import { SceneInfoPanel } from '../components/storyboard/SceneInfoPanel';
import { LayersPanel } from '../components/storyboard/LayersPanel';
import { StoryboardStatusBar } from '../components/storyboard/StoryboardStatusBar';
import { MediaLibraryModal } from '../components/storyboard/MediaLibraryModal';
import { OverviewModal } from '../components/storyboard/OverviewModal';
import { ExportModal } from '../components/storyboard/ExportModal';
import '../components/storyboard/storyboard.css';

// Default layers per storyboard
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

  // Layers State
  const [layers, setLayers] = useState(DEFAULT_LAYERS);
  const [activeLayerId, setActiveLayerId] = useState('sketch');
  const [isLayersOpen, setIsLayersOpen] = useState(false);

  // Drawing Tools State (MS Paint inspired)
  const [activeTool, setActiveTool] = useState('pencil');
  const [strokeColor, setStrokeColor] = useState('#000000');
  const [fillColor, setFillColor] = useState('none');
  const [strokeWidth, setStrokeWidth] = useState(2);
  const [strokeStyle, setStrokeStyle] = useState('solid');
  const [activeShape, setActiveShape] = useState('rect');
  const [aspectRatio, setAspectRatio] = useState('16:9 Cinematic');
  const [zoom, setZoom] = useState(1);

  // Status bar & feedback state
  const [selectionInfo, setSelectionInfo] = useState('No selection');

  // Modals
  const [isMediaOpen, setIsMediaOpen] = useState(false);
  const [isOverviewOpen, setIsOverviewOpen] = useState(false);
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

  // Sync Project Storyboard Data
  useEffect(() => {
    if (activeProject?.storyboardData) {
      try {
        const parsed = JSON.parse(activeProject.storyboardData);
        const normalized = normalizeStoryboardData(parsed);
        setPages(normalized.pages);
        setAspectRatio(normalized.aspectRatio);
        setLayers(normalized.layers);
        setActivePageId(normalized.pages[0]?.id || null);
        setActiveShotIndex(0);

        setHistory([normalized.pages]);
        setHistoryIndex(0);
        return;
      } catch (e) {
        console.warn('Failed to parse storyboardData:', e);
      }
    }

    const initial = [createDefaultPage(0)];
    setPages(initial);
    setActivePageId(initial[0].id);
    setActiveShotIndex(0);
    setHistory([initial]);
    setHistoryIndex(0);
  }, [activeProject?.storyboardData]);

  // Current active page & shot references
  const activePage = pages.find(p => p.id === activePageId) || pages[0] || null;
  const activeShots = activePage?.shots || [];
  const activeShot = activeShots[activeShotIndex] || activeShots[0] || null;
  const activeElements = activeShot?.elements || [];
  const activeMetadata = activeShot?.metadata || {};

  // Save changes to backend and push to undo/redo history
  const commitStoryboard = useCallback((newPages, newRatio = aspectRatio, pushHistory = true) => {
    setPages(newPages);
    updateStoryboardData({ pages: newPages, aspectRatio: newRatio, layers });

    if (pushHistory && !isHistoryAction.current) {
      setHistory(prev => {
        const nextHist = prev.slice(0, historyIndex + 1);
        nextHist.push(JSON.parse(JSON.stringify(newPages)));
        if (nextHist.length > 50) nextHist.shift();
        return nextHist;
      });
      setHistoryIndex(prev => Math.min(prev + 1, 49));
    }
    isHistoryAction.current = false;
  }, [aspectRatio, layers, historyIndex, updateStoryboardData]);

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

  const currentPageIndex = pages.findIndex(p => p.id === activePage?.id);

  return (
    <div className="studio-app-root storyboard-root-workspace">
      <Navbar />

      <div className="studio-workspace-container" style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
        <Sidebar />
        <ProjectNavPanel />

        <main className="dashboard-main-pane" style={{ padding: 0, display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden', flex: 1 }}>
          {/* 1. TOP TOOLBAR (MS Paint-Inspired in Dark Neon) */}
          <StoryboardToolbar
            activeTool={activeTool}
            setActiveTool={setActiveTool}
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
            setAspectRatio={(newRatio) => {
              setAspectRatio(newRatio);
              commitStoryboard(pages, newRatio, false);
            }}
            canUndo={historyIndex > 0}
            canRedo={historyIndex < history.length - 1}
            onUndo={handleUndo}
            onRedo={handleRedo}
            onRotate={(angle) => {
              if (angle === '90_cw') canvasRef.current?.rotateSelected?.(90);
              else if (angle === '90_ccw') canvasRef.current?.rotateSelected?.(-90);
              else if (angle === '180') canvasRef.current?.rotateSelected?.(180);
            }}
            onCrop={() => {
              // Reset zoom & fit
              canvasRef.current?.fitCanvas?.();
            }}
            onOpenImageUpload={() => setIsMediaOpen(true)}
            onToggleLayers={() => setIsLayersOpen(prev => !prev)}
            isLayersOpen={isLayersOpen}
            onOpenOverview={() => setIsOverviewOpen(true)}
            onOpenExport={() => setIsExportOpen(true)}
            onOpenSettings={() => {}}
            saveStatus={saveStatus}
          />

          {/* 2. THREE-PANE MAIN WORKSPACE: Left Pages | Center Canvas | Right Scene Info */}
          <div className="sb-main-body">
            {/* LEFT: Storyboard Page & Shot Navigation Panel */}
            <StoryboardPagesRail
              pages={pages}
              activePageId={activePage?.id}
              activeShotIndex={activeShotIndex}
              onSelectPage={(id) => {
                setActivePageId(id);
                setActiveShotIndex(0);
              }}
              onSelectShot={(idx) => setActiveShotIndex(idx)}
              onAddPage={handleAddPage}
              onAddShot={handleAddShot}
              onDuplicatePage={handleDuplicatePage}
              onDeletePage={handleDeletePage}
              onMovePage={handleMovePage}
              onRenamePage={handleRenamePage}
            />

            {/* CENTER: Large Pure White Drawing Canvas */}
            <StoryboardCanvas
              ref={canvasRef}
              elements={activeElements}
              onUpdateElements={handleUpdateElements}
              activeTool={activeTool}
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
              onSelectColor={(hex) => setStrokeColor(hex)}
              onSelectionChange={() => {}}
              onStatusChange={(info) => setSelectionInfo(info)}
            />

            {/* RIGHT: Storyboard Scene Information Panel */}
            <SceneInfoPanel
              metadata={activeMetadata}
              onChangeMetadata={handleUpdateMetadata}
              onDuplicateShot={handleDuplicateShot}
              onClearShot={handleClearShot}
              shotNumber={activeShotIndex + 1}
              totalShots={activeShots.length || 1}
            />
          </div>

          {/* 3. FLOATING LAYERS PANEL */}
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

          {/* 4. BOTTOM STATUS BAR */}
          <StoryboardStatusBar
            currentPage={currentPageIndex >= 0 ? currentPageIndex + 1 : 1}
            totalPages={pages.length || 1}
            selectionInfo={selectionInfo}
            canvasWidth={aspectRatio === '4:3' ? 1024 : aspectRatio === '1:1' ? 800 : aspectRatio === '16:9' ? 1280 : 1152}
            canvasHeight={aspectRatio === '4:3' ? 768 : aspectRatio === '1:1' ? 800 : aspectRatio === '16:9' ? 720 : 648}
            activeTool={activeTool}
            zoom={zoom}
            onZoomIn={() => canvasRef.current?.zoomIn?.()}
            onZoomOut={() => canvasRef.current?.zoomOut?.()}
            onFitCanvas={() => canvasRef.current?.fitCanvas?.()}
            onResetZoom={() => canvasRef.current?.resetZoom?.()}
            saveStatus={saveStatus}
          />

          {/* MODALS */}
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
        </main>
      </div>
    </div>
  );
};
