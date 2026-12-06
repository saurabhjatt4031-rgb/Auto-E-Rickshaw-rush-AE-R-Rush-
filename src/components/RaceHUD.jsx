import React, { useState } from 'react';
import {
  Pause,
  Play,
  Home,
  RotateCcw,
  ChevronLeft,
  ChevronRight,
  Flame,
  Volume2,
  ShieldAlert,
  Camera,
  Coins
} from 'lucide-react';
import MiniMap from './MiniMap.jsx';
import { formatOrdinal, formatTime } from '../game/constants.js';

export default function RaceHUD({
  hud,
  mode,
  trackName,
  countdownText,
  toast,
  paused,
  touchMode,
  onSetInput,
  onHorn,
  onCycleCamera,
  onTogglePause,
  onRestart,
  onExitMenu
}) {
  const [activeBtns, setActiveBtns] = useState({});

  const isTouchDevice =
    typeof window !== 'undefined' &&
    ('ontouchstart' in window || navigator.maxTouchPoints > 0 || window.innerWidth < 960);

  const showTouchControls =
    touchMode === 'always' || (touchMode === 'auto' && isTouchDevice);

  const bindTouch = (key) => ({
    onPointerDown: (e) => {
      e.preventDefault();
      if (e.currentTarget.setPointerCapture) {
        e.currentTarget.setPointerCapture(e.pointerId);
      }
      setActiveBtns((s) => ({ ...s, [key]: true }));
      onSetInput(key, true);
    },
    onPointerUp: (e) => {
      e.preventDefault();
      setActiveBtns((s) => ({ ...s, [key]: false }));
      onSetInput(key, false);
    },
    onPointerCancel: () => {
      setActiveBtns((s) => ({ ...s, [key]: false }));
      onSetInput(key, false);
    },
    onPointerLeave: (e) => {
      if (e.buttons === 0) {
        setActiveBtns((s) => ({ ...s, [key]: false }));
        onSetInput(key, false);
      }
    }
  });

  return (
    <>
      {hud.isNitro && <div className="speed-lines" />}
      {hud.pursuitActive && <div className="siren-flash" />}

      <div
        style={{
          position: 'absolute',
          inset: 0,
          zIndex: 10,
          pointerEvents: 'none',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '12px 16px'
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div
              className="glass-panel"
              style={{
                padding: '10px 16px',
                display: 'flex',
                alignItems: 'center',
                gap: 16,
                borderRadius: 14
              }}
            >
              {(mode === 'quick' || mode === 'career') && (
                <div>
                  <div style={{ fontSize: 10, color: '#94a3b8' }}>POS</div>
                  <div className="arcade-title" style={{ fontSize: 26, color: '#facc15', lineHeight: 1 }}>
                    {formatOrdinal(hud.position)}{' '}
                    <span style={{ fontSize: 14, color: '#cbd5e1' }}>/ {hud.totalRacers}</span>
                  </div>
                </div>
              )}

              {mode !== 'police' && mode !== 'freeroam' && (
                <div>
                  <div style={{ fontSize: 10, color: '#94a3b8' }}>LAP</div>
                  <div className="arcade-title" style={{ fontSize: 24, lineHeight: 1 }}>
                    {hud.lap} <span style={{ fontSize: 14, color: '#cbd5e1' }}>/ {hud.totalLaps}</span>
                  </div>
                </div>
              )}

              <div>
                <div style={{ fontSize: 10, color: '#94a3b8' }}>TIME</div>
                <div className="arcade-title" style={{ fontSize: 20, color: '#22d3ee', lineHeight: 1 }}>
                  {formatTime(hud.raceTime)}
                </div>
              </div>

              <div>
                <div style={{ fontSize: 10, color: '#94a3b8' }}>COINS</div>
                <div
                  className="arcade-title"
                  style={{ fontSize: 18, color: '#facc15', lineHeight: 1, display: 'flex', alignItems: 'center', gap: 4 }}
                >
                  <Coins size={15} /> {hud.raceCoins || 0}
                </div>
              </div>
            </div>

            {hud.isDrifting && hud.driftScore > 15 && (
              <div
                className="glass-panel"
                style={{
                  padding: '6px 14px',
                  borderColor: '#f97316',
                  background: 'rgba(234, 88, 12, 0.38)',
                  width: 'fit-content'
                }}
              >
                <span className="arcade-title" style={{ color: '#fef08a', fontSize: 18 }}>
                  DRIFT +{hud.driftScore}
                </span>
              </div>
            )}

            {hud.comboCount >= 2 && (
              <div
                className="glass-panel"
                style={{
                  padding: '4px 12px',
                  borderColor: '#22d3ee',
                  background: 'rgba(6, 182, 212, 0.35)',
                  width: 'fit-content'
                }}
              >
                <span className="arcade-title" style={{ color: '#e0f2fe', fontSize: 14 }}>
                  DESI COMBO x{hud.comboCount}
                </span>
              </div>
            )}

            {toast && (
              <div
                className="glass-panel"
                style={{
                  padding: '6px 14px',
                  borderColor: '#facc15',
                  background: 'rgba(15, 23, 42, 0.88)',
                  width: 'fit-content'
                }}
              >
                <span className="arcade-title" style={{ color: '#facc15', fontSize: 15 }}>
                  {toast}
                </span>
              </div>
            )}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, pointerEvents: 'auto' }}>
            <div style={{ display: 'flex', gap: 8 }}>
              <button
                className="btn-arcade btn-dark"
                style={{ padding: '8px 12px', borderRadius: 12 }}
                onClick={onHorn}
                title="Horn — Clear Traffic (H)"
              >
                <Volume2 size={17} color="#facc15" />
              </button>
              <button
                className="btn-arcade btn-dark"
                style={{ padding: '8px 12px', borderRadius: 12 }}
                onClick={onCycleCamera}
                title="Switch Camera (C)"
              >
                <Camera size={17} color="#22d3ee" />
              </button>
              <button
                className="btn-arcade btn-dark"
                style={{ padding: '8px 12px', borderRadius: 12 }}
                onClick={onTogglePause}
                title="Pause"
              >
                <Pause size={17} />
              </button>
            </div>
            <div style={{ fontSize: 11, color: '#cbd5e1', textShadow: '0 2px 6px #000' }}>
              {trackName}
            </div>
          </div>

          <MiniMap
            trackSamples={hud.trackSamples}
            racersMap={hud.racersMap}
            policeMap={hud.policeMap}
            boostPadsMap={hud.boostPadsMap}
            raceProgressPct={hud.raceProgressPct}
          />
        </div>

        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 10
          }}
        >
          {countdownText && (
            <div
              key={countdownText}
              className="countdown-text"
              style={{
                color: countdownText === 'GO!' ? '#22c55e' : '#facc15'
              }}
            >
              {countdownText}
            </div>
          )}
        </div>

        <div
          style={{
            position: 'absolute',
            right: 16,
            top: '50%',
            transform: 'translateY(-50%)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'flex-end',
            gap: 10
          }}
        >
          <div
            className="glass-panel"
            style={{
              padding: '10px 14px',
              textAlign: 'right',
              minWidth: 104,
              borderRadius: 14
            }}
          >
            <div
              className="arcade-title"
              style={{
                fontSize: 32,
                lineHeight: 1,
                color: hud.isNitro ? '#22d3ee' : '#ffffff'
              }}
            >
              {hud.speedKmh}
            </div>
            <div style={{ fontSize: 11, color: '#94a3b8', fontWeight: 700 }}>KM/H</div>
          </div>

          <div
            className="glass-panel"
            style={{ padding: '8px 12px', width: 120, borderRadius: 12 }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, marginBottom: 4 }}>
              <span style={{ color: '#22d3ee', fontWeight: 700 }}>NITRO</span>
              <span>{Math.round(hud.nitro)}%</span>
            </div>
            <div
              style={{
                width: '100%',
                height: 8,
                background: 'rgba(255,255,255,0.14)',
                borderRadius: 99,
                overflow: 'hidden'
              }}
            >
              <div
                style={{
                  width: `${hud.nitro}%`,
                  height: '100%',
                  background: 'linear-gradient(90deg, #06b6d4, #3b82f6)',
                  transition: 'width 0.08s linear'
                }}
              />
            </div>
          </div>

          {hud.pursuitActive && (
            <div
              className="glass-panel"
              style={{
                padding: '8px 12px',
                width: 155,
                borderColor: '#ef4444',
                background: 'rgba(127, 29, 29, 0.65)'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, fontWeight: 800, color: '#fecaca' }}>
                <ShieldAlert size={14} color="#ef4444" /> POLICE PURSUIT
              </div>
              <div style={{ color: '#facc15', fontSize: 13, marginTop: 2 }}>
                {'★'.repeat(hud.wantedLevel)}{'☆'.repeat(3 - hud.wantedLevel)}
              </div>
              <div style={{ fontSize: 10, color: '#e2e8f0', marginTop: 4 }}>
                ESCAPE: {hud.escapeProgress}%
              </div>
              <div style={{ width: '100%', height: 6, background: 'rgba(0,0,0,0.45)', borderRadius: 99, marginTop: 2 }}>
                <div
                  style={{
                    width: `${hud.escapeProgress}%`,
                    height: '100%',
                    background: '#22c55e',
                    borderRadius: 99
                  }}
                />
              </div>
              {hud.caughtProgress > 5 && (
                <div style={{ fontSize: 10, color: '#fca5a5', marginTop: 4 }}>
                  PINNED: {hud.caughtProgress}%
                </div>
              )}
            </div>
          )}
        </div>

        {showTouchControls ? (
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'flex-end',
              pointerEvents: 'auto',
              paddingBottom: 4
            }}
          >
            <div style={{ display: 'flex', gap: 12 }}>
              <button
                className={`touch-pad-btn ${activeBtns.left ? 'active' : ''}`}
                style={{ width: 78, height: 74 }}
                {...bindTouch('left')}
              >
                <ChevronLeft size={34} />
              </button>
              <button
                className={`touch-pad-btn ${activeBtns.right ? 'active' : ''}`}
                style={{ width: 78, height: 74 }}
                {...bindTouch('right')}
              >
                <ChevronRight size={34} />
              </button>
            </div>

            <div style={{ display: 'flex', gap: 10 }}>
              <button
                className={`touch-pad-btn drift-btn ${activeBtns.drift ? 'active' : ''}`}
                style={{ width: 72, height: 64, fontSize: 12 }}
                {...bindTouch('drift')}
              >
                DRIFT
              </button>
              <button
                className={`touch-pad-btn nitro-btn ${hud.nitro > 15 ? 'nitro-ready' : ''} ${activeBtns.nitro ? 'active' : ''}`}
                style={{ width: 72, height: 64, fontSize: 12 }}
                {...bindTouch('nitro')}
              >
                <Flame size={20} color="#22d3ee" />
                NITRO
              </button>
            </div>

            <div style={{ display: 'flex', gap: 12 }}>
              <button
                className={`touch-pad-btn ${activeBtns.down ? 'active' : ''}`}
                style={{ width: 72, height: 74, fontSize: 12, borderColor: 'rgba(239,68,68,0.6)' }}
                {...bindTouch('down')}
              >
                BRAKE
              </button>
              <button
                className={`touch-pad-btn ${activeBtns.up ? 'active' : ''}`}
                style={{ width: 82, height: 84, fontSize: 13, borderColor: 'rgba(34,197,94,0.7)' }}
                {...bindTouch('up')}
              >
                GAS
              </button>
            </div>
          </div>
        ) : (
          <div style={{ display: 'flex', justifyContent: 'center' }}>
            <div
              className="glass-panel"
              style={{ padding: '6px 14px', fontSize: 12, color: '#cbd5e1', borderRadius: 10 }}
            >
              <strong>W/↑</strong> Gas • <strong>S/↓</strong> Brake • <strong>A/D</strong> Steer •{' '}
              <strong>SPACE</strong> Drift • <strong>SHIFT</strong> Nitro • <strong>H</strong> Horn (Clear Traffic) •{' '}
              <strong>C</strong> Camera
            </div>
          </div>
        )}
      </div>

      {paused && (
        <div className="modal-backdrop">
          <div className="glass-panel modal-card" style={{ maxWidth: 380, textAlign: 'center' }}>
            <h2 className="arcade-title" style={{ color: '#facc15', marginTop: 0 }}>
              RACE PAUSED
            </h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <button className="btn-arcade btn-primary" onClick={onTogglePause}>
                <Play size={18} fill="#111827" /> RESUME
              </button>
              <button className="btn-arcade btn-cyan" onClick={onRestart}>
                <RotateCcw size={18} /> RESTART
              </button>
              <button className="btn-arcade btn-dark" onClick={onExitMenu}>
                <Home size={18} /> MAIN MENU
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}