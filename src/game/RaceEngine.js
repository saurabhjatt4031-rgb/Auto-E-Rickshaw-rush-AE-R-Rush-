import * as THREE from 'three';
import { AI_NAMES, VEHICLES } from './constants.js';
import { buildTrackData, buildTrackEnvironment, findNearestTrackSample } from './tracks.js';
import {
    createAutoRickshawMesh,
    createPoliceCarMesh,
    createTrafficVehicleMesh
} from './VehicleFactory.js';
import { ParticleSystem } from './ParticleSystem.js';
import { audioManager } from './AudioManager.js';

export class RaceEngine {
    constructor({
        container,
        trackDef,
        mode,
        laps = 3,
        heavyTraffic = false,
        difficulty = 1.0,
        policeActive = false,
        saveData,
        onHudUpdate,
        onCountdownChange,
        onRaceFinish,
        onToast
    }) {
        this.container = container;
        this.trackDef = trackDef;
        this.mode = mode;
        this.totalLaps = laps;
        this.heavyTraffic = heavyTraffic;
        this.difficulty = difficulty;
        this.policeEnabled = policeActive || mode === 'police';
        this.saveData = saveData;
        this.onHudUpdate = onHudUpdate;
        this.onCountdownChange = onCountdownChange;
        this.onRaceFinish = onRaceFinish;
        this.onToast = onToast;

        this.destroyed = false;
        this.paused = false;
        this.finished = false;
        this.clock = new THREE.Clock();
        this.raceTime = 0;
        this.countdownTimer = mode === 'freeroam' ? 0 : 3.3;
        this.lastBeepSecond = 4;
        this.hudSyncAccum = 0;
        this.toastCooldown = 0;
        this.cameraMode = 0;
        this.raceCoins = 0;
        this.padBoostTimer = 0;
        this.comboCount = 0;
        this.comboTimer = 0;
        this.draftTimer = 0;

        this.input = { up: false, down: false, left: false, right: false, drift: false, nitro: false };

        this.initRendererAndScene();
        this.initTrackAndEntities();
        this.bindKeyboard();
        this.resize();
        this.animate();
    }

