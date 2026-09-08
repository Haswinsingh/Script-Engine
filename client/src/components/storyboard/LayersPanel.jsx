import React, { useState } from 'react';
import {
  Eye, EyeOff, Lock, Unlock, Plus, Trash2,
  ArrowUp, ArrowDown, Edit2, Check, X, Layers
} from 'lucide-react';

export const LayersPanel = ({
  layers = [],
  activeLayerId = 'sketch',
  onSelectLayer = () => {},
  onAddLayer = () => {},
  onDeleteLayer = () => {},
  onToggleVisibility = () => {},
  onToggleLock = () => {},
  onReorderLayer = () => {},
  onRenameLayer = () => {},
  onClose = () => {}
}) => {
  const [editingId, setEditingId] = useState(null);
  const [editingName, setEditingName] = useState('');

  const startRename = (layer, e) => {
    e.stopPropagation();
    setEditingId(layer.id);
    setEditingName(layer.name);
  };

  const finishRename = (layerId) => {
    if (editingName.trim()) {
      onRenameLayer(layerId, editingName.trim());
    }
    setEditingId(null);
  };

  return (
    <div className="sb-layers-drawer">
      {/* Header */}
      <div className="sb-layers-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <Layers size={15} color="#00E5FF" />
          <span className="sb-layers-title">LAYERS</span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <button
            className="sb-page-action-icon-btn"
            onClick={onAddLayer}
            title="Add New Layer"
          >
            <Plus size={14} />
          </button>
          <button
            className="sb-page-action-icon-btn"
            onClick={onClose}
            title="Close Layers Panel"
          >
            <X size={14} />
          </button>
        </div>
      </div>

      {/* Layers List */}
      <div className="sb-layers-list">
        {layers.map((layer, idx) => {
          const isActive = layer.id === activeLayerId;

          return (
            <div
              key={layer.id}
              className={`sb-layer-row ${isActive ? 'active' : ''}`}
              onClick={() => onSelectLayer(layer.id)}
            >
              {/* Layer Title / Edit */}
              <div className="sb-layer-info">
                {editingId === layer.id ? (
                  <div style={{ display: 'flex', alignItems: 'center', gap: 4 }} onClick={(e) => e.stopPropagation()}>
                    <input
                      type="text"
                      value={editingName}
                      onChange={(e) => setEditingName(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') finishRename(layer.id);
                        if (e.key === 'Escape') setEditingId(null);
                      }}
                      autoFocus
                      style={{
                        background: '#0F172A',
                        border: '1px solid #00E5FF',
                        color: '#FFFFFF',
                        fontSize: '0.72rem',
                        padding: '2px 4px',
                        borderRadius: 3,
                        width: 90
                      }}
                    />
                    <button
                      onClick={() => finishRename(layer.id)}
                      style={{ background: 'none', border: 'none', color: '#10B981', cursor: 'pointer', padding: 0 }}
                    >
                      <Check size={12} />
                    </button>
                  </div>
                ) : (
                  <span>{layer.name}</span>
                )}
              </div>

              {/* Layer Actions */}
              <div className="sb-layer-actions" onClick={(e) => e.stopPropagation()}>
                {/* Visibility */}
                <button
                  className={`sb-layer-icon-btn ${layer.hidden ? '' : 'active'}`}
                  onClick={() => onToggleVisibility(layer.id)}
                  title={layer.hidden ? 'Show Layer' : 'Hide Layer'}
                >
                  {layer.hidden ? <EyeOff size={13} /> : <Eye size={13} />}
                </button>

                {/* Lock */}
                <button
                  className={`sb-layer-icon-btn ${layer.locked ? 'active' : ''}`}
                  onClick={() => onToggleLock(layer.id)}
                  title={layer.locked ? 'Unlock Layer' : 'Lock Layer'}
                >
                  {layer.locked ? <Lock size={13} color="#F59E0B" /> : <Unlock size={13} />}
                </button>

                {/* Move Up */}
                <button
                  className="sb-layer-icon-btn"
                  onClick={() => onReorderLayer(idx, -1)}
                  disabled={idx === 0}
                  title="Move Layer Up"
                >
                  <ArrowUp size={12} />
                </button>

                {/* Move Down */}
                <button
                  className="sb-layer-icon-btn"
                  onClick={() => onReorderLayer(idx, 1)}
                  disabled={idx === layers.length - 1}
                  title="Move Layer Down"
                >
                  <ArrowDown size={12} />
                </button>

                {/* Rename */}
                <button
                  className="sb-layer-icon-btn"
                  onClick={(e) => startRename(layer, e)}
                  title="Rename Layer"
                >
                  <Edit2 size={12} />
                </button>

                {/* Delete (if more than 1 layer) */}
                {layers.length > 1 && (
                  <button
                    className="sb-layer-icon-btn"
                    onClick={() => onDeleteLayer(layer.id)}
                    title="Delete Layer"
                  >
                    <Trash2 size={12} />
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
