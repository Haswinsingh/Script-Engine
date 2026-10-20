import React from 'react';
import {
  LayoutGrid,
  Clapperboard,
  Focus,
  Users,
  MapPin,
  Package,
  Camera,
  FileText,
  Clock,
  Play,
  X,
  ChevronLeft,
  Eye,
  Download
} from 'lucide-react';

import { StoryboardPagesRail } from './StoryboardPagesRail';
import { CameraControls } from './CameraControls';
import { SceneManager } from './SceneManager';
import { ShotManager } from './ShotManager';
import { CharacterManager } from './CharacterManager';
import { LocationManager } from './LocationManager';
import { PropManager } from './PropManager';
import { NotesManager } from './NotesManager';
import { StoryboardTimeline } from './StoryboardTimeline';

const FUNCTION_TITLES = {
  storyboard: { title: 'BOARDS & PAGES', icon: LayoutGrid },
  scenes: { title: 'SCENE MANAGER', icon: Clapperboard },
  shots: { title: 'SHOT MANAGER', icon: Focus },
  characters: { title: 'CHARACTERS', icon: Users },
  locations: { title: 'LOCATIONS', icon: MapPin },
  props: { title: 'PROPS & ASSETS', icon: Package },
  camera: { title: 'CAMERA CONTROLS', icon: Camera },
  notes: { title: 'PRODUCTION NOTES', icon: FileText },
  timeline: { title: 'TIMELINE / SEQUENCE', icon: Clock },
  preview: { title: 'PREVIEW MODE', icon: Play }
};

export const StoryboardFunctionPanel = ({
  activeFunction = 'storyboard',
  onClose = () => {},
  onSelectFunction = () => {},
  // Pages & Shots props
  pages = [],
  activePageId = null,
  activeShotIndex = 0,
  activePage = null,
  activeShot = null,
  activeMetadata = {},
  onChangeMetadata = () => {},
  onSelectPage = () => {},
  onSelectShot = () => {},
  onAddPage = () => {},
  onAddShot = () => {},
  onDuplicatePage = () => {},
  onDeletePage = () => {},
  onMovePage = () => {},
  onRenamePage = () => {},
  onDuplicateShot = () => {},
  onDeleteShot = () => {},
  onMoveShot = () => {},
  onClearShot = () => {},
  onOpenPreview = () => {},
  onOpenOverview = () => {},
  onOpenExport = () => {},
  projectScenes = [],
  projectCharacters = []
}) => {
  const meta = FUNCTION_TITLES[activeFunction] || FUNCTION_TITLES.storyboard;
  const Icon = meta.icon;

  return (
    <aside className="sb-function-panel">
      {/* Function Panel Header */}
      <div className="sb-function-panel-header">
        <div className="flex items-center gap-2 min-w-0">
          <Icon size={14} className="text-cyan-400 flex-shrink-0" />
          <span className="sb-function-panel-title truncate">{meta.title}</span>
        </div>

        <div className="flex items-center gap-1 flex-shrink-0">
          {activeFunction !== 'storyboard' && (
            <button
              type="button"
              className="sb-btn-back-boards"
              onClick={() => onSelectFunction('storyboard')}
              title="Return to Storyboard Pages"
            >
              <ChevronLeft size={12} />
              <span>Boards</span>
            </button>
          )}

          <button
            type="button"
            className="sb-page-action-icon-btn"
            onClick={onClose}
            title="Collapse Function Panel"
            aria-label="Collapse Function Panel"
          >
            <X size={13} />
          </button>
        </div>
      </div>

      {/* Function Panel Content Body */}
      <div className="sb-function-panel-body">
        {activeFunction === 'storyboard' && (
          <StoryboardPagesRail
            pages={pages}
            activePageId={activePageId}
            activeShotIndex={activeShotIndex}
            onSelectPage={onSelectPage}
            onSelectShot={onSelectShot}
            onAddPage={onAddPage}
            onAddShot={onAddShot}
            onDuplicatePage={onDuplicatePage}
            onDeletePage={onDeletePage}
            onMovePage={onMovePage}
            onRenamePage={onRenamePage}
          />
        )}

        {activeFunction === 'scenes' && (
          <SceneManager
            pages={pages}
            activeMetadata={activeMetadata}
            onChangeMetadata={onChangeMetadata}
            onSelectPage={onSelectPage}
            onSelectShot={onSelectShot}
            projectScenes={projectScenes}
          />
        )}

        {activeFunction === 'shots' && (
          <ShotManager
            pages={pages}
            activePageId={activePageId}
            activeShotIndex={activeShotIndex}
            activePage={activePage}
            onSelectShot={onSelectShot}
            onAddShot={onAddShot}
            onDuplicateShot={onDuplicateShot}
            onDeleteShot={onDeleteShot}
            onMoveShot={onMoveShot}
            onClearShot={onClearShot}
            onChangeMetadata={onChangeMetadata}
            activeMetadata={activeMetadata}
          />
        )}

        {activeFunction === 'characters' && (
          <CharacterManager
            pages={pages}
            activeMetadata={activeMetadata}
            onChangeMetadata={onChangeMetadata}
            projectCharacters={projectCharacters}
          />
        )}

        {activeFunction === 'locations' && (
          <LocationManager
            pages={pages}
            activeMetadata={activeMetadata}
            onChangeMetadata={onChangeMetadata}
            projectScenes={projectScenes}
          />
        )}

        {activeFunction === 'props' && (
          <PropManager
            pages={pages}
            activeMetadata={activeMetadata}
            onChangeMetadata={onChangeMetadata}
          />
        )}

        {activeFunction === 'camera' && (
          <CameraControls
            metadata={activeMetadata}
            onChangeMetadata={onChangeMetadata}
            shotNumber={activeShotIndex + 1}
            totalShots={(activePage?.shots || []).length || 1}
          />
        )}

        {activeFunction === 'notes' && (
          <NotesManager
            metadata={activeMetadata}
            onChangeMetadata={onChangeMetadata}
            shotNumber={activeShotIndex + 1}
          />
        )}

        {activeFunction === 'timeline' && (
          <StoryboardTimeline
            pages={pages}
            activePageId={activePageId}
            activeShotIndex={activeShotIndex}
            onSelectPage={onSelectPage}
            onSelectShot={onSelectShot}
          />
        )}

        {activeFunction === 'preview' && (
          <div className="p-4 flex flex-col gap-3">
            <div className="sb-panel-shot-badge">
              <Play size={13} className="text-cyan-400" />
              <span>PRESENTATION & PREVIEW</span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              Play your storyboard as an animatic slideshow with customized shot timing, audio cues, and fullscreen presentation mode.
            </p>

            <button
              type="button"
              className="sb-btn-cyan-full mt-2"
              onClick={onOpenPreview}
            >
              <Play size={15} />
              <span>Launch Fullscreen Preview</span>
            </button>

            <button
              type="button"
              className="sb-btn-outline-full"
              onClick={onOpenOverview}
            >
              <Eye size={15} />
              <span>Overview Grid Modal</span>
            </button>

            <button
              type="button"
              className="sb-btn-outline-full"
              onClick={onOpenExport}
            >
              <Download size={15} />
              <span>Export Storyboard</span>
            </button>
          </div>
        )}
      </div>
    </aside>
  );
};
