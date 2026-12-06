export const VEHICLES = [{
        id: 'classic_auto',
        name: 'Desi Classic Auto',
        tagline: 'Iconic yellow-and-green street legend',
        price: 0,
        defaultColor: '#16a34a',
        roofColor: '#facc15',
        stats: { speed: 74, accel: 76, handling: 82, nitro: 72 },
        isBullCart: false,
        isCustomGlb: false
    },
    {
        id: 'mumbai_turbo',
        name: 'Mumbai Kaali-Peeli GT',
        tagline: 'Tuned twin-spark express for city sprints',
        price: 900,
        defaultColor: '#1e293b',
        roofColor: '#facc15',
        stats: { speed: 82, accel: 84, handling: 80, nitro: 78 },
        isBullCart: false,
        isCustomGlb: false
    },
    {
        id: 'neon_e_rick',
        name: 'Bengaluru Cyber E-Auto',
        tagline: 'Electric torque with razor-sharp cornering',
        price: 1600,
        defaultColor: '#0284c7',
        roofColor: '#22d3ee',
        stats: { speed: 85, accel: 90, handling: 92, nitro: 86 },
        isBullCart: false,
        isCustomGlb: false
    },
    {
        id: 'bull_cart_rush',
        name: 'Bull Cart Rush Turbo',
        tagline: 'Heavy bull-horn armored racer with twin stacks',
        price: 2400,
        defaultColor: '#b45309',
        roofColor: '#fde047',
        stats: { speed: 92, accel: 86, handling: 79, nitro: 95 },
        isBullCart: true,
        isCustomGlb: false
    },
    {
        id: 'super_tuk',
        name: 'Rajdhani Apex Pro',
        tagline: 'Championship carbon-chassis super rickshaw',
        price: 3600,
        defaultColor: '#dc2626',
        roofColor: '#f8fafc',
        stats: { speed: 98, accel: 95, handling: 94, nitro: 96 },
        isBullCart: false,
        isCustomGlb: false
    },
    // --- NEW PLAYER-ONLY PURCHASABLE 3D MODELS ---
    {
        id: 'glb_tuktuk',
        name: 'Street Tuk-Tuk 3D',
        tagline: 'Custom sculpted 3D auto built for tight gaps',
        price: 700,
        defaultColor: '#0d9488',
        roofColor: '#facc15',
        stats: { speed: 80, accel: 83, handling: 88, nitro: 80 },
        isBullCart: false,
        isCustomGlb: true
    },
    {
        id: 'glb_compact',
        name: 'Desi Compact Hatch',
        tagline: 'Nimble street hatchback with balanced grip',
        price: 1100,
        defaultColor: '#2563eb',
        roofColor: '#f8fafc',
        stats: { speed: 84, accel: 85, handling: 87, nitro: 82 },
        isBullCart: false,
        isCustomGlb: true
    },
    {
        id: 'glb_atv',
        name: 'Himalayan ATV Quad',
        tagline: 'All-terrain quad bike that shrugs off bumps',
        price: 1500,
        defaultColor: '#ea580c',
        roofColor: '#1e293b',
        stats: { speed: 86, accel: 91, handling: 89, nitro: 84 },
        isBullCart: false,
        isCustomGlb: true
    },
    {
        id: 'glb_buggy',
        name: 'Thar Desert Buggy',
        tagline: 'High-suspension offroad drift machine',
        price: 2000,
        defaultColor: '#ca8a04',
        roofColor: '#1e293b',
        stats: { speed: 89, accel: 90, handling: 93, nitro: 88 },
        isBullCart: false,
        isCustomGlb: true
    },
    {
        id: 'glb_coupe',
        name: 'Bombay Turbo Coupe',
        tagline: 'Sleek highway GT tuned for expressway speed',
        price: 2800,
        defaultColor: '#10b981',
        roofColor: '#f8fafc',
        stats: { speed: 95, accel: 92, handling: 90, nitro: 92 },
        isBullCart: false,
        isCustomGlb: true
    },
    {
        id: 'glb_dragster',
        name: 'Agni Nitro Dragster',
        tagline: 'Extreme straight-line rocket with massive N2O',
        price: 4200,
        defaultColor: '#ef4444',
        roofColor: '#facc15',
        stats: { speed: 100, accel: 99, handling: 84, nitro: 100 },
        isBullCart: false,
        isCustomGlb: true
    }
];