    initRendererAndScene() {
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(this.trackDef.skyColor);
        this.scene.fog = new THREE.FogExp2(this.trackDef.fogColor, this.trackDef.isNight ? 0.0042 : 0.0026);

        const w = this.container.clientWidth || window.innerWidth;
        const h = this.container.clientHeight || window.innerHeight;
        this.camera = new THREE.PerspectiveCamera(64, w / h, 0.3, 700);

        const highGfx = this.saveData.settings.graphics === 'high';
        this.renderer = new THREE.WebGLRenderer({ antialias: highGfx, powerPreference: 'high-performance' });
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, highGfx ? 1.85 : 1.15));
        this.renderer.setSize(w, h);
        this.renderer.shadowMap.enabled = highGfx;
        this.renderer.shadowMap.type = THREE.PCFShadowMap;
        this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
        this.renderer.toneMappingExposure = 1.08;

        this.container.innerHTML = '';
        this.container.appendChild(this.renderer.domElement);

        this.scene.add(
            new THREE.HemisphereLight(
                this.trackDef.skyColor,
                this.trackDef.groundColor,
                this.trackDef.ambientIntensity
            )
        );

        this.sun = new THREE.DirectionalLight(this.trackDef.sunColor, this.trackDef.sunIntensity);
        this.sun.position.set(110, 160, 80);
        if (highGfx) {
            this.sun.castShadow = true;
            this.sun.shadow.mapSize.set(1024, 1024);
            this.sun.shadow.camera.near = 20;
            this.sun.shadow.camera.far = 420;
            const d = 140;
            this.sun.shadow.camera.left = -d;
            this.sun.shadow.camera.right = d;
            this.sun.shadow.camera.top = d;
            this.sun.shadow.camera.bottom = -d;
        }
        this.scene.add(this.sun);
        this.scene.add(this.sun.target);

        this.particles = new ParticleSystem(this.scene, highGfx ? 320 : 160);
    }

    initTrackAndEntities() {
        this.trackData = buildTrackData(this.trackDef);
        const { oceanMesh, destructibles, collectibles, boostPads, ramps, speedTraps } =
        buildTrackEnvironment(this.scene, this.trackData);
        this.oceanMesh = oceanMesh;
        this.destructibles = destructibles || [];
        this.collectibles = collectibles || [];
        this.boostPads = boostPads || [];
        this.ramps = ramps || [];
        this.speedTraps = speedTraps || [];

        const up = this.saveData.upgrades;
        const vehDef = VEHICLES.find((v) => v.id === this.saveData.selectedVehicle) || VEHICLES[0];
        const customColor = this.saveData.vehicleColors[vehDef.id] || vehDef.defaultColor;

        const baseMaxSpeed = 42 + (vehDef.stats.speed - 70) * 0.35 + (up.engine - 1) * 2.4;
        const baseAccel = 26 + (vehDef.stats.accel - 70) * 0.25 + (up.engine - 1) * 2.2;
        const turnRate = 2.15 + (vehDef.stats.handling - 70) * 0.02 + (up.handling - 1) * 0.14;
        const brakeForce = 36 + (up.braking - 1) * 4.5;
        const nitroCap = 100 + (up.nitro - 1) * 20;

        const classicAiPool = VEHICLES.filter((v) => !v.isCustomGlb && !v.isBullCart);
        this.racers = [];
        const totalRacers = this.mode === 'quick' || this.mode === 'career' ? 8 : 1;

        for (let i = 0; i < totalRacers; i++) {
            const isPlayer = i === 0;
            const startSlot = totalRacers - 1 - i;
            const sampleIdx =
                (this.trackData.sampleCount - 4 - startSlot * 3 + this.trackData.sampleCount) %
                this.trackData.sampleCount;
            const s = this.trackData.samples[sampleIdx];
            const lateral = (startSlot % 2 === 0 ? -1 : 1) * 3.8;
            const pos = s.pos.clone().addScaledVector(s.right, lateral);
            const yaw = Math.atan2(-s.tangent.x, -s.tangent.z);

            let mesh;
            if (isPlayer) {
                mesh = createAutoRickshawMesh({
                    vehicleId: vehDef.id,
                    bodyColor: customColor,
                    roofColor: vehDef.roofColor,
                    isBullCart: vehDef.isBullCart,
                    isNight: Boolean(this.trackDef.isNight)
                });
            } else {
                const aiVeh = classicAiPool[i % classicAiPool.length];
                const aiColors = ['#dc2626', '#2563eb', '#16a34a', '#9333ea', '#ea580c', '#0d9488', '#db2777'];
                mesh = createAutoRickshawMesh({
                    vehicleId: aiVeh.id,
                    bodyColor: aiColors[(i - 1) % aiColors.length],
                    roofColor: '#facc15',
                    isBullCart: false,
                    isNight: Boolean(this.trackDef.isNight)
                });
            }

            mesh.position.copy(pos);
            mesh.rotation.y = yaw;
            this.scene.add(mesh);

            this.racers.push({
                id: isPlayer ? 'player' : `ai_${i}`,
                name: isPlayer ? 'YOU' : AI_NAMES[(i - 1) % AI_NAMES.length],
                isPlayer,
                mesh,
                pos: pos.clone(),
                yaw,
                speed: 0,
                maxSpeed: isPlayer ? baseMaxSpeed : (38 + (i % 4) * 1.9) * this.difficulty,
                accel: isPlayer ? baseAccel : 24 * this.difficulty,
                turnRate,
                brakeForce,
                sampleIndex: sampleIdx,
                t: s.t,
                lap: 1,
                nextCheckpoint: 1,
                progress: s.t - 0.05,
                bestLap: Infinity,
                lapStartTime: 0,
                finished: false,
                finishTime: 0,
                isDrifting: false,
                driftAngle: 0,
                driftScore: 0,
                driftDuration: 0,
                totalDriftScore: 0,
                nitro: nitroCap,
                maxNitro: nitroCap,
                isNitro: false,
                hitCooldown: 0,
                airY: 0,
                airVy: 0,
                aiLaneOffset: lateral,
                aiTargetOffset: lateral,
                aiLaneTimer: 1.5 + Math.random() * 2,
                rollVisual: 0,
                pitchVisual: 0
            });
        }

        this.player = this.racers[0];

        this.traffic = [];
        const trafficCount = this.mode === 'timetrial' ? 0 : this.heavyTraffic ? 22 : 12;
        const types = ['car', 'bus', 'auto', 'car'];
        for (let i = 0; i < trafficCount; i++) {
            const idx = Math.floor(((i + 1) / (trafficCount + 1)) * this.trackData.sampleCount);
            const s = this.trackData.samples[idx];
            const laneOffset = (i % 2 === 0 ? -1 : 1) * (this.trackData.roadWidth * 0.24);
            const pos = s.pos.clone().addScaledVector(s.right, laneOffset);
            const tType = types[i % types.length];
            const mesh = createTrafficVehicleMesh(tType);
            const yaw = Math.atan2(-s.tangent.x, -s.tangent.z);
            mesh.position.copy(pos);
            mesh.rotation.y = yaw;
            this.scene.add(mesh);

            this.traffic.push({
                mesh,
                sampleIndex: idx,
                laneOffset,
                speed: tType === 'bus' ? 14 : 18 + Math.random() * 5,
                radius: mesh.userData.radius || 1.5,
                hitCooldown: 0,
                knockOffset: 0
            });
        }

        this.police = [];
        this.wantedLevel = this.mode === 'police' ? 2 : this.policeEnabled ? 1 : 0;
        this.pursuitActive = this.mode === 'police' || this.policeEnabled;
        this.escapeProgress = 0;
        this.caughtTimer = 0;
        this.policeEscapes = 0;

        if (this.pursuitActive) {
            this.spawnPoliceWave(this.mode === 'police' ? 2 : 1);
        }

        const back = new THREE.Vector3(Math.sin(this.player.yaw), 0, Math.cos(this.player.yaw));
        this.camPos = this.player.pos.clone().addScaledVector(back, 9).add(new THREE.Vector3(0, 4.2, 0));
        this.camLook = this.player.pos.clone();
        this.camShake = 0;
        this.camera.position.copy(this.camPos);
        this.camera.lookAt(this.camLook);

        audioManager.startRaceAudio();
    }

    spawnPoliceWave(count = 1) {
        for (let i = 0; i < count; i++) {
            if (this.police.length >= 3) break;
            const offsetIdx =
                (this.player.sampleIndex - 14 - i * 8 + this.trackData.sampleCount) %
                this.trackData.sampleCount;
            const s = this.trackData.samples[offsetIdx];
            const pos = s.pos.clone().addScaledVector(s.right, (i % 2 === 0 ? -1 : 1) * 3.5);
            const mesh = createPoliceCarMesh();
            const yaw = Math.atan2(-s.tangent.x, -s.tangent.z);
            mesh.position.copy(pos);
            mesh.rotation.y = yaw;
            this.scene.add(mesh);

            this.police.push({ mesh, pos, yaw, speed: 32, sampleIndex: offsetIdx, hitCooldown: 0 });
        }
    }

    bindKeyboard() {
        this.onKeyDown = (e) => {
            const k = e.code;
            if (k === 'KeyW' || k === 'ArrowUp') this.input.up = true;
            if (k === 'KeyS' || k === 'ArrowDown') this.input.down = true;
            if (k === 'KeyA' || k === 'ArrowLeft') this.input.left = true;
            if (k === 'KeyD' || k === 'ArrowRight') this.input.right = true;
            if (k === 'Space') {
                this.input.drift = true;
                e.preventDefault();
            }
            if (k === 'ShiftLeft' || k === 'ShiftRight') this.input.nitro = true;
            if (k === 'KeyH') this.honkHorn();
            if (k === 'KeyC') this.cycleCamera();
        };
        this.onKeyUp = (e) => {
            const k = e.code;
            if (k === 'KeyW' || k === 'ArrowUp') this.input.up = false;
            if (k === 'KeyS' || k === 'ArrowDown') this.input.down = false;
            if (k === 'KeyA' || k === 'ArrowLeft') this.input.left = false;
            if (k === 'KeyD' || k === 'ArrowRight') this.input.right = false;
            if (k === 'Space') this.input.drift = false;
            if (k === 'ShiftLeft' || k === 'ShiftRight') this.input.nitro = false;
        };
        this.onResize = () => this.resize();
        window.addEventListener('keydown', this.onKeyDown);
        window.addEventListener('keyup', this.onKeyUp);
        window.addEventListener('resize', this.onResize);
    }

    setInput(key, value) {
        if (key in this.input) this.input[key] = value;
    }

    cycleCamera() {
        this.cameraMode = (this.cameraMode + 1) % 3;
        const names = ['CHASE CAM', 'LOW ACTION CAM', 'DRIVER POV'];
        this.emitToast(names[this.cameraMode]);
    }

    honkHorn() {
        audioManager.playHorn();
        const p = this.player;
        if (!p) return;
        let cleared = false;
        for (const t of this.traffic) {
            const dx = t.mesh.position.x - p.pos.x;
            const dz = t.mesh.position.z - p.pos.z;
            if (dx * dx + dz * dz < 1500) {
                t.knockOffset = t.laneOffset >= 0 ? 3.2 : -3.2;
                cleared = true;
            }
        }
        if (cleared) this.emitToast('SIDE PLEASE!');
    }

    addComboCoins(baseCoins, label) {
        this.comboCount = Math.min(5, this.comboCount + 1);
        this.comboTimer = 4.2;
        const mult = this.comboCount >= 2 ? this.comboCount : 1;
        const total = baseCoins * mult;
        this.raceCoins += total;
        if (label) {
            this.emitToast(mult > 1 ? `${label} (x${mult} +${total})` : `${label} +${total}`);
        }
    }

    setPaused(val) {
        this.paused = val;
        if (!val) this.clock.getDelta();
    }

    resize() {
        if (this.destroyed || !this.container) return;
        const w = this.container.clientWidth || window.innerWidth;
        const h = this.container.clientHeight || window.innerHeight;
        this.camera.aspect = w / h;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(w, h);
    }

    emitToast(msg) {
        if (this.toastCooldown > 0) return;
        this.toastCooldown = 0.85;
        if (this.onToast) this.onToast(msg);
    }

    animate = () => {
        if (this.destroyed) return;
        this.rafId = requestAnimationFrame(this.animate);
        const rawDt = this.clock.getDelta();
        const dt = Math.min(rawDt, 0.05);
        if (!this.paused) this.update(dt);
        this.renderer.render(this.scene, this.camera);
    };

    update(dt) {
        if (this.toastCooldown > 0) this.toastCooldown -= dt;
        if (this.padBoostTimer > 0) this.padBoostTimer -= dt;
        if (this.comboTimer > 0) {
            this.comboTimer -= dt;
            if (this.comboTimer <= 0) this.comboCount = 0;
        }

        if (this.countdownTimer > 0) {
            this.countdownTimer -= dt;
            const ceilSec = Math.ceil(this.countdownTimer);
            if (ceilSec < this.lastBeepSecond && ceilSec >= 1) {
                this.lastBeepSecond = ceilSec;
                audioManager.playCountdownBeep(false);
                if (this.onCountdownChange) this.onCountdownChange(String(ceilSec));
            }
            if (this.countdownTimer <= 0) {
                audioManager.playCountdownBeep(true);
                if (this.onCountdownChange) this.onCountdownChange('GO!');
                setTimeout(() => {
                    if (!this.destroyed && this.onCountdownChange) this.onCountdownChange(null);
                }, 700);
            }
            this.updateCamera(dt, true);
            this.syncAudio(dt);
            this.syncHud(dt);
            return;
        }

        if (!this.finished) this.raceTime += dt;

        this.updateTraffic(dt);

        for (const r of this.racers) {
            if (r.isPlayer) this.updatePlayerRacer(r, dt);
            else this.updateAiRacer(r, dt);
            this.updateRacerTrackAndCheckpoints(r);
        }

        this.resolveCollisions();
        this.updateTrackEvents(dt);
        this.updateDestructibles(dt);
        this.updatePolice(dt);
        this.particles.update(dt);
        this.updateCamera(dt, false);

        this.sun.position.set(this.player.pos.x + 90, this.player.pos.y + 130, this.player.pos.z + 65);
        this.sun.target.position.copy(this.player.pos);
        if (this.oceanMesh) {
            this.oceanMesh.position.y = -0.25 + Math.sin(this.raceTime * 1.6) * 0.12;
        }

        this.syncAudio(dt);
        this.syncHud(dt);
    }

    updatePlayerRacer(p, dt) {
        if (p.hitCooldown > 0) p.hitCooldown -= dt;

        let drafting = false;
        if (p.speed > 18) {
            const fwdX = -Math.sin(p.yaw);
            const fwdZ = -Math.cos(p.yaw);
            for (const other of this.racers) {
                if (other.isPlayer) continue;
                const dx = other.pos.x - p.pos.x;
                const dz = other.pos.z - p.pos.z;
                const dist = Math.hypot(dx, dz);
                if (dist > 3.5 && dist < 16) {
                    const dot = (dx * fwdX + dz * fwdZ) / dist;
                    if (dot > 0.88) {
                        drafting = true;
                        break;
                    }
                }
            }
        }
        if (drafting) {
            this.draftTimer += dt;
            p.nitro = Math.min(p.maxNitro, p.nitro + 10 * dt);
            if (this.draftTimer > 0.7) {
                this.draftTimer = 0;
                this.emitToast('SLIPSTREAM BOOST!');
            }
        } else {
            this.draftTimer = 0;
        }

        const steerInput = (this.input.left ? 1 : 0) - (this.input.right ? 1 : 0);
        const throttle = this.input.up ? 1 : 0;
        const brake = this.input.down ? 1 : 0;

        const padActive = this.padBoostTimer > 0;
        p.isNitro = (this.input.nitro && p.nitro > 1.5 && p.speed > 5) || padActive;
        if (this.input.nitro && p.nitro > 1.5 && p.speed > 5 && !padActive) {
            p.nitro = Math.max(0, p.nitro - 28 * dt);
            this.camShake = Math.max(this.camShake, 0.14);
        } else {
            const recharge = 4.5 + (this.saveData.upgrades.nitro - 1) * 1.4;
            p.nitro = Math.min(p.maxNitro, p.nitro + recharge * dt);
        }

        const boostMult = (padActive ? 1.46 : p.isNitro ? 1.36 : 1.0) * (drafting ? 1.12 : 1.0);
        const activeMaxSpeed = p.maxSpeed * boostMult;
        const activeAccel = p.accel * (p.isNitro ? 1.68 : 1.0);

        if (padActive && p.speed < activeMaxSpeed * 0.92) {
            p.speed = Math.max(p.speed, activeMaxSpeed * 0.92);
        } else if (throttle > 0) {
            p.speed += activeAccel * dt;
        } else if (brake > 0) {
            if (p.speed > 1) p.speed -= p.brakeForce * dt;
            else p.speed -= 16 * dt;
        } else {
            p.speed *= Math.pow(0.48, dt);
            if (Math.abs(p.speed) < 0.2) p.speed = 0;
        }

        p.speed = THREE.MathUtils.clamp(p.speed, -14, activeMaxSpeed);

        if (p.airY > 0 || p.airVy > 0) {
            p.airVy -= 28 * dt;
            p.airY += p.airVy * dt;
            if (p.airY <= 0) {
                p.airY = 0;
                p.airVy = 0;
                this.camShake = Math.max(this.camShake, 0.2);
                audioManager.playCollision(0.35);
            }
        }

        const wantsDrift = this.input.drift && p.speed > 15 && Math.abs(steerInput) > 0 && p.airY < 0.2;
        if (wantsDrift) {
            if (!p.isDrifting) {
                p.isDrifting = true;
                p.driftDuration = 0;
                p.driftScore = 0;
            }
            p.driftDuration += dt;
            p.driftScore += (180 + p.driftDuration * 120) * dt;
            p.nitro = Math.min(p.maxNitro, p.nitro + 12 * dt);

            p.driftAngle = THREE.MathUtils.lerp(p.driftAngle, steerInput * 0.44, 6 * dt);
            p.yaw += steerInput * p.turnRate * 1.32 * dt;

            if (Math.random() < 0.78) {
                const rightX = Math.cos(p.yaw);
                const rightZ = -Math.sin(p.yaw);
                const backX = Math.sin(p.yaw);
                const backZ = Math.cos(p.yaw);
                [-0.75, 0.75].forEach((side) => {
                    this.particles.emit(
                        p.pos.x + rightX * side + backX * 0.9,
                        p.pos.y + 0.25,
                        p.pos.z + rightZ * side + backZ * 0.9,
                        (Math.random() - 0.5) * 2,
                        1.4 + Math.random(),
                        (Math.random() - 0.5) * 2,
                        0xe2e8f0,
                        0.95,
                        0.55
                    );
                });
            }
        } else {
            if (p.isDrifting) {
                const banked = Math.round(p.driftScore);
                if (banked >= 60) {
                    p.totalDriftScore += banked;
                    this.addComboCoins(Math.min(40, Math.round(banked * 0.08)), 'EK NUMBER DRIFT!');
                }
                p.isDrifting = false;
                p.driftDuration = 0;
                p.driftScore = 0;
            }
            p.driftAngle = THREE.MathUtils.lerp(p.driftAngle, 0, 8 * dt);
            const speedSteerFactor = Math.min(1, Math.abs(p.speed) / 10);
            const reverseSign = p.speed >= 0 ? 1 : -1;
            p.yaw += steerInput * p.turnRate * speedSteerFactor * reverseSign * dt;
        }

        if (p.isNitro) {
            const backX = Math.sin(p.yaw);
            const backZ = Math.cos(p.yaw);
            this.particles.emit(
                p.pos.x + backX * 1.5,
                p.pos.y + 0.45,
                p.pos.z + backZ * 1.5,
                backX * 6 + (Math.random() - 0.5) * 1.5,
                0.5,
                backZ * 6 + (Math.random() - 0.5) * 1.5,
                padActive ? 0xf97316 : 0x38bdf8,
                0.78,
                0.28
            );
        }

        const moveYaw = p.yaw - p.driftAngle * 0.42;
        p.pos.x += -Math.sin(moveYaw) * p.speed * dt;
        p.pos.z += -Math.cos(moveYaw) * p.speed * dt;

        this.applyVehicleVisuals(p, steerInput, throttle, brake, dt);
    }

    updateAiRacer(ai, dt) {
        if (ai.hitCooldown > 0) ai.hitCooldown -= dt;

        ai.aiLaneTimer -= dt;
        if (ai.aiLaneTimer <= 0) {
            ai.aiLaneTimer = 1.8 + Math.random() * 2.5;
            const maxOffset = this.trackData.roadWidth * 0.34;
            ai.aiTargetOffset = (Math.random() * 2 - 1) * maxOffset;
        }

        for (const t of this.traffic) {
            const dx = t.mesh.position.x - ai.pos.x;
            const dz = t.mesh.position.z - ai.pos.z;
            if (dx * dx + dz * dz < 180) {
                ai.aiTargetOffset =
                    t.laneOffset > 0 ?
                    -this.trackData.roadWidth * 0.28 :
                    this.trackData.roadWidth * 0.28;
            }
        }

        ai.aiLaneOffset = THREE.MathUtils.lerp(ai.aiLaneOffset, ai.aiTargetOffset, 2.5 * dt);

        const lookAheadIdx = (ai.sampleIndex + 10) % this.trackData.sampleCount;
        const targetSample = this.trackData.samples[lookAheadIdx];
        const targetPos = targetSample.pos.clone().addScaledVector(targetSample.right, ai.aiLaneOffset);

        const desiredYaw = Math.atan2(-(targetPos.x - ai.pos.x), -(targetPos.z - ai.pos.z));
        let yawDiff = desiredYaw - ai.yaw;
        while (yawDiff > Math.PI) yawDiff -= Math.PI * 2;
        while (yawDiff < -Math.PI) yawDiff += Math.PI * 2;

        const steer = THREE.MathUtils.clamp(yawDiff * 2.4, -1, 1);
        ai.yaw += steer * 2.6 * dt;

        const cornerBrake = Math.abs(yawDiff) > 0.45 ? 0.74 : 1.0;
        const distBehindPlayer = this.player.progress - ai.progress;
        const rubberBand = THREE.MathUtils.clamp(1 + distBehindPlayer * 0.35, 0.88, 1.15);

        const targetSpeed = ai.maxSpeed * cornerBrake * rubberBand;
        if (ai.speed < targetSpeed) ai.speed += ai.accel * dt;
        else ai.speed -= 18 * dt;
        ai.speed = THREE.MathUtils.clamp(ai.speed, 8, ai.maxSpeed * 1.16);

        ai.pos.x += -Math.sin(ai.yaw) * ai.speed * dt;
        ai.pos.z += -Math.cos(ai.yaw) * ai.speed * dt;

        this.applyVehicleVisuals(ai, steer, 1, 0, dt);
    }

    applyVehicleVisuals(r, steerInput, throttle, brake, dt) {
        const ud = r.mesh.userData;
        if (!ud) return;

        r.mesh.position.copy(r.pos);
        r.mesh.rotation.y = r.yaw + (r.driftAngle || 0) * 0.7;

        const wheelSpin = r.speed * dt * 2.6;
        if (ud.wheels) {
            ud.wheels.forEach((w) => {
                w.rotation.x -= wheelSpin;
            });
        }
        if (ud.frontFork) {
            ud.frontFork.rotation.y = THREE.MathUtils.lerp(ud.frontFork.rotation.y, steerInput * 0.42, 10 * dt);
        }
        if (ud.handlebar) {
            ud.handlebar.rotation.y = THREE.MathUtils.lerp(ud.handlebar.rotation.y, steerInput * 0.35, 10 * dt);
        }
        if (ud.driverHead) {
            ud.driverHead.rotation.y = THREE.MathUtils.lerp(ud.driverHead.rotation.y, steerInput * 0.45, 8 * dt);
        }
        if (ud.chassis) {
            const targetRoll = -steerInput * Math.min(1, Math.abs(r.speed) / 25) * (r.isDrifting ? 0.17 : 0.1);
            const targetPitch =
                r.airY > 0.1 ?
                0.22 :
                brake > 0 && r.speed > 3 ?
                -0.06 :
                throttle > 0 ?
                r.isNitro ?
                0.08 :
                0.04 :
                0;
            r.rollVisual = THREE.MathUtils.lerp(r.rollVisual, targetRoll, 8 * dt);
            r.pitchVisual = THREE.MathUtils.lerp(r.pitchVisual, targetPitch, 8 * dt);
            ud.chassis.rotation.z = r.rollVisual;
            ud.chassis.rotation.x = r.pitchVisual;
        }
        if (ud.brakeMat) {
            ud.brakeMat.emissiveIntensity = brake > 0 ? 3.2 : 0.65;
        }
        if (ud.nitroFlames) {
            ud.nitroFlames.visible = Boolean(r.isNitro);
            if (r.isNitro) ud.nitroFlames.scale.z = 0.85 + Math.random() * 0.45;
        }
    }

    updateRacerTrackAndCheckpoints(r) {
        const prevIdx = r.sampleIndex;
        const { index, sample } = findNearestTrackSample(this.trackData, r.pos, prevIdx);
        r.sampleIndex = index;
        r.t = sample.t;
        r.pos.y = sample.pos.y + (r.airY || 0);

        const toRacer = new THREE.Vector3(r.pos.x - sample.pos.x, 0, r.pos.z - sample.pos.z);
        const lateralDist = toRacer.dot(sample.right);
        const maxLateral = this.trackData.roadWidth * 0.5 - 1.1;

        if (Math.abs(lateralDist) > maxLateral) {
            const sign = Math.sign(lateralDist);
            const excess = Math.abs(lateralDist) - maxLateral;
            r.pos.x -= sample.right.x * sign * excess;
            r.pos.z -= sample.right.z * sign * excess;
            r.speed *= 0.92;
            if (r.isPlayer && r.hitCooldown <= 0 && excess > 0.25) {
                r.hitCooldown = 0.35;
                audioManager.playCollision(0.35);
                this.camShake = Math.max(this.camShake, 0.2);
            }
        }

        r.mesh.position.copy(r.pos);

        const cpIndex = Math.floor(r.t * 12);
        if (cpIndex === r.nextCheckpoint && r.nextCheckpoint < 11) {
            r.nextCheckpoint++;
        }

        const sc = this.trackData.sampleCount;
        if (prevIdx > sc * 0.82 && index < sc * 0.18 && r.nextCheckpoint >= 10) {
            const lapTime = this.raceTime - r.lapStartTime;
            if (lapTime > 4 && lapTime < r.bestLap) {
                r.bestLap = lapTime;
            }
            r.lapStartTime = this.raceTime;
            r.nextCheckpoint = 1;

            if (this.mode === 'freeroam') {
                r.lap++;
            } else if (this.mode !== 'police') {
                if (r.lap >= this.totalLaps && !r.finished) {
                    r.finished = true;
                    r.finishTime = this.raceTime;
                    if (r.isPlayer) this.finishRace(true);
                } else if (!r.finished) {
                    r.lap++;
                    if (r.isPlayer) {
                        this.emitToast(r.lap === this.totalLaps ? 'FINAL LAP! FULL POWER!' : `LAP ${r.lap} / ${this.totalLaps}`);
                    }
                }
            }
        }

        r.progress = r.lap - 1 + r.t;
    }

    updateTrackEvents(dt) {
        const p = this.player;
        const speedKmh = Math.abs(p.speed) * 3.1;

        for (const pad of this.boostPads) {
            if (pad.cooldown > 0) {
                pad.cooldown -= dt;
                continue;
            }
            const dx = p.pos.x - pad.pos.x;
            const dz = p.pos.z - pad.pos.z;
            if (dx * dx + dz * dz < pad.radius * pad.radius && Math.abs(p.pos.y - pad.pos.y) < 2) {
                pad.cooldown = 1.8;
                this.padBoostTimer = 1.65;
                p.nitro = Math.min(p.maxNitro, p.nitro + 18);
                audioManager.playBoostPad();
                this.camShake = Math.max(this.camShake, 0.18);
                this.emitToast('DESI TURBO PAD!');
            }
        }

        for (const ramp of this.ramps) {
            if (ramp.cooldown > 0) {
                ramp.cooldown -= dt;
                continue;
            }
            const dx = p.pos.x - ramp.pos.x;
            const dz = p.pos.z - ramp.pos.z;
            if (dx * dx + dz * dz < ramp.radius * ramp.radius && p.speed > 18 && p.airY < 0.2) {
                ramp.cooldown = 2.0;
                p.airVy = 11.5;
                audioManager.playBoostPad();
                this.addComboCoins(35, 'AIRBORNE!');
            }
        }

        for (const trap of this.speedTraps) {
            if (trap.cooldown > 0) {
                trap.cooldown -= dt;
                continue;
            }
            const dx = p.pos.x - trap.pos.x;
            const dz = p.pos.z - trap.pos.z;
            if (dx * dx + dz * dz < trap.radius * trap.radius) {
                trap.cooldown = 6.0;
                if (speedKmh >= 115) {
                    audioManager.playPickup(true);
                    this.addComboCoins(50, `RADAR ${Math.round(speedKmh)} KM/H!`);
                } else {
                    this.emitToast(`SPEED TRAP: ${Math.round(speedKmh)} KM/H (NEED 115+)`);
                }
            }
        }

        for (const c of this.collectibles) {
            if (!c.active) {
                c.respawnTimer -= dt;
                if (c.respawnTimer <= 0) {
                    c.active = true;
                    c.mesh.visible = true;
                }
                continue;
            }

            c.mesh.rotation.y += 2.8 * dt;
            c.mesh.position.y = c.baseY + Math.sin(this.raceTime * 3.5 + c.pos.x) * 0.22;

            const dx = p.pos.x - c.pos.x;
            const dz = p.pos.z - c.pos.z;
            if (dx * dx + dz * dz < 4.4 && Math.abs(p.pos.y - c.baseY) < 2.8) {
                c.active = false;
                c.mesh.visible = false;
                c.respawnTimer = 14;

                if (c.type === 'chai') {
                    p.nitro = Math.min(p.maxNitro, p.nitro + 28);
                    audioManager.playPickup(true);
                    this.addComboCoins(40, 'CHAI BOOST!');
                } else {
                    audioManager.playPickup(false);
                    this.addComboCoins(20, 'GOLD COIN!');
                }

                for (let k = 0; k < 6; k++) {
                    this.particles.emit(
                        c.pos.x,
                        c.baseY,
                        c.pos.z,
                        (Math.random() - 0.5) * 6,
                        2.5 + Math.random() * 3,
                        (Math.random() - 0.5) * 6,
                        c.type === 'chai' ? 0x22d3ee : 0xfacc15,
                        0.55,
                        0.35
                    );
                }
            }
        }
    }

    updateTraffic(dt) {
        const sc = this.trackData.sampleCount;
        for (const t of this.traffic) {
            if (t.hitCooldown > 0) t.hitCooldown -= dt;
            t.knockOffset = THREE.MathUtils.lerp(t.knockOffset, 0, 2.5 * dt);

            const step = (t.speed * dt) / (this.trackData.totalLength / sc);
            t.sampleIndex = (t.sampleIndex + step) % sc;

            const idxA = Math.floor(t.sampleIndex);
            const idxB = (idxA + 1) % sc;
            const frac = t.sampleIndex - idxA;
            const sA = this.trackData.samples[idxA];
            const sB = this.trackData.samples[idxB];

            const pos = new THREE.Vector3().lerpVectors(sA.pos, sB.pos, frac);
            const right = new THREE.Vector3().lerpVectors(sA.right, sB.right, frac).normalize();
            const tangent = new THREE.Vector3().lerpVectors(sA.tangent, sB.tangent, frac).normalize();

            pos.addScaledVector(right, t.laneOffset + t.knockOffset);
            t.mesh.position.copy(pos);
            t.mesh.rotation.y = Math.atan2(-tangent.x, -tangent.z);
        }
    }

    updateDestructibles(dt) {
        for (const d of this.destructibles) {
            if (d.broken) {
                d.respawnTimer -= dt;
                if (d.respawnTimer <= 0) {
                    d.broken = false;
                    d.pos.copy(d.homePos);
                    d.vel.set(0, 0, 0);
                    d.mesh.position.copy(d.homePos);
                    d.mesh.rotation.set(0, d.homeYaw, 0);
                    d.mesh.visible = true;
                    continue;
                }

                d.vel.y -= 26 * dt;
                d.pos.addScaledVector(d.vel, dt);
                d.mesh.rotation.x += d.rotVel.x * dt;
                d.mesh.rotation.y += d.rotVel.y * dt;
                d.mesh.rotation.z += d.rotVel.z * dt;

                const floorY = d.homePos.y;
                if (d.pos.y < floorY) {
                    d.pos.y = floorY;
                    d.vel.y = Math.abs(d.vel.y) * 0.42;
                    d.vel.x *= 0.72;
                    d.vel.z *= 0.72;
                }
                d.mesh.position.copy(d.pos);
                if (d.respawnTimer < 1.2) d.mesh.visible = false;
                continue;
            }

            for (const r of this.racers) {
                const dx = d.pos.x - r.pos.x;
                const dz = d.pos.z - r.pos.z;
                const hitR = d.radius + 1.05;
                if (dx * dx + dz * dz < hitR * hitR && Math.abs(d.pos.y - r.pos.y) < 3) {
                    d.broken = true;
                    d.respawnTimer = 16;
                    const impactSpeed = Math.max(14, Math.abs(r.speed));
                    const fwdX = -Math.sin(r.yaw);
                    const fwdZ = -Math.cos(r.yaw);
                    d.vel.set(
                        fwdX * impactSpeed * 0.85 + (Math.random() - 0.5) * 8,
                        8 + impactSpeed * 0.22,
                        fwdZ * impactSpeed * 0.85 + (Math.random() - 0.5) * 8
                    );
                    d.rotVel.set(
                        (Math.random() - 0.5) * 14,
                        (Math.random() - 0.5) * 14,
                        (Math.random() - 0.5) * 14
                    );
                    r.speed *= 0.97;

                    for (let k = 0; k < 8; k++) {
                        this.particles.emit(
                            d.pos.x,
                            d.pos.y + 0.6,
                            d.pos.z,
                            (Math.random() - 0.5) * 10,
                            3 + Math.random() * 5,
                            (Math.random() - 0.5) * 10,
                            d.color,
                            0.65,
                            0.45
                        );
                    }

                    if (r.isPlayer) {
                        audioManager.playSmash();
                        this.camShake = Math.max(this.camShake, 0.14);
                        r.nitro = Math.min(r.maxNitro, r.nitro + 5);
                        r.totalDriftScore += 25;
                        this.addComboCoins(15, 'SMASH!');
                    }
                    break;
                }
            }
        }
    }

    resolveCollisions() {
        for (let i = 0; i < this.racers.length; i++) {
            for (let j = i + 1; j < this.racers.length; j++) {
                const a = this.racers[i];
                const b = this.racers[j];
                const dx = b.pos.x - a.pos.x;
                const dz = b.pos.z - a.pos.z;
                const distSq = dx * dx + dz * dz;
                const minDist = 2.05;
                if (distSq < minDist * minDist && distSq > 0.001) {
                    const dist = Math.sqrt(distSq);
                    const nx = dx / dist;
                    const nz = dz / dist;
                    const overlap = (minDist - dist) * 0.55;
                    a.pos.x -= nx * overlap;
                    a.pos.z -= nz * overlap;
                    b.pos.x += nx * overlap;
                    b.pos.z += nz * overlap;
                    a.speed *= 0.94;
                    b.speed *= 0.94;

                    if ((a.isPlayer || b.isPlayer) && this.player.hitCooldown <= 0) {
                        this.player.hitCooldown = 0.4;
                        audioManager.playCollision(0.5);
                        this.camShake = Math.max(this.camShake, 0.24);
                    }
                }
            }
        }

        const p = this.player;
        for (const t of this.traffic) {
            const dx = p.pos.x - t.mesh.position.x;
            const dz = p.pos.z - t.mesh.position.z;
            const distSq = dx * dx + dz * dz;
            const hitDist = 1.2 + t.radius;

            if (distSq < hitDist * hitDist && distSq > 0.001 && p.airY < 1.3) {
                const dist = Math.sqrt(distSq);
                const nx = dx / dist;
                const nz = dz / dist;
                p.pos.x += nx * (hitDist - dist + 0.35);
                p.pos.z += nz * (hitDist - dist + 0.35);
                p.speed *= 0.42;
                t.knockOffset = Math.sign(-nx || 1) * 1.4;
                this.comboCount = 0;

                if (p.hitCooldown <= 0) {
                    p.hitCooldown = 0.6;
                    audioManager.playCollision(0.95);
                    this.camShake = Math.max(this.camShake, 0.46);
                    for (let s = 0; s < 14; s++) {
                        this.particles.emit(
                            p.pos.x,
                            p.pos.y + 0.8,
                            p.pos.z,
                            (Math.random() - 0.5) * 11,
                            3 + Math.random() * 5,
                            (Math.random() - 0.5) * 11,
                            s % 2 === 0 ? 0xfacc15 : 0xef4444,
                            0.6,
                            0.4
                        );
                    }
                    if (this.mode === 'freeroam' && !this.pursuitActive) {
                        this.pursuitActive = true;
                        this.wantedLevel = 1;
                        this.spawnPoliceWave(1);
                        this.emitToast('POLICE PURSUIT TRIGGERED!');
                    }
                }
            } else if (distSq < (hitDist + 1.65) * (hitDist + 1.65) && p.speed > 26 && t.hitCooldown <= 0) {
                t.hitCooldown = 2.5;
                p.nitro = Math.min(p.maxNitro, p.nitro + 10);
                this.addComboCoins(20, 'NEAR MISS!');
            }
        }
    }

    updatePolice(dt) {
        if (!this.pursuitActive) return;

        if (this.mode === 'police' && this.raceTime > 22 && this.police.length < 3) {
            this.wantedLevel = 3;
            this.spawnPoliceWave(1);
            this.emitToast('WANTED LEVEL 3!');
        }

        let nearestDist = Infinity;
        const p = this.player;

        for (const cop of this.police) {
            if (cop.hitCooldown > 0) cop.hitCooldown -= dt;

            const ud = cop.mesh.userData;
            if (ud && ud.redLightMat && ud.blueLightMat) {
                const flash = Math.floor(this.raceTime * 10) % 2 === 0;
                ud.redLightMat.emissiveIntensity = flash ? 3.5 : 0.2;
                ud.blueLightMat.emissiveIntensity = flash ? 0.2 : 3.5;
            }

            const dx = p.pos.x - cop.pos.x;
            const dz = p.pos.z - cop.pos.z;
            const dist = Math.sqrt(dx * dx + dz * dz);
            if (dist < nearestDist) nearestDist = dist;

            if (dist > 135) {
                const respawnIdx =
                    (p.sampleIndex - 20 + this.trackData.sampleCount) % this.trackData.sampleCount;
                const rs = this.trackData.samples[respawnIdx];
                cop.pos.copy(rs.pos).addScaledVector(rs.right, (Math.random() - 0.5) * 6);
                cop.sampleIndex = respawnIdx;
            }

            const nearestSample = findNearestTrackSample(this.trackData, cop.pos, cop.sampleIndex);
            cop.sampleIndex = nearestSample.index;
            cop.pos.y = nearestSample.sample.pos.y;

            let targetX = p.pos.x;
            let targetZ = p.pos.z;
            if (dist > 28) {
                const ahead = this.trackData.samples[(nearestSample.index + 8) % this.trackData.sampleCount];
                targetX = ahead.pos.x;
                targetZ = ahead.pos.z;
            }

            const desiredYaw = Math.atan2(-(targetX - cop.pos.x), -(targetZ - cop.pos.z));
            let diff = desiredYaw - cop.yaw;
            while (diff > Math.PI) diff -= Math.PI * 2;
            while (diff < -Math.PI) diff += Math.PI * 2;
            cop.yaw += THREE.MathUtils.clamp(diff * 3.0, -1, 1) * 2.8 * dt;

            const targetSpeed =
                dist > 26 ? Math.max(p.maxSpeed * 1.06, 44) : Math.max(p.speed * 1.04, 34);
            cop.speed = THREE.MathUtils.lerp(cop.speed, targetSpeed, 2.5 * dt);
            cop.pos.x += -Math.sin(cop.yaw) * cop.speed * dt;
            cop.pos.z += -Math.cos(cop.yaw) * cop.speed * dt;

            cop.mesh.position.copy(cop.pos);
            cop.mesh.rotation.y = cop.yaw;

            if (ud && ud.wheels) {
                ud.wheels.forEach((w) => {
                    w.rotation.x -= cop.speed * dt * 2.5;
                });
            }

            if (dist < 2.4 && cop.hitCooldown <= 0) {
                cop.hitCooldown = 0.7;
                const nx = dx / (dist || 1);
                const nz = dz / (dist || 1);
                p.pos.x += nx * 0.9;
                p.pos.z += nz * 0.9;
                p.speed *= 0.72;
                audioManager.playCollision(0.85);
                this.camShake = Math.max(this.camShake, 0.35);
            }
        }

        if (nearestDist > 42 && p.speed > 20) {
            this.escapeProgress = Math.min(100, this.escapeProgress + 16 * dt);
            this.caughtTimer = Math.max(0, this.caughtTimer - dt * 1.5);
        } else if (nearestDist < 16) {
            this.escapeProgress = Math.max(0, this.escapeProgress - 18 * dt);
            if (p.speed < 12) this.caughtTimer += dt;
            else this.caughtTimer = Math.max(0, this.caughtTimer - dt * 0.8);
        }

        if (this.escapeProgress >= 100) {
            this.policeEscapes++;
            if (this.mode === 'police') {
                this.finishRace(true);
            } else {
                this.pursuitActive = false;
                this.wantedLevel = 0;
                this.escapeProgress = 0;
                this.raceCoins += 250;
                this.police.forEach((c) => this.scene.remove(c.mesh));
                this.police = [];
                this.emitToast('POLICE ESCAPED! +250 COINS');
            }
        } else if (this.mode === 'police' && this.caughtTimer >= 4.2) {
            this.finishRace(false);
        }

        this.nearestPoliceDist = nearestDist;
    }

    updateCamera(dt, isCountdown) {
        const p = this.player;
        const speedRatio = Math.min(1, Math.abs(p.speed) / p.maxSpeed);

        const targetFov = 62 + speedRatio * 10 + (p.isNitro ? 11 : 0);
        this.camera.fov = THREE.MathUtils.lerp(this.camera.fov, targetFov, 6 * dt);
        this.camera.updateProjectionMatrix();

        const backX = Math.sin(p.yaw);
        const backZ = Math.cos(p.yaw);

        if (isCountdown) {
            const orbitAngle = this.countdownTimer * 0.6;
            const desired = new THREE.Vector3(
                p.pos.x + Math.sin(p.yaw + orbitAngle * 0.45) * 8.5,
                p.pos.y + 3.6,
                p.pos.z + Math.cos(p.yaw + orbitAngle * 0.45) * 8.5
            );
            this.camPos.lerp(desired, 4 * dt);
            this.camLook.lerp(new THREE.Vector3(p.pos.x, p.pos.y + 1.2, p.pos.z), 6 * dt);
        } else if (this.cameraMode === 2) {
            const desired = new THREE.Vector3(
                p.pos.x - backX * 0.35,
                p.pos.y + 1.55,
                p.pos.z - backZ * 0.35
            );
            this.camPos.copy(desired);
            this.camLook.set(p.pos.x - backX * 14, p.pos.y + 1.25, p.pos.z - backZ * 14);
        } else if (this.cameraMode === 1) {
            const distBack = 5.4 + speedRatio * 0.9;
            const desired = new THREE.Vector3(
                p.pos.x + backX * distBack,
                p.pos.y + 2.15,
                p.pos.z + backZ * distBack
            );
            this.camPos.lerp(desired, 12 * dt);
            this.camLook.lerp(
                new THREE.Vector3(p.pos.x - backX * 7, p.pos.y + 1.15, p.pos.z - backZ * 7),
                14 * dt
            );
        } else {
            const distBack = 7.4 + speedRatio * 1.4 + (p.isNitro ? 0.9 : 0);
            const desired = new THREE.Vector3(
                p.pos.x + backX * distBack,
                p.pos.y + 3.45,
                p.pos.z + backZ * distBack
            );
            this.camPos.lerp(desired, 9 * dt);
            this.camLook.lerp(
                new THREE.Vector3(p.pos.x - backX * 6, p.pos.y + 1.45, p.pos.z - backZ * 6),
                11 * dt
            );
        }

        this.camera.position.copy(this.camPos);
        if (this.camShake > 0.01) {
            this.camera.position.x += (Math.random() - 0.5) * this.camShake;
            this.camera.position.y += (Math.random() - 0.5) * this.camShake;
            this.camShake *= Math.pow(0.05, dt);
        }
        this.camera.lookAt(this.camLook);
    }

    syncAudio() {
        const p = this.player;
        const speedRatio = Math.min(1.2, Math.abs(p.speed) / p.maxSpeed);
        const sirenProximity =
            this.pursuitActive && Number.isFinite(this.nearestPoliceDist) ?
            THREE.MathUtils.clamp(1 - this.nearestPoliceDist / 85, 0, 1) :
            0;

        audioManager.updateContinuous({
            speedRatio,
            isDrifting: p.isDrifting,
            isNitro: p.isNitro,
            sirenProximity,
            nowSec: this.raceTime
        });
    }

    getSortedStandings() {
        return [...this.racers].sort((a, b) => {
            if (a.finished && b.finished) return a.finishTime - b.finishTime;
            if (a.finished) return -1;
            if (b.finished) return 1;
            return b.progress - a.progress;
        });
    }

    syncHud(dt) {
        this.hudSyncAccum += dt;
        if (this.hudSyncAccum < 0.05) return;
        this.hudSyncAccum = 0;

        const p = this.player;
        const standings = this.getSortedStandings();
        const position = standings.findIndex((r) => r.isPlayer) + 1;

        if (this.onHudUpdate) {
            this.onHudUpdate({
                speedKmh: Math.round(Math.abs(p.speed) * 3.1),
                position,
                totalRacers: this.racers.length,
                lap: Math.min(p.lap, this.totalLaps),
                totalLaps: this.totalLaps,
                raceProgressPct: Math.min(100, Math.round((p.progress / this.totalLaps) * 100)),
                raceTime: this.raceTime,
                nitro: (p.nitro / p.maxNitro) * 100,
                isNitro: p.isNitro,
                isDrifting: p.isDrifting,
                driftScore: Math.round(p.driftScore),
                totalDriftScore: p.totalDriftScore,
                raceCoins: this.raceCoins,
                comboCount: this.comboCount,
                cameraMode: this.cameraMode,
                pursuitActive: this.pursuitActive,
                wantedLevel: this.wantedLevel,
                escapeProgress: Math.round(this.escapeProgress),
                caughtProgress: Math.round((this.caughtTimer / 4.2) * 100),
                trackSamples: this.trackData.samples,
                boostPadsMap: this.boostPads.map((b) => ({ x: b.pos.x, z: b.pos.z })),
                racersMap: this.racers.map((r) => ({
                    isPlayer: r.isPlayer,
                    x: r.pos.x,
                    z: r.pos.z,
                    yaw: r.yaw
                })),
                policeMap: this.police.map((c) => ({ x: c.pos.x, z: c.pos.z }))
            });
        }
    }

    finishRace(victory) {
        if (this.finished) return;
        this.finished = true;
        const standings = this.getSortedStandings();
        const position = standings.findIndex((r) => r.isPlayer) + 1;
        audioManager.playFinishFanfare(victory && position <= 3);

        if (this.onRaceFinish) {
            this.onRaceFinish({
                victory,
                mode: this.mode,
                position,
                totalRacers: this.racers.length,
                raceTime: this.raceTime,
                bestLap: Number.isFinite(this.player.bestLap) ? this.player.bestLap : this.raceTime / this.totalLaps,
                totalDriftScore: this.player.totalDriftScore,
                raceCoins: this.raceCoins,
                policeEscapes: this.policeEscapes
            });
        }
    }

    destroy() {
        this.destroyed = true;
        if (this.rafId) cancelAnimationFrame(this.rafId);
        audioManager.stopRaceAudio();
        window.removeEventListener('keydown', this.onKeyDown);
        window.removeEventListener('keyup', this.onKeyUp);
        window.removeEventListener('resize', this.onResize);
        if (this.renderer) this.renderer.dispose();
    }
}