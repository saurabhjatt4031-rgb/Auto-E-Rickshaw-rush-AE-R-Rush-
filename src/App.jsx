import React, { useEffect, useRef, useState } from 'react';
import ShowcaseCanvas from './components/ShowcaseCanvas.jsx';
import MainMenu from './components/MainMenu.jsx';
import GarageModal from './components/GarageModal.jsx';
import ModesModal from './components/ModesModal.jsx';
import SettingsModal from './components/SettingsModal.jsx';
import RaceHUD from './components/RaceHUD.jsx';
import PostRaceModal from './components/PostRaceModal.jsx';
import { TRACKS } from './game/tracks.js';
import { RaceEngine } from './game/RaceEngine.js';
import { audioManager } from './game/AudioManager.js';
import { loadProgress, resetProgress, saveProgress } from './utils/storage.js';

const INITIAL_HUD = {
  speedKmh: 0,
  position: 1,
  totalRacers: 8,
  lap: 1,
  totalLaps: 3,
  raceProgressPct: 0,
  raceTime: 0,
  nitro: 100,
  isNitro: false,
  isDrifting: false,
  driftScore: 0,
  totalDriftScore: 0,
  raceCoins: 0,
  comboCount: 0,
  cameraMode: 0,
  pursuitActive: false,
  wantedLevel: 0,
  escapeProgress: 0,
  caughtProgress: 0,
  trackSamples: [],
  boostPadsMap: [],
  racersMap: [],
  policeMap: []
};

