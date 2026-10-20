import React, { useMemo } from 'react';
import { MapPin, Check, Compass } from 'lucide-react';

const COMMON_SLUGS = [
  'INT.',
  'EXT.',
  'INT./EXT.',
  'DAY',
  'NIGHT',
  'DAWN',
  'DUSK',
  'CONTINUOUS',
  'MAGIC HOUR'
];

export const LocationManager = ({
  pages = [],
  activeMetadata = {},
  onChangeMetadata = () => {},
  projectScenes = []
}) => {
  const currentLocation = activeMetadata.location || '';

  // Extract all unique locations used in the storyboard and script scenes
  const allLocations = useMemo(() => {
    const map = new Map();

    pages.forEach(p => {
      const shots = p.shots || p.frames || [];
      shots.forEach(s => {
        const loc = s.metadata?.location?.trim();
        if (loc) {
          map.set(loc, (map.get(loc) || 0) + 1);
        }
      });
    });

    projectScenes.forEach(ps => {
      const loc = ps.location?.trim() || ps.heading?.trim();
      if (loc && !map.has(loc)) {
        map.set(loc, 1);
      }
    });

    return Array.from(map.entries()).map(([name, count]) => ({ name, count }));
  }, [pages, projectScenes]);

  const setLocation = (newLoc) => {
    onChangeMetadata({
      ...activeMetadata,
      location: newLoc
    });
  };

  const handleApplySlug = (slug) => {
    if (!currentLocation) {
      setLocation(`${slug} `);
      return;
    }
    // If it's a time of day slug and text ends without it, append with hyphen
    if (['DAY', 'NIGHT', 'DAWN', 'DUSK', 'CONTINUOUS', 'MAGIC HOUR'].includes(slug)) {
      if (!currentLocation.includes(slug)) {
        setLocation(`${currentLocation.replace(/\s*-\s*(DAY|NIGHT|DAWN|DUSK|CONTINUOUS|MAGIC HOUR)$/i, '')} - ${slug}`);
      }
    } else {
      // It's INT. or EXT.
      if (!currentLocation.startsWith('INT.') && !currentLocation.startsWith('EXT.')) {
        setLocation(`${slug} ${currentLocation}`);
      } else {
        setLocation(currentLocation.replace(/^(INT\.\/EXT\.|INT\.|EXT\.)/i, slug));
      }
    }
  };

  return (
    <div className="sb-location-manager-panel">
      {/* Header Info */}
      <div className="sb-panel-section-header">
        <div className="sb-panel-shot-badge">
          <MapPin size={13} className="text-cyan-400" />
          <span>ACTIVE SHOT LOCATION</span>
        </div>
      </div>

      <div className="sb-panel-scrollable-content">
        {/* Current Shot Location Editor */}
        <div className="sb-form-group">
          <label className="sb-form-label">LOCATION HEADING</label>
          <input
            type="text"
            className="sb-form-input font-mono text-xs"
            value={currentLocation}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="e.g. INT. CONTROL ROOM - NIGHT"
          />
        </div>

        {/* Quick Slug Insertion */}
        <div className="sb-form-group mt-3">
          <label className="sb-form-label flex items-center gap-1">
            <Compass size={11} className="text-cyan-400" />
            <span>QUICK SLUG PRESETS</span>
          </label>
          <div className="sb-pill-grid">
            {COMMON_SLUGS.map(slug => (
              <button
                key={slug}
                type="button"
                className="sb-option-pill font-mono text-[11px]"
                onClick={() => handleApplySlug(slug)}
              >
                {slug}
              </button>
            ))}
          </div>
        </div>

        {/* Locations Used in Project / Storyboard */}
        <div className="sb-form-group mt-4">
          <div className="flex items-center justify-between mb-2">
            <label className="sb-form-label mb-0">
              EXISTING LOCATIONS ({allLocations.length})
            </label>
            <span className="text-[10px] text-slate-500 font-mono">Click to set</span>
          </div>

          {allLocations.length === 0 ? (
            <div className="sb-empty-state-hint">
              Locations defined in your scenes will appear here for fast assignment.
            </div>
          ) : (
            <div className="sb-items-list">
              {allLocations.map(({ name, count }) => {
                const isCurrent = name.toLowerCase() === currentLocation.toLowerCase();

                return (
                  <div
                    key={name}
                    className={`sb-location-card-item ${isCurrent ? 'active' : ''}`}
                    onClick={() => setLocation(name)}
                    title={`Assign "${name}" to active shot`}
                  >
                    <div className="flex items-center gap-2 flex-1 min-w-0">
                      <MapPin size={13} className={isCurrent ? 'text-cyan-400' : 'text-slate-400'} />
                      <span className="font-mono text-xs text-slate-200 truncate">{name}</span>
                    </div>

                    <div className="flex items-center gap-1">
                      <span className="text-[10px] text-slate-500 font-mono">
                        {count} {count === 1 ? 'shot' : 'shots'}
                      </span>
                      {isCurrent && <Check size={12} className="text-cyan-400 ml-1" />}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
