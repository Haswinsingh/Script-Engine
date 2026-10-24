import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Navbar } from '../components/common/Navbar';
import { Sidebar } from '../components/common/Sidebar';
import { ProjectNavPanel } from '../components/editor/ProjectNavPanel';
import { useProject } from '../context/ProjectContext';
import {
  Plus,
  Undo2,
  Redo2,
  ZoomIn,
  ZoomOut,
  HelpCircle,
  Layers,
  Sliders,
  Flag,
  Search,
  X,
  CheckCircle2,
  Clock,
  ArrowLeft,
  MoreHorizontal
} from 'lucide-react';

import { BrainstormPanel } from '../components/beatsheet/BrainstormPanel';
import { StoryMapTimeline } from '../components/beatsheet/StoryMapTimeline';
import { BeatModal } from '../components/beatsheet/BeatModal';
import { ActManagementModal } from '../components/beatsheet/ActManagementModal';
import { StructureMarkerModal } from '../components/beatsheet/StructureMarkerModal';
import { SequenceModal } from '../components/beatsheet/SequenceModal';
import { MultiSelectToolbar } from '../components/beatsheet/MultiSelectToolbar';
import { BeatContextMenu } from '../components/beatsheet/BeatContextMenu';
import { BeatSheetOnboarding } from '../components/beatsheet/BeatSheetOnboarding';
import { JumpToActDropdown } from '../components/beatsheet/JumpToActDropdown';
import { PremiumSelect } from '../components/common/PremiumSelect';
import { useBeatSheetHistory } from '../components/beatsheet/useBeatSheetHistory';
import {
  DEFAULT_ACTS,
  DEFAULT_STRUCTURE_POINTS,
  BEAT_COLORS
} from '../components/beatsheet/beatSheetConstants';
import '../components/beatsheet/beatsheet.css';

