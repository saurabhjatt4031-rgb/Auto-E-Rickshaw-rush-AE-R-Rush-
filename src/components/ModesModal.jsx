import React from 'react';
import { X, Play, ShieldAlert, Trophy, Clock, Compass, Flag } from 'lucide-react';
import { CAREER_EVENTS, GAME_MODES, formatTime } from '../game/constants.js';
import { TRACKS } from '../game/tracks.js';

export default function ModesModal({
  saveData,
  selectedTrackId,
  onSelectTrack,
  onStartMode,
  onStartCareerEvent,
  onClose
}) {
  const modeIcons = {
    quick: <Flag size={18} color="#facc15" />,
    career: <Trophy size={18} color="#22c55e" />,
    police: <ShieldAlert size={18} color="#ef4444" />,
    timetrial: <Clock size={18} color="#06b6d4" />,
    freeroam: <Compass size={18} color="#f97316" />
  };

  return (
    <div className="modal-backdrop">
      <div className="glass-panel modal-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <div>
            <h2 className="arcade-title" style={{ margin: 0, color: '#06b6d4' }}>
              GAME MODES &amp; CAREER
            </h2>
            <div style={{ fontSize: 13, color: '#94a3b8' }}>
              Select a track and launch any racing mode
            </div>
          </div>
          <button className="btn-arcade btn-dark" style={{ padding: '8px 10px' }} onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        {/* Track Selection */}
        <div style={{ marginBottom: 16 }}>
          <div style={{ fontSize: 12, fontWeight: 700, color: '#cbd5e1', marginBottom: 8 }}>
            SELECT TRACK FOR QUICK / POLICE / TIME TRIAL / FREE ROAM
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(165px, 1fr))', gap: 8 }}>
            {TRACKS.map((t) => {
              const active = t.id === selectedTrackId;
              const best = saveData.bestTimes[t.id];
              return (
                <button
                  key={t.id}
                  onClick={() => onSelectTrack(t.id)}
                  style={{
                    textAlign: 'left',
                    padding: '10px 12px',
                    borderRadius: 12,
                    cursor: 'pointer',
                    background: active ? 'rgba(250, 204, 21, 0.18)' : 'rgba(15, 23, 42, 0.72)',
                    border: active ? '2px solid #facc15' : '1px solid rgba(255,255,255,0.12)',
                    color: '#f8fafc'
                  }}
                >
                  <div style={{ fontWeight: 700, fontSize: 13 }}>{t.name}</div>
                  <div style={{ fontSize: 11, color: '#94a3b8', marginTop: 2 }}>{t.subtitle}</div>
                  {best && (
                    <div style={{ fontSize: 11, color: '#22c55e', marginTop: 4 }}>
                      Best Lap: {formatTime(best)}
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Standard Modes */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(195px, 1fr))',
            gap: 10,
            marginBottom: 20
          }}
        >
          {GAME_MODES.filter((m) => m.id !== 'career').map((m) => (
            <div
              key={m.id}
              style={{
                background: 'rgba(15, 23, 42, 0.72)',
                border: '1px solid rgba(255,255,255,0.14)',
                borderRadius: 14,
                padding: 12,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                gap: 10
              }}
            >
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 700 }}>
                    {modeIcons[m.id]} {m.name}
                  </span>
                  <span style={{ fontSize: 10, background: 'rgba(255,255,255,0.12)', padding: '2px 6px', borderRadius: 6 }}>
                    {m.badge}
                  </span>
                </div>
                <div style={{ fontSize: 12, color: '#94a3b8', marginTop: 6 }}>{m.desc}</div>
              </div>
              <button
                className="btn-arcade btn-primary"
                style={{ padding: '8px 12px', fontSize: 12, width: '100%' }}
                onClick={() => onStartMode(m.id)}
              >
                <Play size={14} fill="#111827" /> START
              </button>
            </div>
          ))}
        </div>

        {/* Career Championship Events */}
        <div>
          <div style={{ fontSize: 13, fontWeight: 700, color: '#22c55e', marginBottom: 8 }}>
            CAREER CHAMPIONSHIP ({saveData.careerProgress}/5 COMPLETED)
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {CAREER_EVENTS.map((ev) => {
              const unlocked = ev.index <= saveData.careerProgress;
              const cleared = ev.index < saveData.careerProgress;
              return (
                <div
                  key={ev.index}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    flexWrap: 'wrap',
                    gap: 10,
                    padding: '10px 14px',
                    borderRadius: 12,
                    background: 'rgba(15, 23, 42, 0.72)',
                    border: cleared ? '1px solid #22c55e' : '1px solid rgba(255,255,255,0.12)',
                    opacity: unlocked ? 1 : 0.55
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 14 }}>
                      {ev.title} {cleared && <span style={{ color: '#22c55e', fontSize: 12 }}>✓ CLEARED</span>}
                    </div>
                    <div style={{ fontSize: 12, color: '#94a3b8' }}>
                      {ev.desc} • Reward: <strong style={{ color: '#facc15' }}>{ev.rewardCoins} Coins</strong>
                    </div>
                  </div>
                  <button
                    className="btn-arcade btn-green"
                    style={{ padding: '8px 14px', fontSize: 12 }}
                    disabled={!unlocked}
                    onClick={() => onStartCareerEvent(ev)}
                  >
                    {unlocked ? 'RACE EVENT' : 'LOCKED'}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}