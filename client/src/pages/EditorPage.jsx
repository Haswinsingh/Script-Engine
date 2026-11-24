import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import { Navbar } from '../components/common/Navbar';
import { Sidebar } from '../components/common/Sidebar';
import { ProjectNavPanel } from '../components/editor/ProjectNavPanel';
import { ScreenplayEditor } from '../components/editor/ScreenplayEditor';
import { SceneTreeNav } from '../components/editor/SceneTreeNav';
import { useProject } from '../context/ProjectContext';
import { useSidebar } from '../context/SidebarContext';
import { ListFilter, Sparkles, ListTree, Folder } from 'lucide-react';
import { ProjectFilesDrawer } from '../components/editor/ProjectFilesDrawer';

export const EditorPage = ({ onReplayIntro }) => {
  const { projectId } = useParams();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const targetPageParam = searchParams.get('page');
  const { activeProject, scriptContent, setScriptContent, updateTitlePage, saveStatus, scenes, loadProjectData } = useProject();
  const [showSceneTree, setShowSceneTree] = useState(false);
  const [showFilesDrawer, setShowFilesDrawer] = useState(false);
  const [showAIToast, setShowAIToast] = useState(false);
  const [editorMode, setEditorMode] = useState(() => localStorage.getItem('screenplayEditorMode') || 'professional');
  const { setIsEditorSidebarOpen } = useSidebar();

  useEffect(() => {
    setIsEditorSidebarOpen(false);
  }, [setIsEditorSidebarOpen]);

  useEffect(() => {
    if (projectId) loadProjectData(projectId);
  }, [projectId]);

  // Deep-link scrolling when navigated from Beat Sheet with ?page=N
  useEffect(() => {
    if (targetPageParam) {
      const pageNum = parseInt(targetPageParam, 10);
      if (!isNaN(pageNum) && pageNum > 0) {
        const timer = setTimeout(() => {
          const pageEl = document.getElementById(`screenplay-page-${pageNum}`);
          if (pageEl) {
            pageEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
            pageEl.classList.add('page-highlight-flash');
            setTimeout(() => pageEl.classList.remove('page-highlight-flash'), 2500);
          }
        }, 400);
        return () => clearTimeout(timer);
      }
    }
  }, [targetPageParam, scriptContent]);

  useEffect(() => {
    localStorage.setItem('screenplayEditorMode', editorMode);
  }, [editorMode]);

  const handleSelectScene = (scene) => {
    if (scene && scene.heading) {
      setScriptContent(scriptContent + '\n\n' + scene.heading + '\n');
    }
  };

  const handleExport = () => {
    navigate(`/projects/${projectId}/export`);
  };

  return (
    <div className="studio-app-root editor-app-layout">
      <Navbar onReplayIntro={onReplayIntro} />

      <div className="studio-workspace-container">
        {/* Column 1: Global Application Sidebar */}
        <Sidebar />

        {/* Column 2: Script Page Project Navigation Panel */}
        <ProjectNavPanel />

        {/* Optional Collapsible Scene Tree Nav */}
        {showSceneTree && (
          <div className="editor-scene-tree-drawer">
            <SceneTreeNav
              scenes={scenes}
              onSelectScene={handleSelectScene}
              onCreateScene={() => navigate(`/projects/${projectId}/scenes`)}
            />
          </div>
        )}

        {/* Main Workspace Pane (Column 3: Screenplay Editor Canvas & Column 4: Right Format Tools Rail) */}
        <main className="editor-main-pane">
          {/* Quick Drawer Toggles */}
          <div className="editor-top-quick-bar">
            <button
              onClick={() => setShowSceneTree(!showSceneTree)}
              className={`control-btn ${showSceneTree ? 'active' : ''}`}
              title="Toggle Scene Outline"
            >
              <ListFilter size={14} />
              <span>Scenes ({scenes?.length || 0})</span>
            </button>

            <button
              onClick={() => navigate(`/projects/${projectId}/beat-sheet`)}
              className="control-btn"
              title="Open Beat Sheet Planning Workspace"
            >
              <ListTree size={14} color="#00E5FF" />
              <span>Beat Sheet</span>
            </button>

            <div
              className="mode-switch-wrapper"
              onClick={() => setEditorMode(editorMode === 'professional' ? 'beginner' : 'professional')}
              title={`Switch to ${editorMode === 'professional' ? 'Beginner' : 'Professional'} Mode`}
            >
              <span className={`mode-switch-label ${editorMode === 'professional' ? 'professional' : 'beginner'}`}>
                {editorMode === 'professional' ? 'PROFESSIONAL' : 'BEGINNER'}
              </span>
              <div className={`mode-switch-track ${editorMode === 'professional' ? 'professional' : 'beginner'}`}>
                <div className={`mode-switch-knob ${editorMode === 'professional' ? 'professional' : 'beginner'}`} />
              </div>
            </div>

            <button
              onClick={() => setShowFilesDrawer(!showFilesDrawer)}
              className={`control-btn ${showFilesDrawer ? 'active' : ''}`}
              title="Open Project Files & Media Drawer (Drag & Drop Images directly into script)"
            >
              <Folder size={14} color="#00E5FF" />
              <span>Project Files</span>
            </button>

            <button
              onClick={() => {
                setShowAIToast(true);
                setTimeout(() => setShowAIToast(false), 4000);
              }}
              className={`control-btn ${showAIToast ? 'active' : ''}`}
              title="Toggle AI Studio"
            >
              <Sparkles size={14} color="#00E5FF" />
              <span>AI Studio</span>
            </button>
          </div>

          <ScreenplayEditor
            content={scriptContent}
            onChange={setScriptContent}
            projectTitle={activeProject?.title}
            titlePage={activeProject?.titlePage}
            onTitlePageChange={updateTitlePage}
            saveStatus={saveStatus}
            onExport={handleExport}
            editorMode={editorMode}
            projectId={projectId || activeProject?._id}
            onOpenFilesDrawer={() => setShowFilesDrawer(true)}
          />

          {/* Project Files Drawer for direct drag & drop */}
          <ProjectFilesDrawer
            isOpen={showFilesDrawer}
            onClose={() => setShowFilesDrawer(false)}
            projectId={projectId || activeProject?._id}
          />
        </main>

        {/* AI Studio Coming Soon Toast Notification */}
        {showAIToast && (
          <div
            style={{
              position: 'fixed',
              top: '80px',
              right: '24px',
              zIndex: 9999,
              width: '280px',
              background: 'rgba(7, 12, 24, 0.95)',
              backdropFilter: 'blur(16px)',
              border: '1px solid rgba(0, 229, 255, 0.3)',
              borderRadius: '12px',
              padding: '16px',
              boxShadow: '0 8px 32px rgba(0, 0, 0, 0.6), 0 0 20px rgba(0, 229, 255, 0.15)',
              display: 'flex',
              flexDirection: 'column',
              gap: '8px',
              animation: 'slideInRight 300ms cubic-bezier(0.16, 1, 0.3, 1)'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#00E5FF', fontWeight: 600, fontSize: '0.9rem' }}>
                <Sparkles size={16} />
                <span>AI Studio</span>
              </div>
              <button
                onClick={() => setShowAIToast(false)}
                style={{
                  background: 'transparent',
                  border: 'none',
                  color: '#94A3B8',
                  cursor: 'pointer',
                  padding: '4px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                <span style={{ fontSize: '18px', lineHeight: 1 }}>×</span>
              </button>
            </div>
            <div style={{ color: '#F8FAFC', fontWeight: 600, fontSize: '0.95rem' }}>
              AI Studio is Coming Soon
            </div>
            <div style={{ color: '#94A3B8', fontSize: '0.8rem', lineHeight: 1.4 }}>
              We're building powerful AI tools to help you create better screenplays.
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