export const COLOR_PALETTE = [
    { name: 'Auto Green', hex: '#16a34a' },
    { name: 'Kaali-Peeli Black', hex: '#1e293b' },
    { name: 'Chili Red', hex: '#dc2626' },
    { name: 'Cyber Blue', hex: '#0284c7' },
    { name: 'Marigold Orange', hex: '#ea580c' },
    { name: 'Jaipur Pink', hex: '#db2777' },
    { name: 'Royal Purple', hex: '#7c3aed' },
    { name: 'Pearl Silver', hex: '#cbd5e1' }
];

export const UPGRADE_DEFS = [
    { key: 'engine', label: 'Engine Power', desc: 'Increases top speed & acceleration', maxLevel: 5, baseCost: 350 },
    { key: 'handling', label: 'Handling & Grip', desc: 'Sharper steering & drift control', maxLevel: 5, baseCost: 300 },
    { key: 'braking', label: 'Disc Brakes', desc: 'Stronger corner entry deceleration', maxLevel: 5, baseCost: 260 },
    { key: 'nitro', label: 'Nitro Tank', desc: 'Larger nitro capacity & faster recharge', maxLevel: 5, baseCost: 320 }
];

export const GAME_MODES = [
    { id: 'quick', name: 'Quick Race', desc: '8 rickshaws, custom laps & traffic density on any track.', badge: '8 RACERS' },
    { id: 'career', name: 'Career Mode', desc: 'Conquer 5 championship events across India for huge coin bonuses.', badge: '5 EVENTS' },
    { id: 'police', name: 'Police Chase', desc: 'Outrun aggressive highway patrol cruisers before getting boxed in!', badge: 'PURSUIT' },
    { id: 'timetrial', name: 'Time Trial', desc: 'Solo hot-lap challenge. Beat the track record for bonus coins.', badge: 'SOLO' },
    { id: 'freeroam', name: 'Free Roam', desc: 'Cruise the streets, weave through traffic, hit jumps & farm coins.', badge: 'EXPLORE' }
];

export const CAREER_EVENTS = [
    { index: 0, title: 'Event 1: Marine Drive Dash', trackId: 'mumbai', laps: 3, difficulty: 0.85, policeActive: false, rewardCoins: 450, desc: 'Finish Top 3 in bustling daytime Mumbai traffic.' },
    { index: 1, title: 'Event 2: Sunset Expressway', trackId: 'delhi', laps: 3, difficulty: 0.94, policeActive: false, rewardCoins: 650, desc: 'High-speed metro overpass battle on the Delhi Expressway.' },
    { index: 2, title: 'Event 3: Pink City Heat', trackId: 'jaipur', laps: 3, difficulty: 1.0, policeActive: true, rewardCoins: 900, desc: 'Technical desert corners with active Police Patrol interference!' },
    { index: 3, title: 'Event 4: Neon Tech Grand Prix', trackId: 'bengaluru', laps: 3, difficulty: 1.06, policeActive: false, rewardCoins: 1150, desc: 'Midnight neon street sprint through Bengaluru.' },
    { index: 4, title: 'Event 5: Coastal Championship', trackId: 'coastal', laps: 3, difficulty: 1.12, policeActive: true, rewardCoins: 1600, desc: 'Grand Finale! Beat the fastest autos & evade coastal patrol.' }
];

export const AI_NAMES = [
    'Raju Rocket',
    'Vikram V8',
    'Chai Turbo',
    'Priya Drift',
    'Babu Nitro',
    'Surya Speed',
    'Karan Apex'
];

export function formatTime(seconds) {
    if (!Number.isFinite(seconds) || seconds < 0) return '00:00.00';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    const cs = Math.floor((seconds * 100) % 100);
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}.${String(cs).padStart(2, '0')}`;
}

export function formatOrdinal(n) {
    const s = ['TH', 'ST', 'ND', 'RD'];
    const v = n % 100;
    return `${n}${s[(v - 20) % 10] || s[v] || s[0]}`;
}