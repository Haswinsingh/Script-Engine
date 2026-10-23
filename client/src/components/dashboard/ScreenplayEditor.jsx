import React from 'react';

export const ScreenplayEditor = () => {
  return (
    <div className="editor-container">
      <div className="screenplay-page">
        <div style={{ textAlign: 'center', marginBottom: 40 }}>
          <h1 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.8rem', fontWeight: 700, letterSpacing: '0.05em', color: '#f8fafc' }}>
            CHRONO: THE QUANTUM INITIATIVE
          </h1>
          <p style={{ fontSize: '0.85rem', color: '#64748b', marginTop: 4 }}>
            Written by SCRIPT ENGINE AI & Production Team
          </p>
        </div>

        <div className="scene-header">EXT. QUANTUM RESEARCH LAB - NIGHT (2088)</div>
        <p className="action-text">
          Rain hammers against the reinforced carbon-glass facade. Pulsing neon blue conduit lines run along the high-tech ceiling. DR. AELIA VANE (30s) stands before the humming singularity core.
        </p>

        <div className="character-name">AELIA</div>
        <p className="dialogue-text">
          If the energy matrix stabilizes at 99.4%, the temporal wave isn't just a simulation... it's a doorway.
        </p>

        <p className="action-text">
          KAI (40s), lead engineer, frantically types into holographic keypads suspended in mid-air.
        </p>

        <div className="character-name">KAI</div>
        <p className="dialogue-text">
          The quantum decay rate is cascading! We have less than forty seconds before containment collapses!
        </p>

        <div className="scene-header">INT. CONTAINMENT CHAMBER - CONTINUOUS</div>
        <p className="action-text">
          A blinding cyan flash ignites from the center ring. Digital particles ignite and swirl around the core... forming the exact signature of the SCRIPT ENGINE core.
        </p>
      </div>
    </div>
  );
};
