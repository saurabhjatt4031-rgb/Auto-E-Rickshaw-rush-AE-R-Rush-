import React from 'react';
import { X, Volume2, Music, Monitor, RotateCcw } from 'lucide-react';

export default function SettingsModal({ settings, onChangeSettings, onResetSave, onClose }) {
  return (
    <div className="modal-backdrop">
      <div className="glass-panel modal-card" style={{ maxWidth: 520 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
          <h2 className="arcade-title" style={{ margin: 0, color: '#facc15' }}>
            SETTINGS
          </h2>
          <button className="btn-arcade btn-dark" style={{ padding: '8px 10px' }} onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 700 }}>
                <Volume2 size={16} color="#facc15" /> SFX Volume
              </span>
              <span>{Math.round(settings.sfxVolume * 100)}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={settings.sfxVolume}
              onChange={(e) => onChangeSettings({ sfxVolume: parseFloat(e.target.value) })}
              style={{ width: '100%' }}
            />
          </div>

          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 700 }}>
                <Music size={16} color="#06b6d4" /> Racing Music Volume
              </span>
              <span>{Math.round(settings.musicVolume * 100)}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={settings.musicVolume}
              onChange={(e) => onChangeSettings({ musicVolume: parseFloat(e.target.value) })}
              style={{ width: '100%' }}
            />
          </div>

          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 700, marginBottom: 8 }}>
              <Monitor size={16} color="#22c55e" /> Graphics Quality
            </div>
            <div style={{ display: 'flex', gap: 10 }}>
              {['low', 'high'].map((q) => (
                <button
                  key={q}
                  className={`btn-arcade ${settings.graphics === q ? 'btn-primary' : 'btn-dark'}`}
                  style={{ flex: 1, padding: '8px 12px', fontSize: 13 }}
                  onClick={() => onChangeSettings({ graphics: q })}
                >
                  {q === 'high' ? 'HIGH (SHADOWS)' : 'MOBILE 60FPS'}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div style={{ fontWeight: 700, marginBottom: 8 }}>On-Screen Touch Controls</div>
            <div style={{ display: 'flex', gap: 10 }}>
              {[
                { id: 'auto', label: 'AUTO / MOBILE' },
                { id: 'always', label: 'ALWAYS SHOW' },
                { id: 'off', label: 'HIDE' }
              ].map((opt) => (
                <button
                  key={opt.id}
                  className={`btn-arcade ${settings.touchControls === opt.id ? 'btn-cyan' : 'btn-dark'}`}
                  style={{ flex: 1, padding: '8px 10px', fontSize: 11 }}
                  onClick={() => onChangeSettings({ touchControls: opt.id })}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <hr style={{ borderColor: 'rgba(255,255,255,0.12)', width: '100%' }} />

          <button className="btn-arcade btn-danger" style={{ fontSize: 13 }} onClick={onResetSave}>
            <RotateCcw size={16} /> RESET SAVED PROGRESS
          </button>
        </div>
      </div>
    </div>
  );
}