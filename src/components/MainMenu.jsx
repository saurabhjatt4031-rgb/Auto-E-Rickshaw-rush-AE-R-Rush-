
import React from 'react';
import {
  Play,
  Wrench,
  Trophy,
  Settings,
  Coins,
  MapPin,
  Flag
} from 'lucide-react';
import { VEHICLES } from '../game/constants.js';
import { TRACKS } from '../game/tracks.js';

export default function MainMenu({
  saveData,
  selectedTrackId,
  onSelectTrack,
  onQuickPlay,
  onOpenGarage,
  onOpenModes,
  onOpenSettings
}) {
  const activeVeh = VEHICLES.find((v) => v.id === saveData.selectedVehicle) || VEHICLES[0];
  const activeTrack = TRACKS.find((t) => t.id === selectedTrackId) || TRACKS[0];

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        zIndex: 10,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding: '18px 22px',
        pointerEvents: 'none'
      }}
    >
      {/* Top Bar */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          gap: 12,
          flexWrap: 'wrap',
          pointerEvents: 'auto'
        }}
      >
        <div>
          <div
            style={{
              display: 'inline-block',
              background: 'linear-gradient(90deg, #facc15, #f97316)',
              color: '#0f172a',
              fontWeight: 800,
              fontSize: 11,
              padding: '3px 10px',
              borderRadius: 999,
              marginBottom: 6,
              letterSpacing: '0.1em'
            }}
          >
            BULL CART &amp; STREET EDITION
          </div>
          <h1
            className="arcade-title"
            style={{
              margin: 0,
              fontSize: 'clamp(1.8rem, 4.5vw, 3.4rem)',
              lineHeight: 1,
              textShadow: '0 6px 24px rgba(0,0,0,0.85)',
              background: 'linear-gradient(180deg, #ffffff 20%, #facc15 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent'
            }}
          >
            AUTO RICKSHAW RUSH
          </h1>
          <div style={{ color: '#cbd5e1', fontSize: 13, marginTop: 4 }}>
            Active Ride: <strong style={{ color: '#facc15' }}>{activeVeh.name}</strong>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div
            className="glass-panel"
            style={{
              padding: '8px 14px',
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              borderRadius: 12
            }}
          >
            <Coins size={18} color="#facc15" />
            <span className="arcade-title" style={{ color: '#facc15', fontSize: 18 }}>
              {saveData.coins.toLocaleString()}
            </span>
          </div>

          <div
            className="glass-panel"
            style={{
              padding: '8px 14px',
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              borderRadius: 12
            }}
          >
            <Trophy size={17} color="#22c55e" />
            <span style={{ fontWeight: 700, fontSize: 14 }}>
              CAREER {saveData.careerProgress}/5
            </span>
          </div>

          <button
            className="btn-arcade btn-dark"
            style={{ padding: '10px 12px' }}
            onClick={onOpenSettings}
            title="Settings"
          >
            <Settings size={18} />
          </button>
        </div>
      </div>

      {/* Bottom Controls & Track Strip */}
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: 14,
          pointerEvents: 'auto'
        }}
      >
        {/* Quick Track Selector */}
        <div
          className="glass-panel"
          style={{
            padding: '10px 14px',
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            overflowX: 'auto'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: '#94a3b8', fontSize: 12, whiteSpace: 'nowrap' }}>
            <MapPin size={14} color="#facc15" /> TRACK:
          </div>
          {TRACKS.map((t) => {
            const active = t.id === activeTrack.id;
            return (
              <button
                key={t.id}
                onClick={() => onSelectTrack(t.id)}
                style={{
                  border: active ? '2px solid #facc15' : '1px solid rgba(255,255,255,0.16)',
                  background: active ? 'rgba(250, 204, 21, 0.2)' : 'rgba(15, 23, 42, 0.7)',
                  color: active ? '#fef08a' : '#e2e8f0',
                  borderRadius: 10,
                  padding: '6px 12px',
                  fontFamily: 'var(--font-ui)',
                  fontWeight: 700,
                  fontSize: 12,
                  cursor: 'pointer',
                  whiteSpace: 'nowrap'
                }}
              >
                {t.name}
              </button>
            );
          })}
        </div>

        {/* Main Action Row */}
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: 12,
            alignItems: 'center',
            justifyContent: 'space-between'
          }}
        >
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
            <button className="btn-arcade btn-primary" style={{ fontSize: 17, padding: '14px 28px' }} onClick={onQuickPlay}>
              <Play size={20} fill="#111827" /> QUICK RACE
            </button>

            <button className="btn-arcade btn-cyan" onClick={onOpenModes}>
              <Flag size={18} /> GAME MODES
            </button>

            <button className="btn-arcade btn-green" onClick={onOpenGarage}>
              <Wrench size={18} /> GARAGE
            </button>
          </div>

          <div style={{ color: '#94a3b8', fontSize: 12 }}>
            Controls: <strong style={{ color: '#f8fafc' }}>WASD / Arrows</strong> Drive •{' '}
            <strong style={{ color: '#f8fafc' }}>Space</strong> Drift •{' '}
            <strong style={{ color: '#f8fafc' }}>Shift</strong> Nitro •{' '}
            <strong style={{ color: '#f8fafc' }}>H</strong> Horn
          </div>
        </div>
      </div>
    </div>
  );
}