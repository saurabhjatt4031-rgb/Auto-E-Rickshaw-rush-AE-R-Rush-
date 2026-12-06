const STORAGE_KEY = 'auto_rickshaw_rush_save_v1';

export const DEFAULT_SAVE = {
    coins:50000,
    selectedVehicle: 'classic_auto',
    unlockedVehicles: ['classic_auto'],
    vehicleColors: {
        classic_auto: '#16a34a',
        mumbai_turbo: '#1e293b',
        neon_e_rick: '#0284c7',
        bull_cart_rush: '#b45309',
        super_tuk: '#dc2626'
    },
    upgrades: {
        engine: 1,
        handling: 1,
        braking: 1,
        nitro: 1
    },
    careerProgress: 0,
    bestTimes: {},
    totalDrifts: 0,
    totalRaces: 0,
    settings: {
        sfxVolume: 0.75,
        musicVolume: 0.45,
        graphics: 'high',
        touchControls: 'auto'
    }
};

export function loadProgress() {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) return structuredClone(DEFAULT_SAVE);
        const parsed = JSON.parse(raw);
        return {
            ...DEFAULT_SAVE,
            ...parsed,
            vehicleColors: {...DEFAULT_SAVE.vehicleColors, ...(parsed.vehicleColors || {}) },
            upgrades: {...DEFAULT_SAVE.upgrades, ...(parsed.upgrades || {}) },
            bestTimes: {...(parsed.bestTimes || {}) },
            settings: {...DEFAULT_SAVE.settings, ...(parsed.settings || {}) }
        };
    } catch {
        return structuredClone(DEFAULT_SAVE);
    }
}

export function saveProgress(data) {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
        // Ignore quota errors
    }
}

export function resetProgress() {
    try {
        localStorage.removeItem(STORAGE_KEY);
    } catch {
        // Ignore
    }
    return structuredClone(DEFAULT_SAVE);
}