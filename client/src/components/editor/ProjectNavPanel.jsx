import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation, useParams } from 'react-router-dom';
import {
  FileCode,
  ListTree,
  Image as ImageIcon,
  Database,
  Users,
  Folder,
  Film,
  ChevronDown
} from 'lucide-react';
import { useProject } from '../../context/ProjectContext';
import { useHoverExpand } from '../../hooks/useHoverExpand';

export const ProjectNavPanel = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const params = useParams();
  const { activeProject, loadProjectData } = useProject();

  const {
    panelRef,
    isExpanded,
    isCollapsed,
    isTouchExpanded,
    setIsTouchExpanded,
    handleMouseEnter,
    handleMouseLeave,
    handleFocus,
    handleBlur,
    handleHeaderClick
  } = useHoverExpand({ debounceMs: 140 });

  const [isMyProjectOpen, setIsMyProjectOpen] = useState(true);
  const [isFilesMediaOpen, setIsFilesMediaOpen] = useState(true);

  const currentProjectId = params.projectId || activeProject?._id || 'demo';

  // Ensure project data is loaded for the current route
  useEffect(() => {
    if (params.projectId && (!activeProject || activeProject._id !== params.projectId) && loadProjectData) {
      loadProjectData(params.projectId);
    }
  }, [params.projectId, activeProject?._id, loadProjectData]);

  // Use respective project name in script mode
  const isScriptMode = location.pathname.includes('/editor');
  const projectTitle = activeProject?.title || activeProject?.titlePage?.title || activeProject?.name;
  const headerTitle = isScriptMode
    ? (projectTitle || 'Project')
    : (projectTitle || 'Project Nav');

  const projectItems = [
    { label: 'Script', path: `/projects/${currentProjectId}/editor`, icon: FileCode },
    { label: 'Beat Sheet', path: `/projects/${currentProjectId}/beat-sheet`, icon: ListTree },
    { label: 'Storyboard', path: `/projects/${currentProjectId}/scenes`, icon: ImageIcon },
    { label: 'Catalog', path: `/projects/${currentProjectId}/catalog`, icon: Database },
    { label: 'Cast & Crew', path: `/projects/${currentProjectId}/cast-crew`, icon: Users }
  ];

  const filesMediaItems = [
    { label: 'Files', path: `/projects/${currentProjectId}/files`, icon: Folder },
    { label: 'Media', path: `/projects/${currentProjectId}/share`, icon: Film }
  ];

  const handleItemClick = (path) => {
    navigate(path);
    if (isTouchExpanded) {
      setIsTouchExpanded(false);
    }
  };

  return (
    <nav
      ref={panelRef}
      className={`project-nav-panel ${isCollapsed ? 'collapsed' : 'expanded'}`}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onFocusCapture={handleFocus}
      onBlurCapture={handleBlur}
      aria-label="Project Navigation"
    >
      {/* Fixed Header without Arrow Toggle Button */}
      <div
        className="project-nav-header"
        onClick={handleHeaderClick}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            handleHeaderClick();
          }
        }}
        aria-expanded={isExpanded}
        aria-label={headerTitle}
      >
        <span className="project-nav-title" title={headerTitle}>
          {headerTitle}
        </span>
      </div>

      <div className="project-nav-scroll">
        {/* MY PROJECT Section */}
        <div className="project-nav-section">
          <div
            className={`project-nav-section-header ${!isMyProjectOpen ? 'closed' : ''}`}
            onClick={() => !isCollapsed && setIsMyProjectOpen(!isMyProjectOpen)}
            title={isCollapsed ? 'MY PROJECT' : undefined}
          >
            <span className="project-nav-section-label">MY PROJECT</span>
            <ChevronDown
              size={14}
              className={`project-nav-accordion-arrow ${isMyProjectOpen ? 'open' : ''}`}
            />
          </div>

          <div
            className={`project-nav-section-content ${isMyProjectOpen || isCollapsed ? 'expanded' : 'collapsed'}`}
          >
            {projectItems.map((item, index) => {
              const Icon = item.icon;
              const isActive =
                location.pathname === item.path ||
                (item.label === 'Beat Sheet' && (
                  location.pathname.startsWith(`/projects/${currentProjectId}/beat-sheet`) ||
                  location.pathname.startsWith(`/projects/${currentProjectId}/story`)
                )) ||
                (item.label === 'Storyboard' && (
                  location.pathname.startsWith(`/projects/${currentProjectId}/scenes`) ||
                  location.pathname.startsWith(`/projects/${currentProjectId}/storyboard`)
                )) ||
                (item.label === 'Script' && (
                  location.pathname.startsWith(`/projects/${currentProjectId}/editor`)
                ));

              return (
                <div
                  key={item.label}
                  className="project-nav-item-wrapper"
                  style={{
                    '--stagger-index': index,
                    '--total-items': projectItems.length
                  }}
                >
                  <div
                    onClick={() => handleItemClick(item.path)}
                    className={`project-nav-item ${isActive ? 'active' : ''} ${isCollapsed ? 'collapsed-item' : ''}`}
                    title={isCollapsed ? item.label : undefined}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        handleItemClick(item.path);
                      }
                    }}
                    aria-label={item.label}
                    aria-current={isActive ? 'page' : undefined}
                  >
                    <Icon size={22} className="project-nav-icon" />
                    <span className="project-nav-label">{item.label}</span>
                  </div>

                  {/* Floating Tooltip when Collapsed */}
                  {isCollapsed && (
                    <div className="project-nav-tooltip">
                      {item.label}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* FILES & MEDIA Section */}
        <div className="project-nav-section" style={{ marginTop: '16px' }}>
          <div
            className={`project-nav-section-header ${!isFilesMediaOpen ? 'closed' : ''}`}
            onClick={() => !isCollapsed && setIsFilesMediaOpen(!isFilesMediaOpen)}
            title={isCollapsed ? 'FILES & MEDIA' : undefined}
          >
            <span className="project-nav-section-label">FILES & MEDIA</span>
            <ChevronDown
              size={14}
              className={`project-nav-accordion-arrow ${isFilesMediaOpen ? 'open' : ''}`}
            />
          </div>

          <div
            className={`project-nav-section-content ${isFilesMediaOpen || isCollapsed ? 'expanded' : 'collapsed'}`}
          >
            {filesMediaItems.map((item, index) => {
              const Icon = item.icon;
              const isActive =
                location.pathname === item.path ||
                (item.label === 'Files' && (
                  location.pathname.startsWith(`/projects/${currentProjectId}/files`) ||
                  location.pathname.startsWith(`/projects/${currentProjectId}/notes`)
                ));

              return (
                <div
                  key={item.label}
                  className="project-nav-item-wrapper"
                  style={{
                    '--stagger-index': index,
                    '--total-items': filesMediaItems.length
                  }}
                >
                  <div
                    onClick={() => handleItemClick(item.path)}
                    className={`project-nav-item ${isActive ? 'active' : ''} ${isCollapsed ? 'collapsed-item' : ''}`}
                    title={isCollapsed ? item.label : undefined}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        handleItemClick(item.path);
                      }
                    }}
                    aria-label={item.label}
                    aria-current={isActive ? 'page' : undefined}
                  >
                    <Icon size={22} className="project-nav-icon" />
                    <span className="project-nav-label">{item.label}</span>
                  </div>

                  {/* Floating Tooltip when Collapsed */}
                  {isCollapsed && (
                    <div className="project-nav-tooltip">
                      {item.label}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </nav>
  );
};
