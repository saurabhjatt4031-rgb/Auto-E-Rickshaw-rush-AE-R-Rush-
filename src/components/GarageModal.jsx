import React from 'react';
import { X, Check, Lock, Coins, Zap } from 'lucide-react';
import { COLOR_PALETTE, UPGRADE_DEFS, VEHICLES } from '../game/constants.js';

export default function GarageModal({
  saveData,
  onSelectVehicle,
  onBuyVehicle,
  onChangeColor,
  onUpgrade,
  onClose
}) {
  const currentVeh = VEHICLES.find((v) => v.id === saveData.selectedVehicle) || VEHICLES[0];
  const currentColor = saveData.vehicleColors[currentVeh.id] || currentVeh.defaultColor;

  return (
    <div className="modal-backdrop">
      <div className="glass-panel modal-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <div>
            <h2 className="arcade-title" style={{ margin: 0, color: '#facc15' }}>
              RICKSHAW GARAGE &amp; TUNING
            </h2>
            <div style={{ fontSize: 13, color: '#94a3b8' }}>
              Unlock iconic Indian autos, customize paint &amp; upgrade performance
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: '#facc15', fontWeight: 700 }}>
              <Coins size={18} /> {saveData.coins.toLocaleString()}
            </div>
            <button className="btn-arcade btn-dark" style={{ padding: '8px 10px' }} onClick={onClose}>
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Vehicles Grid */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
            gap: 12,
            marginBottom: 20
          }}
        >
          {VEHICLES.map((v) => {
            const unlocked = saveData.unlockedVehicles.includes(v.id);
            const selected = saveData.selectedVehicle === v.id;
            const canAfford = saveData.coins >= v.price;

            return (
              <div
                key={v.id}
                style={{
                  background: selected ? 'rgba(250, 204, 21, 0.14)' : 'rgba(15, 23, 42, 0.72)',
                  border: selected ? '2px solid #facc15' : '1px solid rgba(255,255,255,0.14)',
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
                    <strong style={{ fontSize: 15, color: '#f8fafc' }}>{v.name}</strong>
                    {v.isBullCart && (
                      <span
                        style={{
                          fontSize: 10,
                          background: '#f97316',
                          color: '#0f172a',
                          padding: '2px 6px',
                          borderRadius: 6,
                          fontWeight: 800
                        }}
                      >
                        BULL CART
                      </span>
                    )}
                  </div>
                  <div style={{ fontSize: 12, color: '#94a3b8', marginTop: 3 }}>{v.tagline}</div>

                  <div style={{ marginTop: 8, fontSize: 11, color: '#cbd5e1', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 4 }}>
                    <span>SPD: {v.stats.speed}</span>
                    <span>ACC: {v.stats.accel}</span>
                    <span>HDL: {v.stats.handling}</span>
                    <span>N2O: {v.stats.nitro}</span>
                  </div>
                </div>

                {unlocked ? (
                  <button
                    className={`btn-arcade ${selected ? 'btn-primary' : 'btn-dark'}`}
                    style={{ padding: '8px 12px', fontSize: 12, width: '100%' }}
                    onClick={() => onSelectVehicle(v.id)}
                  >
                    {selected ? <><Check size={14} /> SELECTED</> : 'SELECT RIDE'}
                  </button>
                ) : (
                  <button
                    className="btn-arcade btn-green"
                    style={{ padding: '8px 12px', fontSize: 12, width: '100%' }}
                    disabled={!canAfford}
                    onClick={() => onBuyVehicle(v)}
                  >
                    <Lock size={14} /> UNLOCK ({v.price})
                  </button>
                )}
              </div>
            );
          })}
        </div>

        {/* Paint & Upgrades Row */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
            gap: 16
          }}
        >
          {/* Paint Selector */}
          <div style={{ background: 'rgba(15, 23, 42, 0.65)', padding: 14, borderRadius: 14 }}>
            <div style={{ fontWeight: 700, marginBottom: 10, fontSize: 14 }}>
              BODY PAINT ({currentVeh.name})
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
              {COLOR_PALETTE.map((c) => {
                const active = currentColor.toLowerCase() === c.hex.toLowerCase();
                return (
                  <button
                    key={c.hex}
                    title={c.name}
                    onClick={() => onChangeColor(currentVeh.id, c.hex)}
                    style={{
                      width: 34,
                      height: 34,
                      borderRadius: '50%',
                      background: c.hex,
                      border: active ? '3px solid #facc15' : '2px solid rgba(255,255,255,0.28)',
                      cursor: 'pointer',
                      transform: active ? 'scale(1.15)' : 'scale(1)'
                    }}
                  />
                );
              })}
            </div>
          </div>

          {/* Performance Upgrades */}
          <div style={{ background: 'rgba(15, 23, 42, 0.65)', padding: 14, borderRadius: 14 }}>
            <div style={{ fontWeight: 700, marginBottom: 10, fontSize: 14 }}>
              PERFORMANCE UPGRADES
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {UPGRADE_DEFS.map((u) => {
                const lvl = saveData.upgrades[u.key] || 1;
                const maxed = lvl >= u.maxLevel;
                const cost = u.baseCost * lvl;
                return (
                  <div
                    key={u.key}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: 10
                    }}
                  >
                    <div>
                      <div style={{ fontSize: 13, fontWeight: 700 }}>
                        {u.label} <span style={{ color: '#facc15' }}>Lv.{lvl}/{u.maxLevel}</span>
                      </div>
                      <div style={{ fontSize: 11, color: '#94a3b8' }}>{u.desc}</div>
                    </div>
                    <button
                      className="btn-arcade btn-cyan"
                      style={{ padding: '6px 12px', fontSize: 11, minWidth: 96 }}
                      disabled={maxed || saveData.coins < cost}
                      onClick={() => onUpgrade(u.key, cost)}
                    >
                      {maxed ? 'MAXED' : <><Zap size={12} /> {cost}</>}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}