import React from 'react';
import { Sparkles, Cpu, Film, Sliders, MessageSquare } from 'lucide-react';

export const AIStoryStudio = () => {
  return (
    <aside className="copilot-panel">
      <div className="copilot-card">
        <div className="copilot-header">
          <Sparkles size={18} />
          <span>AI Story Co-pilot</span>
        </div>
        <p style={{ fontSize: '0.8rem', color: '#94a3b8', marginBottom: 14 }}>
          Analyze scene tension, dialogue pacing, and subtext enhancement in real-time.
        </p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <button className="copilot-btn">
            <Cpu size={14} /> Enhance Scene Dialogue
          </button>
          <button className="copilot-btn">
            <Film size={14} /> Generate Shot List & Angles
          </button>
          <button className="copilot-btn">
            <Sliders size={14} /> Adjust Emotional Intensity
          </button>
        </div>
      </div>

      <div className="copilot-card">
        <div className="copilot-header" style={{ color: '#a855f7' }}>
          <MessageSquare size={18} />
          <span>Character Dynamics</span>
        </div>
        <div style={{ fontSize: '0.8rem', color: '#cbd5e1', lineHeight: 1.6 }}>
          <strong style={{ color: '#00f2fe' }}>Aelia Vane:</strong> Driven, risk-tolerant visionary.<br />
          <strong style={{ color: '#a855f7' }}>Kai Vance:</strong> Pragmatic counter-balance.<br />
          <div style={{ marginTop: 8, padding: 8, background: 'rgba(255,255,255,0.03)', borderRadius: 6 }}>
            <span style={{ color: '#10b981', fontWeight: 600 }}>Tension Index:</span> 88/100 (High Climax)
          </div>
        </div>
      </div>
    </aside>
  );
};
