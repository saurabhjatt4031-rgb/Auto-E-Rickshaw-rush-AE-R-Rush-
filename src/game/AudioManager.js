class AudioManager {
    constructor() {
        this.ctx = null;
        this.sfxGain = null;
        this.musicGain = null;
        this.sfxVolume = 0.75;
        this.musicVolume = 0.45;

        this.engineOsc = null;
        this.engineSub = null;
        this.engineLfo = null;
        this.engineFilter = null;
        this.engineGain = null;

        this.driftSource = null;
        this.driftFilter = null;
        this.driftGain = null;

        this.nitroSource = null;
        this.nitroFilter = null;
        this.nitroGain = null;

        this.sirenOsc = null;
        this.sirenGain = null;

        this.musicTimer = null;
        this.musicStep = 0;
        this.isRunning = false;
    }

    init() {
        if (this.ctx) {
            if (this.ctx.state === 'suspended') {
                this.ctx.resume().catch(() => {});
            }
            return;
        }

        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return;

        this.ctx = new AudioCtx();
        this.sfxGain = this.ctx.createGain();
        this.musicGain = this.ctx.createGain();
        this.sfxGain.gain.value = this.sfxVolume;
        this.musicGain.gain.value = this.musicVolume;
        this.sfxGain.connect(this.ctx.destination);
        this.musicGain.connect(this.ctx.destination);
    }

    setVolumes(sfx, music) {
        this.sfxVolume = sfx;
        this.musicVolume = music;
        if (this.sfxGain) this.sfxGain.gain.value = sfx;
        if (this.musicGain) this.musicGain.gain.value = music;
    }

    startRaceAudio() {
        this.init();
        if (!this.ctx || this.isRunning) return;
        this.isRunning = true;

        this.engineOsc = this.ctx.createOscillator();
        this.engineSub = this.ctx.createOscillator();
        this.engineLfo = this.ctx.createOscillator();
        const lfoGain = this.ctx.createGain();

        this.engineOsc.type = 'sawtooth';
        this.engineSub.type = 'square';
        this.engineOsc.frequency.value = 58;
        this.engineSub.frequency.value = 29;

        this.engineLfo.type = 'sine';
        this.engineLfo.frequency.value = 14;
        lfoGain.gain.value = 95;

        this.engineFilter = this.ctx.createBiquadFilter();
        this.engineFilter.type = 'lowpass';
        this.engineFilter.frequency.value = 360;
        this.engineFilter.Q.value = 2.4;

        this.engineGain = this.ctx.createGain();
        this.engineGain.gain.value = 0.1;

        this.engineLfo.connect(lfoGain);
        lfoGain.connect(this.engineFilter.frequency);

        this.engineOsc.connect(this.engineFilter);
        this.engineSub.connect(this.engineFilter);
        this.engineFilter.connect(this.engineGain);
        this.engineGain.connect(this.sfxGain);

        this.engineOsc.start();
        this.engineSub.start();
        this.engineLfo.start();

        const bufferSize = this.ctx.sampleRate * 2;
        const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const data = noiseBuffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
            data[i] = Math.random() * 2 - 1;
        }

        this.driftSource = this.ctx.createBufferSource();
        this.driftSource.buffer = noiseBuffer;
        this.driftSource.loop = true;

        this.driftFilter = this.ctx.createBiquadFilter();
        this.driftFilter.type = 'bandpass';
        this.driftFilter.frequency.value = 1350;
        this.driftFilter.Q.value = 5.5;

        this.driftGain = this.ctx.createGain();
        this.driftGain.gain.value = 0;

        this.driftSource.connect(this.driftFilter);
        this.driftFilter.connect(this.driftGain);
        this.driftGain.connect(this.sfxGain);
        this.driftSource.start();

        this.nitroSource = this.ctx.createBufferSource();
        this.nitroSource.buffer = noiseBuffer;
        this.nitroSource.loop = true;

        this.nitroFilter = this.ctx.createBiquadFilter();
        this.nitroFilter.type = 'bandpass';
        this.nitroFilter.frequency.value = 620;
        this.nitroFilter.Q.value = 0.9;

        this.nitroGain = this.ctx.createGain();
        this.nitroGain.gain.value = 0;

        this.nitroSource.connect(this.nitroFilter);
        this.nitroFilter.connect(this.nitroGain);
        this.nitroGain.connect(this.sfxGain);
        this.nitroSource.start();

        this.sirenOsc = this.ctx.createOscillator();
        this.sirenOsc.type = 'triangle';
        this.sirenGain = this.ctx.createGain();
        this.sirenGain.gain.value = 0;
        this.sirenOsc.connect(this.sirenGain);
        this.sirenGain.connect(this.sfxGain);
        this.sirenOsc.start();

        this.startMusicLoop();
    }

    startMusicLoop() {
        if (this.musicTimer) clearInterval(this.musicTimer);
        // Catchy Desi-Bhangra / Bhairav-inspired arcade synth groove
        const bassNotes = [110, 110, 146.83, 116.54, 110, 164.81, 146.83, 116.54];
        const leadNotes = [440, 466.16, 554.37, 587.33, 659.25, 587.33, 554.37, 466.16];
        this.musicStep = 0;

        this.musicTimer = setInterval(() => {
            if (!this.ctx || !this.isRunning || this.musicVolume <= 0.01) return;
            const now = this.ctx.currentTime;
            const idx = this.musicStep % bassNotes.length;

            // Syncopated Dhol-style bass bounce
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = 'sawtooth';
            osc.frequency.setValueAtTime(bassNotes[idx], now);

            const filter = this.ctx.createBiquadFilter();
            filter.type = 'lowpass';
            filter.frequency.setValueAtTime(560, now);
            filter.frequency.exponentialRampToValueAtTime(175, now + 0.15);

            gain.gain.setValueAtTime(0.16, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);

            osc.connect(filter);
            filter.connect(gain);
            gain.connect(this.musicGain);
            osc.start(now);
            osc.stop(now + 0.17);

            // Desi synth melody
            const lead = this.ctx.createOscillator();
            const lGain = this.ctx.createGain();
            lead.type = this.musicStep % 3 === 0 ? 'triangle' : 'square';
            lead.frequency.setValueAtTime(leadNotes[this.musicStep % leadNotes.length], now);
            lGain.gain.setValueAtTime(0.048, now);
            lGain.gain.exponentialRampToValueAtTime(0.001, now + 0.13);
            lead.connect(lGain);
            lGain.connect(this.musicGain);
            lead.start(now);
            lead.stop(now + 0.14);

            // Dholak / Kick groove (double hit on step 0 & 3)
            if (this.musicStep % 2 === 0 || this.musicStep % 8 === 3) {
                const kick = this.ctx.createOscillator();
                const kGain = this.ctx.createGain();
                kick.type = 'sine';
                kick.frequency.setValueAtTime(this.musicStep % 8 === 3 ? 185 : 145, now);
                kick.frequency.exponentialRampToValueAtTime(42, now + 0.11);
                kGain.gain.setValueAtTime(0.24, now);
                kGain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
                kick.connect(kGain);
                kGain.connect(this.musicGain);
                kick.start(now);
                kick.stop(now + 0.13);
            }

            this.musicStep++;
        }, 158);
    }

    updateContinuous({ speedRatio, isDrifting, isNitro, sirenProximity, nowSec }) {
        if (!this.ctx || !this.isRunning) return;
        const t = this.ctx.currentTime;

        if (this.engineOsc && this.engineSub && this.engineLfo && this.engineFilter && this.engineGain) {
            const gearRatio = (speedRatio * 2.4) % 1;
            const baseFreq = 46 + speedRatio * 95 + gearRatio * 42 + (isNitro ? 42 : 0);
            this.engineOsc.frequency.setTargetAtTime(Math.max(30, baseFreq), t, 0.04);
            this.engineSub.frequency.setTargetAtTime(Math.max(20, baseFreq * 0.5), t, 0.04);
            this.engineLfo.frequency.setTargetAtTime(11 + speedRatio * 26, t, 0.05);
            this.engineFilter.frequency.setTargetAtTime(280 + speedRatio * 680 + (isNitro ? 400 : 0), t, 0.05);
            this.engineGain.gain.setTargetAtTime(0.08 + speedRatio * 0.1, t, 0.05);
        }

        if (this.driftGain && this.driftFilter) {
            this.driftGain.gain.setTargetAtTime(isDrifting && speedRatio > 0.22 ? 0.2 : 0, t, 0.04);
            this.driftFilter.frequency.setTargetAtTime(1100 + speedRatio * 550, t, 0.05);
        }

        if (this.nitroGain && this.nitroFilter) {
            this.nitroGain.gain.setTargetAtTime(isNitro ? 0.26 : 0, t, 0.04);
            this.nitroFilter.frequency.setTargetAtTime(isNitro ? 950 : 400, t, 0.05);
        }

        if (this.sirenOsc && this.sirenGain) {
            if (sirenProximity > 0.05) {
                const sweep = 640 + Math.sin(nowSec * 8.5) * 260;
                this.sirenOsc.frequency.setTargetAtTime(sweep, t, 0.03);
                this.sirenGain.gain.setTargetAtTime(0.1 * sirenProximity, t, 0.05);
            } else {
                this.sirenGain.gain.setTargetAtTime(0, t, 0.05);
            }
        }
    }

    playHorn() {
        this.init();
        if (!this.ctx) return;
        const now = this.ctx.currentTime;
        [0, 0.14].forEach((offset) => {
            const osc = this.ctx.createOscillator();
            const osc2 = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = 'sawtooth';
            osc2.type = 'triangle';
            osc.frequency.setValueAtTime(510, now + offset);
            osc2.frequency.setValueAtTime(640, now + offset);
            gain.gain.setValueAtTime(0.17, now + offset);
            gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.11);
            osc.connect(gain);
            osc2.connect(gain);
            gain.connect(this.sfxGain);
            osc.start(now + offset);
            osc2.start(now + offset);
            osc.stop(now + offset + 0.12);
            osc2.stop(now + offset + 0.12);
        });
    }

    playPickup(isChai = false) {
        if (!this.ctx) return;
        const now = this.ctx.currentTime;
        const notes = isChai ? [587.33, 783.99, 1046.5] : [880, 1174.66];
        notes.forEach((f, i) => {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(f, now + i * 0.055);
            gain.gain.setValueAtTime(0.15, now + i * 0.055);
            gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.055 + 0.16);
            osc.connect(gain);
            gain.connect(this.sfxGain);
            osc.start(now + i * 0.055);
            osc.stop(now + i * 0.055 + 0.17);
        });
    }

    playBoostPad() {
        if (!this.ctx) return;
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(220, now);
        osc.frequency.exponentialRampToValueAtTime(880, now + 0.28);
        gain.gain.setValueAtTime(0.16, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
        osc.connect(gain);
        gain.connect(this.sfxGain);
        osc.start(now);
        osc.stop(now + 0.32);
    }

    playSmash() {
        if (!this.ctx) return;
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(220, now);
        osc.frequency.exponentialRampToValueAtTime(48, now + 0.14);
        gain.gain.setValueAtTime(0.26, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
        osc.connect(gain);
        gain.connect(this.sfxGain);
        osc.start(now);
        osc.stop(now + 0.16);

        const crack = this.ctx.createOscillator();
        const cGain = this.ctx.createGain();
        crack.type = 'square';
        crack.frequency.setValueAtTime(680, now);
        crack.frequency.exponentialRampToValueAtTime(140, now + 0.08);
        cGain.gain.setValueAtTime(0.14, now);
        cGain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
        crack.connect(cGain);
        cGain.connect(this.sfxGain);
        crack.start(now);
        crack.stop(now + 0.1);
    }

    playCollision(intensity = 0.6) {
        if (!this.ctx) return;
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(150, now);
        osc.frequency.exponentialRampToValueAtTime(34, now + 0.22);
        gain.gain.setValueAtTime(Math.min(0.4, 0.18 + intensity * 0.22), now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
        osc.connect(gain);
        gain.connect(this.sfxGain);
        osc.start(now);
        osc.stop(now + 0.25);
    }

    playCountdownBeep(isGo = false) {
        this.init();
        if (!this.ctx) return;
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'square';
        osc.frequency.setValueAtTime(isGo ? 880 : 440, now);
        gain.gain.setValueAtTime(0.16, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + (isGo ? 0.35 : 0.16));
        osc.connect(gain);
        gain.connect(this.sfxGain);
        osc.start(now);
        osc.stop(now + (isGo ? 0.36 : 0.17));
    }

    playFinishFanfare(victory = true) {
        if (!this.ctx) return;
        const now = this.ctx.currentTime;
        const notes = victory ? [523.25, 659.25, 783.99, 1046.5] : [392, 349.23, 311.13, 261.63];
        notes.forEach((freq, i) => {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(freq, now + i * 0.11);
            gain.gain.setValueAtTime(0.18, now + i * 0.11);
            gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.11 + 0.3);
            osc.connect(gain);
            gain.connect(this.sfxGain);
            osc.start(now + i * 0.11);
            osc.stop(now + i * 0.11 + 0.32);
        });
    }

    stopRaceAudio() {
        this.isRunning = false;
        if (this.musicTimer) {
            clearInterval(this.musicTimer);
            this.musicTimer = null;
        }
        [
            this.engineOsc,
            this.engineSub,
            this.engineLfo,
            this.driftSource,
            this.nitroSource,
            this.sirenOsc
        ].forEach((node) => {
            if (node) {
                try {
                    node.stop();
                    node.disconnect();
                } catch {
                    // already stopped
                }
            }
        });
        this.engineOsc = null;
        this.engineSub = null;
        this.engineLfo = null;
        this.driftSource = null;
        this.nitroSource = null;
        this.sirenOsc = null;
    }
}

export const audioManager = new AudioManager();