export default function App() {
  const [saveData, setSaveData] = useState(() => loadProgress());
  const [selectedTrackId, setSelectedTrackId] = useState(TRACKS[0].id);
  const [modal, setModal] = useState(null);
  const [raceConfig, setRaceConfig] = useState(null);
  const [hud, setHud] = useState(INITIAL_HUD);
  const [countdownText, setCountdownText] = useState(null);
  const [toast, setToast] = useState(null);
  const [paused, setPaused] = useState(false);
  const [raceResult, setRaceResult] = useState(null);
  const [coinsEarned, setCoinsEarned] = useState(0);

  const raceContainerRef = useRef(null);
  const engineRef = useRef(null);
  const toastTimerRef = useRef(null);

  useEffect(() => {
    saveProgress(saveData);
    audioManager.setVolumes(saveData.settings.sfxVolume, saveData.settings.musicVolume);
  }, [saveData]);

  useEffect(() => {
    if (!raceConfig || !raceContainerRef.current) return;

    const trackDef = TRACKS.find((t) => t.id === raceConfig.trackId) || TRACKS[0];
    setHud(INITIAL_HUD);
    setPaused(false);
    setRaceResult(null);
    setCountdownText(raceConfig.mode === 'freeroam' ? null : '3');

    const engine = new RaceEngine({
      container: raceContainerRef.current,
      trackDef,
      mode: raceConfig.mode,
      laps: raceConfig.laps || 3,
      heavyTraffic: Boolean(raceConfig.heavyTraffic),
      difficulty: raceConfig.difficulty || 1.0,
      policeActive: Boolean(raceConfig.policeActive),
      saveData,
      onHudUpdate: (snapshot) => setHud(snapshot),
      onCountdownChange: (txt) => setCountdownText(txt),
      onToast: (msg) => {
        setToast(msg);
        if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
        toastTimerRef.current = setTimeout(() => setToast(null), 1600);
      },
      onRaceFinish: (result) => {
        handleFinishRewards(result, raceConfig);
      }
    });

    engineRef.current = engine;

    return () => {
      engine.destroy();
      engineRef.current = null;
    };
  }, [raceConfig]);

  const handleFinishRewards = (result, config) => {
    let reward = 80 + (result.raceCoins || 0);
    if (result.mode === 'quick' || result.mode === 'career') {
      const posBonus = Math.max(0, 9 - result.position) * 70;
      reward += posBonus;
    } else if (result.mode === 'police') {
      reward = (result.victory ? 550 : 90) + (result.raceCoins || 0);
    } else if (result.mode === 'timetrial') {
      reward = 250 + (result.raceCoins || 0);
    }
    reward += Math.min(300, Math.round(result.totalDriftScore * 0.1));

    if (result.mode === 'career' && result.position <= 3 && config.careerEvent) {
      reward += config.careerEvent.rewardCoins;
    }

    setCoinsEarned(reward);
    setRaceResult(result);

    setSaveData((prev) => {
      const nextBest = { ...prev.bestTimes };
      const curBest = nextBest[config.trackId];
      if (!curBest || result.bestLap < curBest) {
        nextBest[config.trackId] = result.bestLap;
      }
      let nextCareer = prev.careerProgress;
      if (
        result.mode === 'career' &&
        result.position <= 3 &&
        config.careerEvent &&
        config.careerEvent.index >= prev.careerProgress
      ) {
        nextCareer = Math.min(5, config.careerEvent.index + 1);
      }
      return {
        ...prev,
        coins: prev.coins + reward,
        bestTimes: nextBest,
        careerProgress: nextCareer,
        totalRaces: prev.totalRaces + 1
      };
    });
  };

  const launchRace = (mode, opts = {}) => {
    audioManager.init();
    setModal(null);
    setRaceConfig({
      key: Date.now(),
      mode,
      trackId: opts.trackId || selectedTrackId,
      laps: opts.laps || 3,
      heavyTraffic: Boolean(opts.heavyTraffic),
      difficulty: opts.difficulty || 1.0,
      policeActive: opts.policeActive || false,
      careerEvent: opts.careerEvent || null
    });
  };

  const exitToMenu = () => {
    setRaceConfig(null);
    setRaceResult(null);
    setPaused(false);
    setCountdownText(null);
  };

  const currentColor = saveData.vehicleColors[saveData.selectedVehicle] || '#16a34a';
  const activeTrack =
    TRACKS.find((t) => t.id === (raceConfig ? raceConfig.trackId : selectedTrackId)) || TRACKS[0];

  return (
    <div className="app-shell">
      {!raceConfig ? (
        <>
          <ShowcaseCanvas
            selectedVehicle={saveData.selectedVehicle}
            vehicleColor={currentColor}
          />
          <MainMenu
            saveData={saveData}
            selectedTrackId={selectedTrackId}
            onSelectTrack={setSelectedTrackId}
            onQuickPlay={() => launchRace('quick')}
            onOpenGarage={() => setModal('garage')}
            onOpenModes={() => setModal('modes')}
            onOpenSettings={() => setModal('settings')}
          />
        </>
      ) : (
        <>
          <div ref={raceContainerRef} className="canvas-layer" />
          <RaceHUD
            hud={hud}
            mode={raceConfig.mode}
            trackName={activeTrack.name}
            countdownText={countdownText}
            toast={toast}
            paused={paused}
            touchMode={saveData.settings.touchControls}
            onSetInput={(k, v) => {
              if (engineRef.current) engineRef.current.setInput(k, v);
            }}
            onHorn={() => {
              if (engineRef.current) engineRef.current.honkHorn();
            }}
            onCycleCamera={() => {
              if (engineRef.current) engineRef.current.cycleCamera();
            }}
            onTogglePause={() => {
              const next = !paused;
              setPaused(next);
              if (engineRef.current) engineRef.current.setPaused(next);
            }}
            onRestart={() => launchRace(raceConfig.mode, raceConfig)}
            onExitMenu={exitToMenu}
          />
          <PostRaceModal
            result={raceResult}
            coinsEarned={coinsEarned}
            onRetry={() => launchRace(raceConfig.mode, raceConfig)}
            onMenu={exitToMenu}
          />
        </>
      )}

      {modal === 'garage' && (
        <GarageModal
          saveData={saveData}
          onSelectVehicle={(id) =>
            setSaveData((p) => ({ ...p, selectedVehicle: id }))
          }
          onBuyVehicle={(veh) =>
            setSaveData((p) => {
              if (p.coins < veh.price || p.unlockedVehicles.includes(veh.id)) return p;
              return {
                ...p,
                coins: p.coins - veh.price,
                unlockedVehicles: [...p.unlockedVehicles, veh.id],
                selectedVehicle: veh.id
              };
            })
          }
          onChangeColor={(vehId, hex) =>
            setSaveData((p) => ({
              ...p,
              vehicleColors: { ...p.vehicleColors, [vehId]: hex }
            }))
          }
          onUpgrade={(key, cost) =>
            setSaveData((p) => {
              const lvl = p.upgrades[key] || 1;
              if (lvl >= 5 || p.coins < cost) return p;
              return {
                ...p,
                coins: p.coins - cost,
                upgrades: { ...p.upgrades, [key]: lvl + 1 }
              };
            })
          }
          onClose={() => setModal(null)}
        />
      )}

      {modal === 'modes' && (
        <ModesModal
          saveData={saveData}
          selectedTrackId={selectedTrackId}
          onSelectTrack={setSelectedTrackId}
          onStartMode={(modeId, opts) => launchRace(modeId, opts)}
          onStartCareerEvent={(ev) =>
            launchRace('career', {
              trackId: ev.trackId,
              laps: ev.laps,
              difficulty: ev.difficulty,
              policeActive: ev.policeActive,
              careerEvent: ev
            })
          }
          onClose={() => setModal(null)}
        />
      )}

      {modal === 'settings' && (
        <SettingsModal
          settings={saveData.settings}
          onChangeSettings={(patch) =>
            setSaveData((p) => ({
              ...p,
              settings: { ...p.settings, ...patch }
            }))
          }
          onResetSave={() => {
            const fresh = resetProgress();
            setSaveData(fresh);
            setModal(null);
          }}
          onClose={() => setModal(null)}
        />
      )}
    </div>
  );
}