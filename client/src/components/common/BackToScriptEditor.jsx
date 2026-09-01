import React from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useProject } from '../../context/ProjectContext';

export const BackToScriptEditor = ({ className = '', style = {}, label = 'Back to Script Editor' }) => {
  const navigate = useNavigate();
  const params = useParams();
  const { activeProject } = useProject();

  const currentProjectId = params.projectId || activeProject?._id || 'demo';

  const handleClick = () => {
    navigate(`/projects/${currentProjectId}/editor`);
  };

  return (
    <button
      onClick={handleClick}
      className={`back-to-editor-btn ${className}`}
      style={style}
      title="Return to main Script Editor"
      type="button"
    >
      <ArrowLeft size={18} />
      <span>{label}</span>
    </button>
  );
};

export default BackToScriptEditor;
