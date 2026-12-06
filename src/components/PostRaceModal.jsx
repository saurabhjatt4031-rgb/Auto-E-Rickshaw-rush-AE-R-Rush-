import React from 'react';
import { Trophy, RotateCcw, Home, Coins, ShieldAlert } from 'lucide-react';
import { formatOrdinal, formatTime } from '../game/constants.js';

export default function PostRaceModal({ result, coinsEarned, onRetry, onMenu }) {
  if (!result) return null;

  const isPoliceBusted = result.mode === 'police' && !result.victory;
  const isWin =
    result.victory &&
    (result.mode === 'police' || result.mode === 'timetrial' || result.position <= 3);

  return (
    <div className="modal-backdrop">
      <div className="glass-panel modal-card" style={{ maxWidth: 460, textAlign: 'center' }}>
        <div style={{ marginBottom: 10 }}>
          {isPoliceBusted ? (
            <ShieldAlert size={52} color="#ef4444" />
          ) : (
            <Trophy size={52} color={isWin ? '#facc15' : '#94a3b8'} />
          )}
        </div>

        <h2
          className="arcade-title"
          style={{
            margin: '0 0 6px',
            fontSize: 32,
            color: isPoliceBusted ? '#ef4444' : isWin ? '#facc15' : '#e2e8f0'
          }}
        >
          {isPoliceBusted
            ? 'BUSTED BY POLICE!'
            : result.mode === 'police'
              ? 'PURSUIT ESCAPED!'
              : isWin
                ? 'VICTORY!'
                : 'RACE COMPLETE'}
        </h2>

        <div style={{ color: '#94a3b8', fontSize: 13, marginBottom: 18 }}>
          {result.mode === 'quick' || result.mode === 'career'
            ? `Finished ${formatOrdinal(result.position)} out of ${result.totalRacers} Rickshaws`
            : result.mode === 'timetrial'
              ? 'Time Trial Session Recorded'
              : isPoliceBusted
                ? 'Highway Patrol boxed your auto-rickshaw!'
                : 'You shook off every patrol cruiser!'}
        </div>

        <div
          style={{
            background: 'rgba(15, 23, 42, 0.72)',
            borderRadius: 14,
            padding: 14,
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: 12,
            textAlign: 'left',
            marginBottom: 18
          }}
        >
          <div>
            <div style={{ fontSize: 11, color: '#94a3b8' }}>TOTAL TIME</div>
            <div className="arcade-title" style={{ fontSize: 18 }}>{formatTime(result.raceTime)}</div>
          </div>
          <div>
            <div style={{ fontSize: 11, color: '#94a3b8' }}>BEST LAP</div>
            <div className="arcade-title" style={{ fontSize: 18, color: '#22d3ee' }}>
              {formatTime(result.bestLap)}
            </div>
          </div>
          <div>
            <div style={{ fontSize: 11, color: '#94a3b8' }}>DRIFT SCORE</div>
            <div className="arcade-title" style={{ fontSize: 18, color: '#f97316' }}>
              {result.totalDriftScore.toLocaleString()}
            </div>
          </div>
          <div>
            <div style={{ fontSize: 11, color: '#94a3b8' }}>COINS EARNED</div>
            <div className="arcade-title" style={{ fontSize: 18, color: '#facc15', display: 'flex', alignItems: 'center', gap: 6 }}>
              <Coins size={16} /> +{coinsEarned}
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 12 }}>
          <button className="btn-arcade btn-primary" style={{ flex: 1 }} onClick={onRetry}>
            <RotateCcw size={18} /> RACE AGAIN
          </button>
          <button className="btn-arcade btn-dark" style={{ flex: 1 }} onClick={onMenu}>
            <Home size={18} /> MENU
          </button>
        </div>
      </div>
    </div>
  );
}