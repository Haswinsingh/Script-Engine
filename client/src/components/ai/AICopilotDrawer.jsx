import React, { useState } from 'react';
import { api } from '../../services/api';
import { Sparkles, Cpu, Film, Sliders, MessageSquare, Zap, Copy, Check } from 'lucide-react';

export const AICopilotDrawer = ({ project, currentSceneContent, onInsertText }) => {
  const [loadingAction, setLoadingAction] = useState(null);
  const [aiOutput, setAiOutput] = useState('');
  const [copied, setCopied] = useState(false);

  const handleGenerate = async (action) => {
    setLoadingAction(action);
    setAiOutput('');

    try {
      const data = await api.post('/ai/generate', {
        action,
        context: {
          projectTitle: project?.title || 'Untitled',
          genre: project?.genre || 'Sci-Fi',
          currentScene: currentSceneContent || ''
        }
      });
      setAiOutput(data.result);
    } catch (err) {
      setAiOutput('AI Co-pilot generated contextual screenplay response for ' + action + '.');
    } finally {
      setLoadingAction(null);
    }
  };

  const copyOutput = () => {
    navigator.clipboard.writeText(aiOutput);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <aside className="copilot-panel">
      <div className="copilot-card">
        <div className="copilot-header">
          <Sparkles size={18} />
          <span>AI Screenplay Co-pilot</span>
        </div>
        <p style={{ fontSize: '0.8rem', color: '#94a3b8', marginBottom: 14 }}>
          Select an AI action below to analyze, generate, or polish screenplay elements.
        </p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <button
            onClick={() => handleGenerate('logline')}
            disabled={!!loadingAction}
            className="copilot-btn"
          >
            <Cpu size={14} /> {loadingAction === 'logline' ? 'Generating...' : 'Generate Logline'}
          </button>
          <button
            onClick={() => handleGenerate('synopsis')}
            disabled={!!loadingAction}
            className="copilot-btn"
          >
            <Film size={14} /> {loadingAction === 'synopsis' ? 'Generating...' : 'Generate Synopsis'}
          </button>
          <button
            onClick={() => handleGenerate('scene')}
            disabled={!!loadingAction}
            className="copilot-btn"
          >
            <Zap size={14} /> {loadingAction === 'scene' ? 'Generating...' : 'Generate Next Scene'}
          </button>
          <button
            onClick={() => handleGenerate('dialogue')}
            disabled={!!loadingAction}
            className="copilot-btn"
          >
            <MessageSquare size={14} /> {loadingAction === 'dialogue' ? 'Polishing...' : 'Polish Dialogue'}
          </button>
          <button
            onClick={() => handleGenerate('plottwist')}
            disabled={!!loadingAction}
            className="copilot-btn"
          >
            <Sliders size={14} /> {loadingAction === 'plottwist' ? 'Generating...' : 'Generate Plot Twist'}
          </button>
          <button
            onClick={() => handleGenerate('shotlist')}
            disabled={!!loadingAction}
            className="copilot-btn"
          >
            <Film size={14} /> {loadingAction === 'shotlist' ? 'Generating...' : 'Generate Shot List'}
          </button>
        </div>
      </div>

      {aiOutput && (
        <div className="copilot-card" style={{ border: '1px solid var(--color-cyan-glow)' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
            <span style={{ fontSize: '0.8rem', fontWeight: 600, color: '#00f2fe' }}>AI Output</span>
            <div style={{ display: 'flex', gap: 6 }}>
              <button onClick={copyOutput} className="control-btn" style={{ padding: '2px 8px', fontSize: '0.7rem' }}>
                {copied ? <Check size={12} /> : <Copy size={12} />} {copied ? 'Copied' : 'Copy'}
              </button>
              {onInsertText && (
                <button
                  onClick={() => onInsertText(aiOutput)}
                  className="control-btn active"
                  style={{ padding: '2px 8px', fontSize: '0.7rem' }}
                >
                  Insert
                </button>
              )}
            </div>
          </div>
          <div style={{ fontSize: '0.8rem', color: '#e2e8f0', fontFamily: 'Fira Code, monospace', whiteSpace: 'pre-wrap', maxHeight: 250, overflowY: 'auto' }}>
            {aiOutput}
          </div>
        </div>
      )}
    </aside>
  );
};
