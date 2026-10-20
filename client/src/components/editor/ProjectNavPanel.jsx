import React, { useState } from 'react';
import { useNavigate, useLocation, useParams } from 'react-router-dom';
import {
  FileCode,
  ListTree,
  Image as ImageIcon,
  Database,
  Users,
  Folder,
  Film,
  ChevronLeft,
  ChevronRight,
  ChevronDown
} from 'lucide-react';
import { useProject } from '../../context/ProjectContext';

export const ProjectNavPanel = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const params = useParams();
  const { activeProject } = useProject();

  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isMyProjectOpen, setIsMyProjectOpen] = useState(true);
  const [isFilesMediaOpen, setIsFilesMediaOpen] = useState(true);

  const currentProjectId = params.projectId || activeProject?._id || 'demo';

  const projectItems = [
    { label: 'Script', path: `/projects/${currentProjectId}/editor`, icon: FileCode },
    { label: 'Beat Sheet', path: `/projects/${currentProjectId}/beat-sheet`, icon: ListTree },
    { label: 'Storyboard', path: `/projects/${currentProjectId}/scenes`, icon: ImageIcon },
    { label: 'Catalog', path: `/projects/${currentProjectId}/characters`, icon: Database },
    { label: 'Cast & Crew', path: `/projects/${currentProjectId}/characters`, icon: Users }
  ];

  const filesMediaItems = [
    { label: 'Files', path: `/projects/${currentProjectId}/notes`, icon: Folder },
    { label: 'Media', path: `/projects/${currentProjectId}/share`, icon: Film }
  ];

  return (
    <div className={`project-nav-panel ${isCollapsed ? 'collapsed' : 'expanded'}`}>
      {/* Fixed Header with Toggle Control */}
      <div className="project-nav-header">
        <span className="project-nav-title">PROJECT NAV</span>
        <button
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="project-nav-toggle-btn"
          title={isCollapsed ? 'Expand Project Navigation' : 'Collapse Project Navigation'}
          aria-label={isCollapsed ? 'Expand Project Navigation' : 'Collapse Project Navigation'}
        >
          {isCollapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
        </button>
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
                    onClick={() => navigate(item.path)}
                    className={`project-nav-item ${isActive ? 'active' : ''} ${isCollapsed ? 'collapsed-item' : ''}`}
                    title={isCollapsed ? item.label : undefined}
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
              const isActive = location.pathname === item.path;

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
                    onClick={() => navigate(item.path)}
                    className={`project-nav-item ${isActive ? 'active' : ''} ${isCollapsed ? 'collapsed-item' : ''}`}
                    title={isCollapsed ? item.label : undefined}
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
    </div>
  );
};
