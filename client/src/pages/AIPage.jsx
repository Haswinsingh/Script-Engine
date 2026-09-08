import React, { useState } from 'react';
import { useParams } from 'react-router-dom';
import { Navbar } from '../components/common/Navbar';
import { Sidebar } from '../components/common/Sidebar';
import { ProjectNavPanel } from '../components/editor/ProjectNavPanel';
import { BackToScriptEditor } from '../components/common/BackToScriptEditor';
import { AICopilotDrawer } from '../components/ai/AICopilotDrawer';
import { useProject } from '../context/ProjectContext';

export const AIPage = () => {
  const { projectId } = useParams();
  const { activeProject, scriptContent } = useProject();

  return (
    <div className="studio-app-root">
      <Navbar />
      <div className="studio-workspace-container" style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
        <Sidebar />
        <ProjectNavPanel />
        <main className="dashboard-main-pane">
          <BackToScriptEditor />
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 380px', gap: 24 }}>
            <div>
              <h1 className="glow-text-gradient" style={{ fontSize: '1.6rem', fontWeight: 800 }}>AI Screenplay Assistant</h1>
              <p style={{ color: '#94a3b8', fontSize: '0.85rem', marginBottom: 20 }}>
                Integrated AI writing tools for Loglines, Synopses, Dialogue Polish, and Plot Twists.
              </p>

              <div className="glass-panel" style={{ padding: 24 }}>
                <h3>Active Project Context</h3>
                <p style={{ color: '#00f2fe', margin: '8px 0' }}>Title: {activeProject?.title}</p>
                <p style={{ color: '#94a3b8', fontSize: '0.85rem' }}>Genre: {activeProject?.genre} | Format: {activeProject?.format}</p>
              </div>
            </div>

            <AICopilotDrawer project={activeProject} currentSceneContent={scriptContent} />
          </div>
        </main>
      </div>
    </div>
  );
};