export const BeatSheetPage = () => {
  const { projectId } = useParams();
  const navigate = useNavigate();

  const {
    activeProject,
    storyBeats,
    setStoryBeats,
    addStoryBeat,
    updateStoryBeat,
    batchUpdateStoryBeats,
    deleteStoryBeat,
    updateBeatSheetConfig,
    saveStatus,
    loadProjectData
  } = useProject();

  // Load project on mount
  useEffect(() => {
    if (projectId) {
      loadProjectData(projectId);
    }
  }, [projectId]);

  // Read config from project or fallback
  const beatSheetConfig = activeProject?.beatSheetConfig || {};
  const acts = beatSheetConfig.acts && beatSheetConfig.acts.length > 0
    ? beatSheetConfig.acts
    : DEFAULT_ACTS;
  const structurePoints = beatSheetConfig.structurePoints || DEFAULT_STRUCTURE_POINTS;
  const sequences = beatSheetConfig.sequences || [];

  // Viewport layout states
  const [brainstormWidth, setBrainstormWidth] = useState(320);
  const [isBrainstormCollapsed, setIsBrainstormCollapsed] = useState(false);
  const [zoomScale, setZoomScale] = useState(1);
  const [mobileActiveTab, setMobileActiveTab] = useState('timeline'); // 'brainstorm' | 'timeline'
  const isDraggingSplitRef = useRef(false);

  // Search and quick filtering
  const [searchQuery, setSearchQuery] = useState('');
  const [filterColor, setFilterColor] = useState('');
  const [jumpAct, setJumpAct] = useState('');

  // Selection state
  const [selectedBeatIds, setSelectedBeatIds] = useState([]);

  // Modals state
  const [beatModalOpen, setBeatModalOpen] = useState(false);
  const [editingBeat, setEditingBeat] = useState(null);
  const [preselectedAct, setPreselectedAct] = useState(null);
  const [preselectedPage, setPreselectedPage] = useState(null);

  const [actModalOpen, setActModalOpen] = useState(false);
  const [structureModalOpen, setStructureModalOpen] = useState(false);
  const [sequenceModalOpen, setSequenceModalOpen] = useState(false);
  const [onboardingOpen, setOnboardingOpen] = useState(false);
  const [overflowOpen, setOverflowOpen] = useState(false);
  const overflowMenuRef = useRef(null);

  // Close overflow actions menu on click outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (overflowMenuRef.current && !overflowMenuRef.current.contains(e.target)) {
        setOverflowOpen(false);
      }
    };
    if (overflowOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [overflowOpen]);

  // Context menu state
  const [contextMenu, setContextMenu] = useState({
    isOpen: false,
    x: 0,
    y: 0,
    beat: null
  });

  // Undo / Redo history engine
  const handleRestoreState = useCallback(async (targetBeats) => {
    if (!targetBeats || !projectId) return;
    setStoryBeats(targetBeats);
    await batchUpdateStoryBeats(projectId, targetBeats);
  }, [projectId, setStoryBeats, batchUpdateStoryBeats]);

  const { recordChange, undo, redo, canUndo, canRedo } = useBeatSheetHistory(
    storyBeats,
    handleRestoreState
  );

  // Filtered beats based on global search & color filter
  const filteredBeats = useMemo(() => {
    return storyBeats.filter((b) => {
      const matchesSearch =
        !searchQuery ||
        b.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (b.description && b.description.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (b.character && b.character.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (b.location && b.location.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (b.tags && b.tags.some((t) => t.toLowerCase().includes(searchQuery.toLowerCase())));

      const matchesColor = !filterColor || b.color === filterColor;
      return matchesSearch && matchesColor;
    });
  }, [storyBeats, searchQuery, filterColor]);

  // Separate unassigned (brainstorm) beats from assigned timeline beats
  const brainstormBeats = useMemo(() => {
    return filteredBeats.filter((b) => !b.act || b.pageStart == null);
  }, [filteredBeats]);

  const timelineBeats = useMemo(() => {
    return filteredBeats.filter((b) => b.act && b.pageStart != null);
  }, [filteredBeats]);

  // Auto show onboarding guide on first visit if no beats exist yet
  useEffect(() => {
    const hasSeen = localStorage.getItem('beatsheet_onboarding_viewed');
    if (!hasSeen && storyBeats.length === 0) {
      setOnboardingOpen(true);
      localStorage.setItem('beatsheet_onboarding_viewed', 'true');
    }
  }, [storyBeats.length]);

  // --------------------------------------------------------------------------
  // Draggable Split Divider Logic
  // --------------------------------------------------------------------------
  const startSplitResize = (e) => {
    e.preventDefault();
    isDraggingSplitRef.current = true;
    document.body.style.cursor = 'col-resize';
    document.body.style.userSelect = 'none';

    const handleMouseMove = (moveEvent) => {
      if (!isDraggingSplitRef.current) return;
      const calculatedWidth = moveEvent.clientX - 304;
      if (calculatedWidth >= 220 && calculatedWidth <= 520) {
        setBrainstormWidth(calculatedWidth);
      }
    };

    const handleMouseUp = () => {
      isDraggingSplitRef.current = false;
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
  };

  // --------------------------------------------------------------------------
  // Beat Selection Handlers
  // --------------------------------------------------------------------------
  const handleSelectBeat = (beat, e) => {
    const beatId = beat._id || beat.id;
    if (!beatId) return;
    const isMulti = e?.metaKey || e?.ctrlKey || e?.shiftKey;
    if (isMulti) {
      setSelectedBeatIds((prev) =>
        prev.includes(beatId) ? prev.filter((id) => id !== beatId) : [...prev, beatId]
      );
    } else {
      setSelectedBeatIds([beatId]);
    }
  };

  const handleClearSelection = () => {
    setSelectedBeatIds([]);
  };

  // --------------------------------------------------------------------------
  // Beat CRUD Handlers
  // --------------------------------------------------------------------------
  const handleOpenCreateModal = (actName = null, pageNum = null) => {
    setEditingBeat(null);
    setPreselectedAct(actName);
    setPreselectedPage(pageNum);
    setBeatModalOpen(true);
  };

  const handleEditBeat = (beat) => {
    setEditingBeat(beat);
    setPreselectedAct(beat.act || null);
    setPreselectedPage(beat.pageStart || null);
    setBeatModalOpen(true);
  };

  const handleSaveBeat = async (beatData) => {
    if (editingBeat) {
      const beatId = editingBeat._id || editingBeat.id;
      await updateStoryBeat(beatId, beatData);
      const nextBeats = storyBeats.map((b) => ((b._id || b.id) === beatId ? { ...b, ...beatData } : b));
      recordChange(nextBeats);
    } else {
      const newBeat = await addStoryBeat(projectId, beatData);
      if (newBeat) {
        recordChange([...storyBeats, newBeat]);
      }
    }
    setBeatModalOpen(false);
    setEditingBeat(null);
  };

  const handleDeleteBeat = async (beatOrId) => {
    const beatId = typeof beatOrId === 'string' ? beatOrId : (beatOrId?._id || beatOrId?.id);
    if (!beatId) return;
    await deleteStoryBeat(beatId);
    setSelectedBeatIds((prev) => prev.filter((id) => id !== beatId));
    recordChange(storyBeats.filter((b) => (b._id || b.id) !== beatId));
  };

  const handleDuplicateBeat = async (beat) => {
    const duplicateData = {
      title: `${beat.title} (Copy)`,
      description: beat.description || '',
      act: beat.act || null,
      pageStart: beat.pageStart || null,
      pageEnd: beat.pageEnd || null,
      color: beat.color || '#00E5FF',
      image: beat.image || '',
      tags: beat.tags ? [...beat.tags] : [],
      storyline: beat.storyline || '',
      character: beat.character || '',
      location: beat.location || '',
      notes: beat.notes || ''
    };
    const created = await addStoryBeat(projectId, duplicateData);
    if (created) {
      recordChange([...storyBeats, created]);
    }
  };

  // --------------------------------------------------------------------------
  // Drag-and-Drop & Resizing Handlers
  // --------------------------------------------------------------------------
  const handleDropToBrainstorm = async (beatId) => {
    const targetBeat = storyBeats.find((b) => (b._id || b.id) === beatId);
    if (!targetBeat) return;

    const updated = {
      act: null,
      pageStart: null,
      pageEnd: null
    };

    await updateStoryBeat(beatId, updated);
    const nextBeats = storyBeats.map((b) => ((b._id || b.id) === beatId ? { ...b, ...updated } : b));
    recordChange(nextBeats);
  };

  const handleDropBeatToPage = async (beatId, actName, pageNum) => {
    const targetBeat = storyBeats.find((b) => (b._id || b.id) === beatId);
    if (!targetBeat) return;

    const duration =
      targetBeat.pageEnd && targetBeat.pageStart
        ? Math.max(0, targetBeat.pageEnd - targetBeat.pageStart)
        : 0;

    const updated = {
      act: actName,
      pageStart: pageNum,
      pageEnd: pageNum + duration
    };

    await updateStoryBeat(beatId, updated);
    const nextBeats = storyBeats.map((b) => ((b._id || b.id) === beatId ? { ...b, ...updated } : b));
    recordChange(nextBeats);
  };

  const handleResizeBeat = async (beatId, newPageStart, newPageEnd) => {
    const updated = {
      pageStart: newPageStart,
      pageEnd: newPageEnd
    };

    await updateStoryBeat(beatId, updated);
    const nextBeats = storyBeats.map((b) => ((b._id || b.id) === beatId ? { ...b, ...updated } : b));
    recordChange(nextBeats);
  };

  // --------------------------------------------------------------------------
  // Bulk Selection Operations
  // --------------------------------------------------------------------------
  const handleBulkMove = async ({ act, pageStart }) => {
    if (selectedBeatIds.length === 0) return;

    const updatedList = storyBeats
      .filter((b) => selectedBeatIds.includes(b._id || b.id))
      .map((b, idx) => ({
        ...b,
        act: act || null,
        pageStart: act ? (pageStart || 1) + idx : null,
        pageEnd: act ? (pageStart || 1) + idx : null
      }));

    await batchUpdateStoryBeats(projectId, updatedList);
    const updatedMap = new Map(updatedList.map((b) => [b._id || b.id, b]));
    const nextBeats = storyBeats.map((b) => (updatedMap.has(b._id || b.id) ? updatedMap.get(b._id || b.id) : b));
    recordChange(nextBeats);
    setSelectedBeatIds([]);
  };

  const handleBulkColor = async (colorHex) => {
    if (selectedBeatIds.length === 0) return;

    const updatedList = storyBeats
      .filter((b) => selectedBeatIds.includes(b._id || b.id))
      .map((b) => ({ ...b, color: colorHex }));

    await batchUpdateStoryBeats(projectId, updatedList);
    const updatedMap = new Map(updatedList.map((b) => [b._id || b.id, b]));
    const nextBeats = storyBeats.map((b) => (updatedMap.has(b._id || b.id) ? updatedMap.get(b._id || b.id) : b));
    recordChange(nextBeats);
  };

  const handleBulkDuplicate = async () => {
    if (selectedBeatIds.length === 0) return;

    const duplicated = [];
    for (const id of selectedBeatIds) {
      const b = storyBeats.find((beat) => (beat._id || beat.id) === id);
      if (b) {
        const created = await addStoryBeat(projectId, {
          title: `${b.title} (Copy)`,
          description: b.description || '',
          act: b.act || null,
          pageStart: b.pageStart || null,
          pageEnd: b.pageEnd || null,
          color: b.color || '#00E5FF',
          image: b.image || '',
          tags: b.tags ? [...b.tags] : [],
          storyline: b.storyline || '',
          character: b.character || '',
          location: b.location || '',
          notes: b.notes || ''
        });
        if (created) duplicated.push(created);
      }
    }
    if (duplicated.length > 0) {
      recordChange([...storyBeats, ...duplicated]);
    }
    setSelectedBeatIds([]);
  };

  const handleBulkDelete = async () => {
    if (selectedBeatIds.length === 0) return;
    if (!window.confirm(`Delete ${selectedBeatIds.length} selected beats?`)) return;

    for (const id of selectedBeatIds) {
      await deleteStoryBeat(id);
    }
    const nextBeats = storyBeats.filter((b) => !selectedBeatIds.includes(b._id || b.id));
    recordChange(nextBeats);
    setSelectedBeatIds([]);
  };

  // --------------------------------------------------------------------------
  // Context Menu Handlers
  // --------------------------------------------------------------------------
  const handleContextMenu = (e, beat) => {
    e.preventDefault();
    e.stopPropagation();
    setContextMenu({
      isOpen: true,
      x: e.clientX,
      y: e.clientY,
      beat
    });
  };

  const closeContextMenu = () => {
    setContextMenu((prev) => ({ ...prev, isOpen: false, beat: null }));
  };

  // --------------------------------------------------------------------------
  // Script Editor Navigation
  // --------------------------------------------------------------------------
  const handleOpenInScript = (beat) => {
    const page = beat.pageStart || 1;
    navigate(`/projects/${projectId}/editor?page=${page}`);
  };

  // --------------------------------------------------------------------------
  // Act, Sequence, Structure Point Config Saves
  // --------------------------------------------------------------------------
  const handleSaveActs = async (newActs) => {
    const newConfig = {
      ...beatSheetConfig,
      acts: newActs
    };
    await updateBeatSheetConfig(newConfig);
    setActModalOpen(false);
  };

  const handleSaveStructurePoints = async (newPoints) => {
    const newConfig = {
      ...beatSheetConfig,
      structurePoints: newPoints
    };
    await updateBeatSheetConfig(newConfig);
    setStructureModalOpen(false);
  };

  const handleSaveSequences = async (newSequences) => {
    const newConfig = {
      ...beatSheetConfig,
      sequences: newSequences
    };
    await updateBeatSheetConfig(newConfig);
    setSequenceModalOpen(false);
  };

  // Jump to act scroll handler
  const handleJumpActChange = (actName) => {
    setJumpAct(actName);
    if (!actName) return;
    const targetId = `timeline-act-${actName.replace(/\s+/g, '-').toLowerCase()}`;
    const el = document.getElementById(targetId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'start' });
    }
  };

  // Zoom controls
  const handleZoomIn = () => {
    setZoomScale((prev) => Math.min(1.4, Number((prev + 0.1).toFixed(1))));
  };

  const handleZoomOut = () => {
    setZoomScale((prev) => Math.max(0.6, Number((prev - 0.1).toFixed(1))));
  };

  const handleResetZoom = () => {
    setZoomScale(1);
  };

  const projectTitle = activeProject?.title || 'Screenplay Project';

  return (
    <div className="studio-app-root">
      <Navbar />

      <div
        className="studio-workspace-container"
        style={{ display: 'flex', flex: 1, overflow: 'hidden' }}
      >
        {/* App Global Sidebar */}
        <Sidebar />

        {/* Project Navigation Sidebar */}
        <ProjectNavPanel />

        {/* Professional Beat Sheet Main Surface */}
        <main className="beat-sheet-root">
          {/* Header Action Bar - 3 Dedicated Logical Groups */}
          <header className="beat-sheet-header-pane">
            {/* 1. Left Group: Navigation & Document Identity */}
            <div className="beat-toolbar-section beat-toolbar-left">
              <button
                className="beat-header-back-btn"
                onClick={() => navigate(`/projects/${projectId}/editor`)}
                title="Back to Script Editor"
              >
                <ArrowLeft size={14} className="back-btn-icon" />
                <span className="back-btn-text">Script Editor</span>
              </button>

              <div className="beat-header-divider" />

              {/* Title & Metadata Container */}
              <div className="beat-identity-container">
                <div className="beat-title-row">
                  <span className="beat-project-eyebrow" title={projectTitle}>{projectTitle}</span>
                  <span className="beat-title-separator">•</span>
                  <h1 className="beat-page-heading">Beat Sheet</h1>
                </div>
                <div className="beat-header-status-row">
                  <span className="beat-status-badge total" title={`${storyBeats.length} total beats`}>
                    <span className="badge-count">{storyBeats.length}</span>
                    <span className="badge-label">{storyBeats.length === 1 ? 'Beat' : 'Beats'}</span>
                  </span>
                  <span className="beat-status-badge timeline" title={`${timelineBeats.length} on timeline`}>
                    <span className="status-dot cyan" />
                    <span className="badge-count">{timelineBeats.length}</span>
                    <span className="badge-label">timeline</span>
                  </span>
                  <span className="beat-status-badge brainstorm" title={`${brainstormBeats.length} unassigned`}>
                    <span className="status-dot amber" />
                    <span className="badge-count">{brainstormBeats.length}</span>
                    <span className="badge-label">unassigned</span>
                  </span>
                </div>
              </div>

              <div className="beat-header-divider" />

              {/* Undo / Redo controls */}
              <div className="beat-history-cluster">
                <button
                  className="beat-icon-btn"
                  onClick={undo}
                  disabled={!canUndo}
                  title="Undo change (Ctrl+Z)"
                >
                  <Undo2 size={13} />
                </button>
                <button
                  className="beat-icon-btn"
                  onClick={redo}
                  disabled={!canRedo}
                  title="Redo change (Ctrl+Y)"
                >
                  <Redo2 size={13} />
                </button>
              </div>

              {/* Save Status Indicator */}
              <div className={`beat-save-status-pill ${saveStatus === 'Saving...' ? 'saving' : 'saved'}`} title={saveStatus}>
                {saveStatus === 'Saving...' ? (
                  <>
                    <Clock size={12} className="spin" />
                    <span className="save-status-text">Saving...</span>
                  </>
                ) : (
                  <>
                    <CheckCircle2 size={12} />
                    <span className="save-status-text">Saved</span>
                  </>
                )}
              </div>
            </div>

            {/* 2. Center Group: Search & Navigation */}
            <div className="beat-toolbar-section beat-toolbar-center">
              {/* Quick Search */}
              <div className="beat-search-bar">
                <Search size={13} className="search-icon" />
                <input
                  type="text"
                  placeholder="Search beats, tags, characters..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="beat-search-input"
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery('')}
                    className="clear-search-btn"
                    title="Clear filter"
                  >
                    <X size={12} />
                  </button>
                )}
              </div>

              {/* Color Filter Dropdown */}
              <div style={{ width: '135px' }}>
                <PremiumSelect
                  value={filterColor}
                  onChange={(val) => setFilterColor(typeof val === 'string' ? val : val.target.value)}
                  options={[
                    { value: '', label: 'All Colors' },
                    ...BEAT_COLORS.map((c) => ({ value: c.hex, label: c.label }))
                  ]}
                  size="sm"
                  placeholder="All Colors"
                />
              </div>

              {/* Jump to Act Dropdown */}
              <JumpToActDropdown
                acts={acts}
                selectedAct={jumpAct}
                onSelectAct={handleJumpActChange}
              />

              <div className="beat-header-divider" />

              {/* Zoom Controls */}
              <div className="beat-zoom-control">
                <button className="zoom-btn" onClick={handleZoomOut} title="Zoom Out Timeline">
                  <ZoomOut size={13} />
                </button>
                <span className="zoom-label" onClick={handleResetZoom} title="Reset zoom (100%)">
                  {Math.round(zoomScale * 100)}%
                </span>
                <button className="zoom-btn" onClick={handleZoomIn} title="Zoom In Timeline">
                  <ZoomIn size={13} />
                </button>
              </div>
            </div>

            {/* 3. Right Group: Actions & CTA */}
            <div className="beat-toolbar-section beat-toolbar-right">
              {/* Full Desktop Action Buttons */}
              <div className="beat-actions-desktop">
                <button
                  className="beat-header-action-btn"
                  onClick={() => setActModalOpen(true)}
                  title="Configure Acts & Page Ranges"
                >
                  <Layers size={13} color="#00D9FF" />
                  <span className="action-btn-label">Manage Acts</span>
                </button>

                <button
                  className="beat-header-action-btn"
                  onClick={() => setSequenceModalOpen(true)}
                  title="Subdivide Acts into Sequences"
                >
                  <Sliders size={13} color="#8257FF" />
                  <span className="action-btn-label">Sequences</span>
                </button>

                <button
                  className="beat-header-action-btn"
                  onClick={() => setStructureModalOpen(true)}
                  title="Story Structure Pins & Milestones"
                >
                  <Flag size={13} color="#F59E0B" />
                  <span className="action-btn-label">Pins</span>
                </button>

                <button
                  className="beat-header-action-btn icon-only"
                  onClick={() => setOnboardingOpen(true)}
                  title="Screenplay Beat Sheet Guide"
                >
                  <HelpCircle size={14} />
                </button>
              </div>

              {/* Responsive Overflow Actions Menu for Narrower Widths */}
              <div className="beat-actions-overflow-wrapper" ref={overflowMenuRef}>
                <button
                  type="button"
                  className={`beat-header-action-btn icon-only beat-overflow-trigger ${overflowOpen ? 'active' : ''}`}
                  onClick={() => setOverflowOpen(!overflowOpen)}
                  title="More actions"
                  aria-expanded={overflowOpen}
                  aria-haspopup="true"
                >
                  <MoreHorizontal size={14} />
                </button>

                {overflowOpen && (
                  <div className="beat-overflow-dropdown-menu" role="menu">
                    <div className="beat-overflow-menu-header">WORKSPACE ACTIONS</div>
                    <button
                      className="beat-overflow-item"
                      role="menuitem"
                      onClick={() => {
                        setActModalOpen(true);
                        setOverflowOpen(false);
                      }}
                    >
                      <Layers size={14} color="#00D9FF" />
                      <span>Manage Acts & Pages</span>
                    </button>
                    <button
                      className="beat-overflow-item"
                      role="menuitem"
                      onClick={() => {
                        setSequenceModalOpen(true);
                        setOverflowOpen(false);
                      }}
                    >
                      <Sliders size={14} color="#8257FF" />
                      <span>Story Sequences</span>
                    </button>
                    <button
                      className="beat-overflow-item"
                      role="menuitem"
                      onClick={() => {
                        setStructureModalOpen(true);
                        setOverflowOpen(false);
                      }}
                    >
                      <Flag size={14} color="#F59E0B" />
                      <span>Structure Pins & Milestones</span>
                    </button>
                    <div className="beat-overflow-divider" />
                    <button
                      className="beat-overflow-item"
                      role="menuitem"
                      onClick={() => {
                        setOnboardingOpen(true);
                        setOverflowOpen(false);
                      }}
                    >
                      <HelpCircle size={14} />
                      <span>Beat Sheet Guide</span>
                    </button>
                  </div>
                )}
              </div>

              {/* Primary + Add Beat CTA */}
              <button
                className="beat-primary-cta"
                onClick={() => handleOpenCreateModal()}
                title="Add a new story beat"
              >
                <Plus size={15} />
                <span>Add Beat</span>
              </button>
            </div>
          </header>

          {/* Mobile Tab Toggle (< 900px) */}
          <div className="beat-mobile-tabs-bar">
            <div className="beat-mobile-segmented">
              <button
                className={`mobile-segment-btn ${mobileActiveTab === 'brainstorm' ? 'active' : ''}`}
                onClick={() => setMobileActiveTab('brainstorm')}
              >
                💡 Brainstorm ({brainstormBeats.length})
              </button>
              <button
                className={`mobile-segment-btn ${mobileActiveTab === 'timeline' ? 'active' : ''}`}
                onClick={() => setMobileActiveTab('timeline')}
              >
                🗺️ Story Map ({timelineBeats.length})
              </button>
            </div>
          </div>

          {/* Dual-Pane Workspace */}
          <div className="beat-sheet-workspace-split">
            {/* Left Brainstorm Panel (Unassigned ideas) */}
            <div
              className={`brainstorm-split-wrapper ${
                mobileActiveTab === 'brainstorm' ? 'mobile-visible' : 'mobile-hidden'
              }`}
              style={{
                width: isBrainstormCollapsed ? 44 : brainstormWidth,
                flexShrink: 0,
                height: '100%',
                overflow: 'hidden'
              }}
            >
              <BrainstormPanel
                beats={brainstormBeats}
                isCollapsed={isBrainstormCollapsed}
                onToggleCollapse={() => setIsBrainstormCollapsed(!isBrainstormCollapsed)}
                onAddBeat={() => handleOpenCreateModal(null, null)}
                onSelectBeat={handleSelectBeat}
                selectedBeatIds={selectedBeatIds}
                onEditBeat={handleEditBeat}
                onDuplicateBeat={handleDuplicateBeat}
                onDeleteBeat={handleDeleteBeat}
                onDropToBrainstorm={handleDropToBrainstorm}
                onContextMenu={handleContextMenu}
                width={brainstormWidth}
                zoomScale={zoomScale}
              />
            </div>

            {/* Draggable Split Resizer Bar */}
            {!isBrainstormCollapsed && (
              <div
                className="beat-split-resizer"
                onMouseDown={startSplitResize}
                title="Drag to resize Brainstorm area"
              />
            )}

            {/* Right Story Map Timeline Pane */}
            <div
              className={`storymap-split-wrapper ${
                mobileActiveTab === 'timeline' ? 'mobile-visible' : 'mobile-hidden'
              }`}
              style={{
                flex: 1,
                minWidth: 0,
                height: '100%',
                overflow: 'hidden',
                display: 'flex'
              }}
            >
              <StoryMapTimeline
                acts={acts}
                sequences={sequences}
                structurePoints={structurePoints}
                beats={storyBeats}
                selectedBeatIds={selectedBeatIds}
                onSelectBeat={handleSelectBeat}
                onAddBeatToPage={(actName, pageNum) => handleOpenCreateModal(actName, pageNum)}
                onEditBeat={handleEditBeat}
                onDuplicateBeat={handleDuplicateBeat}
                onDeleteBeat={handleDeleteBeat}
                onOpenInScript={handleOpenInScript}
                onContextMenu={handleContextMenu}
                onEditAct={() => setActModalOpen(true)}
                onAddSequence={() => setSequenceModalOpen(true)}
                onAddStructurePoint={() => setStructureModalOpen(true)}
                onDropBeatToPage={handleDropBeatToPage}
                onResizeBeat={handleResizeBeat}
                zoomScale={zoomScale}
              />
            </div>
          </div>

          {/* Floating Multi-Select Toolbar */}
          <MultiSelectToolbar
            selectedCount={selectedBeatIds.length}
            acts={acts}
            onClearSelection={handleClearSelection}
            onBulkMove={handleBulkMove}
            onBulkColor={handleBulkColor}
            onBulkDuplicate={handleBulkDuplicate}
            onBulkDelete={handleBulkDelete}
          />

          {/* Right-Click Context Menu */}
          {contextMenu.isOpen && (
            <BeatContextMenu
              x={contextMenu.x}
              y={contextMenu.y}
              beat={contextMenu.beat}
              acts={acts}
              onClose={closeContextMenu}
              onEdit={(beat) => {
                closeContextMenu();
                handleEditBeat(beat);
              }}
              onDuplicate={(beat) => {
                closeContextMenu();
                handleDuplicateBeat(beat);
              }}
              onDelete={(beatOrId) => {
                closeContextMenu();
                handleDeleteBeat(beatOrId);
              }}
              onOpenInScript={(beat) => {
                closeContextMenu();
                handleOpenInScript(beat);
              }}
              onMoveToBrainstorm={(beatOrId) => {
                closeContextMenu();
                const id = typeof beatOrId === 'string' ? beatOrId : (beatOrId?._id || beatOrId?.id);
                handleDropToBrainstorm(id);
              }}
              onChangeColor={(beatOrId, colorHex) => {
                closeContextMenu();
                const id = typeof beatOrId === 'string' ? beatOrId : (beatOrId?._id || beatOrId?.id);
                updateStoryBeat(id, { color: colorHex });
                const nextBeats = storyBeats.map((b) =>
                  (b._id || b.id) === id ? { ...b, color: colorHex } : b
                );
                recordChange(nextBeats);
              }}
              onMoveToPage={(beatOrId, actName, pageNum) => {
                closeContextMenu();
                const id = typeof beatOrId === 'string' ? beatOrId : (beatOrId?._id || beatOrId?.id);
                handleDropBeatToPage(id, actName, pageNum);
              }}
            />
          )}

          {/* Create & Edit Beat Modal */}
          <BeatModal
            isOpen={beatModalOpen}
            onClose={() => {
              setBeatModalOpen(false);
              setEditingBeat(null);
            }}
            onSave={handleSaveBeat}
            initialBeat={editingBeat}
            acts={acts}
            sequences={sequences}
            preselectedAct={preselectedAct}
            preselectedPage={preselectedPage}
          />

          {/* Act Management Modal */}
          <ActManagementModal
            isOpen={actModalOpen}
            onClose={() => setActModalOpen(false)}
            acts={acts}
            onSaveActs={handleSaveActs}
          />

          {/* Structure Markers Modal */}
          <StructureMarkerModal
            isOpen={structureModalOpen}
            onClose={() => setStructureModalOpen(false)}
            structurePoints={structurePoints}
            onSaveStructurePoints={handleSaveStructurePoints}
          />

          {/* Sequences Modal */}
          <SequenceModal
            isOpen={sequenceModalOpen}
            onClose={() => setSequenceModalOpen(false)}
            acts={acts}
            sequences={sequences}
            onSaveSequences={handleSaveSequences}
          />

          {/* Interactive Onboarding Guide Modal */}
          <BeatSheetOnboarding
            isOpen={onboardingOpen}
            onClose={() => setOnboardingOpen(false)}
          />
        </main>
      </div>
    </div>
  );
};
