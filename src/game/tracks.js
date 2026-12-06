import * as THREE from 'three';

export const TRACKS = [{
        id: 'mumbai',
        name: 'Mumbai City Streets',
        subtitle: 'Daytime Bazaar & Sea-Link Flyover',
        difficulty: 'MEDIUM',
        timeOfDay: 'day',
        roadWidth: 20,
        skyColor: 0x38bdf8,
        fogColor: 0xbae6fd,
        groundColor: 0x334155,
        ambientIntensity: 0.95,
        sunColor: 0xfffbeb,
        sunIntensity: 1.5,
        hasOcean: false,
        hasTunnel: false,
        shopNames: ['CHAI POINT', 'MUMBAI MASALA', 'VADA PAV KING', 'BOMBAY MOTORS'],
        controlPoints: [
            [0, 0, 0],
            [0, 0, -140],
            [60, 5, -245],
            [175, 8, -245],
            [250, 0, -165],
            [225, 0, -45],
            [140, 0, 20],
            [175, 0, 125],
            [90, 0, 195],
            [-20, 0, 135]
        ]
    },
    {
        id: 'delhi',
        name: 'Delhi Expressway',
        subtitle: 'Golden Sunset Metro Overpass & Speed Traps',
        difficulty: 'FAST',
        timeOfDay: 'sunset',
        roadWidth: 22,
        skyColor: 0xf97316,
        fogColor: 0xfdba74,
        groundColor: 0x3f3f46,
        ambientIntensity: 0.85,
        sunColor: 0xffedd5,
        sunIntensity: 1.6,
        hasOcean: false,
        hasTunnel: true,
        shopNames: ['DELHI DHABA', 'CHANDNI SWEETS', 'METRO PLAZA', 'CAPITAL AUTO'],
        controlPoints: [
            [0, 0, 0],
            [0, 0, -180],
            [95, 0, -295],
            [235, 6, -260],
            [305, 10, -120],
            [260, 3, 45],
            [160, 0, 145],
            [35, 0, 125]
        ]
    },
    {
        id: 'jaipur',
        name: 'Jaipur Desert Road',
        subtitle: 'Pink City Heritage Arches & Sharp Hairpins',
        difficulty: 'HARD',
        timeOfDay: 'day',
        roadWidth: 18,
        skyColor: 0x60a5fa,
        fogColor: 0xfef3c7,
        groundColor: 0xd97706,
        ambientIntensity: 1.0,
        sunColor: 0xfef9c3,
        sunIntensity: 1.55,
        hasOcean: false,
        hasTunnel: false,
        isDesert: true,
        shopNames: ['PINK HAVELI', 'RAJASTHAN THALI', 'JAIPUR SPICES', 'DESERT DHABA'],
        controlPoints: [
            [0, 0, 0],
            [-35, 0, -120],
            [45, 3, -225],
            [165, 0, -235],
            [225, 0, -130],
            [130, 0, -50],
            [210, 0, 65],
            [130, 0, 175],
            [10, 0, 130]
        ]
    },
    {
        id: 'bengaluru',
        name: 'Bengaluru Night Circuit',
        subtitle: 'Neon Tech Towers & Midnight Streetlights',
        difficulty: 'TECHNICAL',
        timeOfDay: 'night',
        roadWidth: 19,
        skyColor: 0x090d1f,
        fogColor: 0x0f172a,
        groundColor: 0x1e293b,
        ambientIntensity: 0.6,
        sunColor: 0x93c5fd,
        sunIntensity: 0.8,
        hasOcean: false,
        hasTunnel: true,
        isNight: true,
        shopNames: ['FILTER KAAPI', 'TECH PARK', 'KORAMANGALA CAFE', 'CYBER GARAGE'],
        controlPoints: [
            [0, 0, 0],
            [0, 0, -135],
            [90, 6, -215],
            [205, 8, -180],
            [225, 0, -60],
            [130, 0, 0],
            [185, 0, 115],
            [85, 0, 175],
            [-30, 0, 110]
        ]
    },
    {
        id: 'coastal',
        name: 'Coastal Highway',
        subtitle: 'Sea-Link Cable Bridge & Palm Boulevard',
        difficulty: 'PRO',
        timeOfDay: 'sunset',
        roadWidth: 21,
        skyColor: 0xfb7185,
        fogColor: 0xfecdd3,
        groundColor: 0xca8a04,
        ambientIntensity: 0.88,
        sunColor: 0xffe4e6,
        sunIntensity: 1.45,
        hasOcean: true,
        hasTunnel: false,
        shopNames: ['KONKAN SHACK', 'COCONUT BAY', 'GOA EXPRESS', 'SEAFOOD GRILL'],
        controlPoints: [
            [0, 0, 0],
            [0, 0, -170],
            [50, 12, -300],
            [185, 12, -330],
            [285, 0, -210],
            [270, 0, -30],
            [190, 0, 115],
            [60, 0, 145]
        ]
    }
];

function createRoadTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#1f2937';
    ctx.fillRect(0, 0, 512, 512);

    for (let i = 0; i < 3600; i++) {
        ctx.fillStyle = Math.random() > 0.5 ? 'rgba(255,255,255,0.038)' : 'rgba(0,0,0,0.07)';
        ctx.fillRect(Math.random() * 512, Math.random() * 512, 3, 3);
    }

    ctx.fillStyle = '#facc15';
    ctx.fillRect(18, 0, 14, 512);
    ctx.fillRect(480, 0, 14, 512);

    ctx.fillStyle = '#f8fafc';
    for (let y = 0; y < 512; y += 128) {
        ctx.fillRect(250, y + 18, 12, 72);
    }

    ctx.fillStyle = 'rgba(255,255,255,0.24)';
    for (let y = 0; y < 512; y += 64) {
        ctx.fillRect(132, y + 8, 6, 32);
        ctx.fillRect(374, y + 8, 6, 32);
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.anisotropy = 4;
    return tex;
}

function createBoostPadTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, 256, 256);

    const colors = ['#f97316', '#ffffff', '#22c55e'];
    colors.forEach((col, i) => {
        ctx.strokeStyle = col;
        ctx.lineWidth = 22;
        const y = 200 - i * 68;
        ctx.beginPath();
        ctx.moveTo(32, y + 32);
        ctx.lineTo(128, y - 22);
        ctx.lineTo(224, y + 32);
        ctx.stroke();
    });
    return new THREE.CanvasTexture(canvas);
}

function createBuildingFacadeTexture(baseColor, windowColor, isNight, isSandstone = false) {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = baseColor;
    ctx.fillRect(0, 0, 256, 512);

    ctx.fillStyle = 'rgba(0,0,0,0.14)';
    for (let y = 0; y < 512; y += 64) {
        ctx.fillRect(0, y, 256, 8);
    }

    for (let row = 0; row < 7; row++) {
        for (let col = 0; col < 4; col++) {
            const wx = 18 + col * 58;
            const wy = 20 + row * 64;
            const lit = isNight ? Math.random() > 0.35 : Math.random() > 0.7;

            ctx.fillStyle = isSandstone ? '#fef3c7' : '#334155';
            ctx.fillRect(wx - 3, wy - 3, 42, 40);

            ctx.fillStyle = lit ? windowColor : isNight ? '#0f172a' : '#1e3a5f';
            ctx.fillRect(wx, wy, 36, 34);

            ctx.fillStyle = 'rgba(15, 23, 42, 0.55)';
            ctx.fillRect(wx - 4, wy + 28, 44, 6);
        }
    }

    ctx.fillStyle = '#475569';
    ctx.fillRect(14, 448, 228, 62);
    ctx.fillStyle = '#334155';
    for (let sy = 454; sy < 508; sy += 8) {
        ctx.fillRect(14, sy, 228, 3);
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
    return tex;
}

function createCheckerTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 128;
    const ctx = canvas.getContext('2d');
    const size = 32;
    for (let y = 0; y < 128; y += size) {
        for (let x = 0; x < 256; x += size) {
            ctx.fillStyle = (x / size + y / size) % 2 === 0 ? '#ffffff' : '#0f172a';
            ctx.fillRect(x, y, size, size);
        }
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    return tex;
}

function createSignTexture(text, bgColor = '#ea580c') {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 128;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = bgColor;
    ctx.fillRect(0, 0, 512, 128);
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 8;
    ctx.strokeRect(8, 8, 496, 112);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 44px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, 256, 66);
    return new THREE.CanvasTexture(canvas);
}

function createChevronTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 128;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, 256, 128);
    ctx.strokeStyle = '#22d3ee';
    ctx.lineWidth = 18;
    [55, 130, 205].forEach((cx) => {
        ctx.beginPath();
        ctx.moveTo(cx - 25, 22);
        ctx.lineTo(cx + 15, 64);
        ctx.lineTo(cx - 25, 106);
        ctx.stroke();
    });
    return new THREE.CanvasTexture(canvas);
}

export function buildTrackData(trackDef) {
    const pts = trackDef.controlPoints.map(([x, y, z]) => new THREE.Vector3(x, y, z));
    const curve = new THREE.CatmullRomCurve3(pts, true, 'catmullrom', 0.45);
    const sampleCount = 440;
    const samples = [];
    const up = new THREE.Vector3(0, 1, 0);
    let accumDist = 0;

    for (let i = 0; i < sampleCount; i++) {
        const t = i / sampleCount;
        const pos = curve.getPointAt(t);
        const tangent = curve.getTangentAt(t).normalize();
        const right = new THREE.Vector3().crossVectors(tangent, up).normalize();
        if (i > 0) accumDist += pos.distanceTo(samples[i - 1].pos);
        samples.push({ t, pos, tangent, right, dist: accumDist, curvature: 0 });
    }

    for (let i = 0; i < sampleCount; i++) {
        const prev = samples[(i - 2 + sampleCount) % sampleCount];
        const next = samples[(i + 2) % sampleCount];
        samples[i].curvature = prev.tangent.angleTo(next.tangent);
    }

    return {
        def: trackDef,
        curve,
        samples,
        sampleCount,
        totalLength: curve.getLength(),
        roadWidth: trackDef.roadWidth
    };
}

export function findNearestTrackSample(trackData, position, hintIndex = -1) {
    const { samples, sampleCount } = trackData;
    let bestIdx = 0;
    let bestDistSq = Infinity;

    if (hintIndex >= 0) {
        const windowRadius = 28;
        for (let offset = -windowRadius; offset <= windowRadius; offset++) {
            const idx = (hintIndex + offset + sampleCount) % sampleCount;
            const dx = position.x - samples[idx].pos.x;
            const dz = position.z - samples[idx].pos.z;
            const d2 = dx * dx + dz * dz;
            if (d2 < bestDistSq) {
                bestDistSq = d2;
                bestIdx = idx;
            }
        }
        if (bestDistSq < 1800) {
            return { index: bestIdx, sample: samples[bestIdx], distSq: bestDistSq };
        }
    }

    for (let i = 0; i < sampleCount; i++) {
        const dx = position.x - samples[i].pos.x;
        const dz = position.z - samples[i].pos.z;
        const d2 = dx * dx + dz * dz;
        if (d2 < bestDistSq) {
            bestDistSq = d2;
            bestIdx = i;
        }
    }
    return { index: bestIdx, sample: samples[bestIdx], distSq: bestDistSq };
}

export function buildTrackEnvironment(scene, trackData) {
    const { def, samples, sampleCount, roadWidth, totalLength } = trackData;
    const halfW = roadWidth * 0.5;
    const envGroup = new THREE.Group();
    scene.add(envGroup);

    const ground = new THREE.Mesh(
        new THREE.PlaneGeometry(1800, 1800),
        new THREE.MeshStandardMaterial({ color: def.groundColor, roughness: 0.96 })
    );
    ground.rotation.x = -Math.PI / 2;
    ground.position.set(120, -0.5, -60);
    ground.receiveShadow = true;
    envGroup.add(ground);

    let oceanMesh = null;
    if (def.hasOcean) {
        oceanMesh = new THREE.Mesh(
            new THREE.PlaneGeometry(1400, 1400),
            new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.16, metalness: 0.5 })
        );
        oceanMesh.rotation.x = -Math.PI / 2;
        oceanMesh.position.set(540, -0.25, -160);
        envGroup.add(oceanMesh);
    }

    const roadVerts = [];
    const roadUvs = [];
    const roadIndices = [];
    const deckVerts = [];
    const deckIndices = [];
    const curbVerts = [];
    const curbColors = [];
    const curbIndices = [];

    for (let i = 0; i <= sampleCount; i++) {
        const s = samples[i % sampleCount];
        const arc = i === sampleCount ? totalLength : s.dist;
        const vCoord = arc / 15;

        const leftEdge = s.pos.clone().addScaledVector(s.right, -halfW);
        const rightEdge = s.pos.clone().addScaledVector(s.right, halfW);

        roadVerts.push(leftEdge.x, leftEdge.y + 0.03, leftEdge.z);
        roadVerts.push(rightEdge.x, rightEdge.y + 0.03, rightEdge.z);
        roadUvs.push(0, vCoord);
        roadUvs.push(1, vCoord);

        const leftOuter = s.pos.clone().addScaledVector(s.right, -(halfW + 1.35));
        const rightOuter = s.pos.clone().addScaledVector(s.right, halfW + 1.35);
        const parapetH = s.pos.y > 0.7 ? 0.75 : 0.16;

        curbVerts.push(leftOuter.x, leftOuter.y + parapetH, leftOuter.z);
        curbVerts.push(leftEdge.x, leftEdge.y + 0.05, leftEdge.z);
        curbVerts.push(rightEdge.x, rightEdge.y + 0.05, rightEdge.z);
        curbVerts.push(rightOuter.x, rightOuter.y + parapetH, rightOuter.z);

        deckVerts.push(leftOuter.x, leftOuter.y + parapetH, leftOuter.z);
        deckVerts.push(leftOuter.x, leftOuter.y - 0.65, leftOuter.z);
        deckVerts.push(rightOuter.x, rightOuter.y - 0.65, rightOuter.z);
        deckVerts.push(rightOuter.x, rightOuter.y + parapetH, rightOuter.z);

        const isRed = i % 2 === 0;
        const c =
            s.pos.y > 0.7 ?
            isRed ?
            [0.78, 0.82, 0.88] :
            [0.95, 0.78, 0.15] :
            isRed ?
            [0.92, 0.22, 0.18] :
            [0.98, 0.98, 0.98];
        for (let k = 0; k < 4; k++) curbColors.push(c[0], c[1], c[2]);

        if (i < sampleCount) {
            const b = i * 2;
            roadIndices.push(b, b + 1, b + 2, b + 1, b + 3, b + 2);

            const cb = i * 4;
            curbIndices.push(cb, cb + 1, cb + 4, cb + 1, cb + 5, cb + 4);
            curbIndices.push(cb + 2, cb + 3, cb + 6, cb + 3, cb + 7, cb + 6);

            deckIndices.push(cb, cb + 1, cb + 4, cb + 1, cb + 5, cb + 4);
            deckIndices.push(cb + 2, cb + 3, cb + 6, cb + 3, cb + 7, cb + 6);
            deckIndices.push(cb + 1, cb + 2, cb + 5, cb + 2, cb + 6, cb + 5);
        }
    }

    const roadGeo = new THREE.BufferGeometry();
    roadGeo.setAttribute('position', new THREE.Float32BufferAttribute(roadVerts, 3));
    roadGeo.setAttribute('uv', new THREE.Float32BufferAttribute(roadUvs, 2));
    roadGeo.setIndex(roadIndices);
    roadGeo.computeVertexNormals();
    const roadMesh = new THREE.Mesh(
        roadGeo,
        new THREE.MeshStandardMaterial({ map: createRoadTexture(), roughness: 0.85 })
    );
    roadMesh.receiveShadow = true;
    envGroup.add(roadMesh);

    const curbGeo = new THREE.BufferGeometry();
    curbGeo.setAttribute('position', new THREE.Float32BufferAttribute(curbVerts, 3));
    curbGeo.setAttribute('color', new THREE.Float32BufferAttribute(curbColors, 3));
    curbGeo.setIndex(curbIndices);
    curbGeo.computeVertexNormals();
    envGroup.add(
        new THREE.Mesh(curbGeo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.7 }))
    );

    const deckGeo = new THREE.BufferGeometry();
    deckGeo.setAttribute('position', new THREE.Float32BufferAttribute(deckVerts, 3));
    deckGeo.setIndex(deckIndices);
    deckGeo.computeVertexNormals();
    envGroup.add(
        new THREE.Mesh(deckGeo, new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.9 }))
    );

    const startS = samples[0];
    const checkerMesh = new THREE.Mesh(
        new THREE.PlaneGeometry(roadWidth, 4.8),
        new THREE.MeshStandardMaterial({ map: createCheckerTexture(), roughness: 0.5 })
    );
    checkerMesh.rotation.x = -Math.PI / 2;
    const startYaw = Math.atan2(startS.tangent.x, startS.tangent.z);
    checkerMesh.rotation.z = startYaw;
    checkerMesh.position.set(startS.pos.x, startS.pos.y + 0.06, startS.pos.z);
    envGroup.add(checkerMesh);

    const gantryGroup = new THREE.Group();
    gantryGroup.position.copy(startS.pos);
    gantryGroup.rotation.y = startYaw;
    const postMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.45, roughness: 0.35 });
    [-halfW - 0.9, halfW + 0.9].forEach((x) => {
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.95, 8.4, 0.95), postMat);
        post.position.set(x, 4.2, 0);
        gantryGroup.add(post);
    });
    const banner = new THREE.Mesh(
        new THREE.BoxGeometry(roadWidth + 2.8, 2.4, 0.95),
        new THREE.MeshStandardMaterial({ map: createSignTexture('AUTO RICKSHAW RUSH', '#0f172a') })
    );
    banner.position.set(0, 7.6, 0);
    gantryGroup.add(banner);
    envGroup.add(gantryGroup);

    const isClearOfRoad = (pos, minClearance) => {
        const minD2 = minClearance * minClearance;
        for (let i = 0; i < sampleCount; i += 2) {
            const dx = pos.x - samples[i].pos.x;
            const dz = pos.z - samples[i].pos.z;
            if (dx * dx + dz * dz < minD2) return false;
        }
        return true;
    };

    const facadeConfigs = def.isDesert ?
        [
            { bg: '#f9a8d4', win: '#fef08a', sand: true },
            { bg: '#fdba74', win: '#fef9c3', sand: true },
            { bg: '#fb7185', win: '#fde047', sand: true }
        ] :
        def.isNight ?
        [
            { bg: '#1e293b', win: '#38bdf8', sand: false },
            { bg: '#0f172a', win: '#fde047', sand: false },
            { bg: '#312e81', win: '#22d3ee', sand: false }
        ] :
        [
            { bg: '#fef3c7', win: '#7dd3fc', sand: false },
            { bg: '#bae6fd', win: '#e0f2fe', sand: false },
            { bg: '#fecaca', win: '#fef08a', sand: false },
            { bg: '#e2e8f0', win: '#60a5fa', sand: false }
        ];

    const facadeMaterials = facadeConfigs.map((fc) => {
        const tex = createBuildingFacadeTexture(fc.bg, fc.win, Boolean(def.isNight), fc.sand);
        return new THREE.MeshStandardMaterial({
            map: tex,
            roughness: 0.72,
            emissive: def.isNight ? new THREE.Color(fc.win) : new THREE.Color(0x000000),
            emissiveMap: def.isNight ? tex : null,
            emissiveIntensity: def.isNight ? 0.42 : 0
        });
    });

    const roofCapMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.85 });
    const tankMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.5 });
    const pillarMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.8 });
    const chevronMat = new THREE.MeshBasicMaterial({ map: createChevronTexture() });
    const lampBulbMat = new THREE.MeshStandardMaterial({
        color: 0xfef08a,
        emissive: 0xfef08a,
        emissiveIntensity: def.isNight ? 3.5 : 1.0
    });
    const treeFoliageMat = new THREE.MeshStandardMaterial({
        color: def.isDesert ? 0x65a30d : 0x15803d,
        roughness: 0.85
    });
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.9 });

    const signColors = ['#ea580c', '#16a34a', '#2563eb', '#db2777'];
    const shopTexList = def.shopNames.map((n, idx) =>
        createSignTexture(n, signColors[idx % signColors.length])
    );
    const chaiTapriSignTex = createSignTexture('GARAM CHAI TAPRI', '#f97316');
    const speedTrapTex = createSignTexture('SPEED TRAP 115+ KM/H', '#7c3aed');
    const toranColors = [0xf97316, 0xfacc15, 0x22c55e, 0xec4899, 0x38bdf8];

    // Signature Sea-Link Cable-Stayed Bridge Pylons on Coastal Highway
    if (def.hasOcean) {
        const pylonIdx = Math.floor(sampleCount * 0.31);
        const ps = samples[pylonIdx];
        const pyaw = Math.atan2(ps.tangent.x, ps.tangent.z);
        const bridgeGroup = new THREE.Group();
        bridgeGroup.position.copy(ps.pos);
        bridgeGroup.rotation.y = pyaw;
        const pylonMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.4 });
        const cableMat = new THREE.MeshBasicMaterial({ color: 0xfde047 });

        [-halfW - 1.2, halfW + 1.2].forEach((px) => {
            const tower = new THREE.Mesh(new THREE.BoxGeometry(1.8, 32, 1.8), pylonMat);
            tower.position.set(px, 14, 0);
            bridgeGroup.add(tower);

            [-18, -10, 10, 18].forEach((cz) => {
                const cable = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 28, 5), cableMat);
                cable.position.set(px * 0.9, 13, cz * 0.55);
                cable.rotation.x = cz > 0 ? -0.65 : 0.65;
                bridgeGroup.add(cable);
            });
        });
        const crossBeam = new THREE.Mesh(new THREE.BoxGeometry(roadWidth + 4, 2.2, 1.8), pylonMat);
        crossBeam.position.set(0, 26, 0);
        bridgeGroup.add(crossBeam);
        envGroup.add(bridgeGroup);
    }

    for (let i = 0; i < sampleCount; i += 4) {
        const s = samples[i];
        const yaw = Math.atan2(s.tangent.x, s.tangent.z);

        if (s.pos.y > 1.2 && i % 8 === 0) {
            [-halfW * 0.42, halfW * 0.42].forEach((px) => {
                const pierPos = s.pos.clone().addScaledVector(s.right, px);
                const pier = new THREE.Mesh(
                    new THREE.CylinderGeometry(1.1, 1.35, s.pos.y + 0.6, 10),
                    pillarMat
                );
                pier.position.set(pierPos.x, s.pos.y * 0.5 - 0.3, pierPos.z);
                envGroup.add(pier);
            });
        }

        // Pink City Heritage Arches on Jaipur Desert Road
        if (def.isDesert && i > 20 && i % 88 === 0 && s.pos.y < 2) {
            const hawaGroup = new THREE.Group();
            hawaGroup.position.copy(s.pos);
            hawaGroup.rotation.y = yaw;
            const pinkMat = new THREE.MeshStandardMaterial({ color: 0xf472b6, roughness: 0.7 });
            [-halfW - 1.2, halfW + 1.2].forEach((px) => {
                const col = new THREE.Mesh(new THREE.BoxGeometry(2.2, 8.5, 2.2), pinkMat);
                col.position.set(px, 4.25, 0);
                hawaGroup.add(col);
            });
            const topArch = new THREE.Mesh(new THREE.BoxGeometry(roadWidth + 4.8, 2.2, 2.2), pinkMat);
            topArch.position.set(0, 8.6, 0);
            hawaGroup.add(topArch);
            envGroup.add(hawaGroup);
        }

        // Festive Indian Toran Arches
        if (i > 12 && i % 44 === 0 && s.pos.y < 2.5) {
            const archGroup = new THREE.Group();
            archGroup.position.copy(s.pos);
            archGroup.rotation.y = yaw;
            [-halfW - 1.2, halfW + 1.2].forEach((px) => {
                const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 7.6, 6), pillarMat);
                pole.position.set(px, 3.8, 0);
                archGroup.add(pole);
            });
            for (let b = -6; b <= 6; b++) {
                const frac = b / 6;
                const bx = frac * (halfW + 1.0);
                const by = 6.2 + frac * frac * 1.1;
                const bulb = new THREE.Mesh(
                    new THREE.SphereGeometry(0.24, 6, 6),
                    new THREE.MeshBasicMaterial({ color: toranColors[Math.abs(b) % toranColors.length] })
                );
                bulb.position.set(bx, by, 0);
                archGroup.add(bulb);
            }
            envGroup.add(archGroup);
        }

        if (def.hasTunnel && i > sampleCount * 0.5 && i < sampleCount * 0.62) {
            const arch = new THREE.Mesh(
                new THREE.TorusGeometry(halfW + 1.8, 0.9, 8, 20, Math.PI),
                new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.7 })
            );
            arch.position.copy(s.pos);
            arch.rotation.y = yaw;
            envGroup.add(arch);

            if (i % 8 === 0) {
                const lightStrip = new THREE.Mesh(
                    new THREE.BoxGeometry(2.8, 0.28, 0.55),
                    new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
                );
                lightStrip.position.set(s.pos.x, s.pos.y + halfW + 0.6, s.pos.z);
                lightStrip.rotation.y = yaw;
                envGroup.add(lightStrip);
            }
        }

        if (s.curvature > 0.1) {
            [-1, 1].forEach((side) => {
                const barrierPos = s.pos.clone().addScaledVector(s.right, side * (halfW + 2.2));
                if (isClearOfRoad(barrierPos, halfW + 1.2)) {
                    const panel = new THREE.Mesh(new THREE.BoxGeometry(0.42, 2.0, 4.0), chevronMat);
                    panel.position.set(barrierPos.x, s.pos.y + 1.05, barrierPos.z);
                    panel.rotation.y = yaw;
                    envGroup.add(panel);
                }
            });
        }

        if (i % 12 === 0 && s.pos.y < 3) {
            const side = (i / 12) % 2 === 0 ? 1 : -1;
            const polePos = s.pos.clone().addScaledVector(s.right, side * (halfW + 2.0));
            if (isClearOfRoad(polePos, halfW + 1.4)) {
                const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, 6.4, 6), pillarMat);
                pole.position.set(polePos.x, 3.2, polePos.z);
                envGroup.add(pole);

                const arm = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.12, 0.12), pillarMat);
                arm.position.set(
                    polePos.x - s.right.x * side * 0.7,
                    6.35,
                    polePos.z - s.right.z * side * 0.7
                );
                arm.rotation.y = yaw;
                envGroup.add(arm);

                const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.32, 8, 8), lampBulbMat);
                bulb.position.set(
                    polePos.x - s.right.x * side * 1.35,
                    6.2,
                    polePos.z - s.right.z * side * 1.35
                );
                envGroup.add(bulb);
            }
        }

        if (i % 8 === 0 && s.pos.y < 4) {
            [-1, 1].forEach((side) => {
                if (def.hasOcean && side === 1 && i < sampleCount * 0.6) return;
                const dist = halfW + 11 + ((i * 7 + (side > 0 ? 3 : 0)) % 9);
                const pos = s.pos.clone().addScaledVector(s.right, side * dist);
                if (!isClearOfRoad(pos, halfW + 6.8)) return;

                if (i % 48 === 0 && side === -1) {
                    const stall = new THREE.Group();
                    stall.position.set(pos.x, 0, pos.z);
                    stall.rotation.y = yaw;
                    const counter = new THREE.Mesh(
                        new THREE.BoxGeometry(3.2, 1.3, 4.6),
                        new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.85 })
                    );
                    counter.position.y = 0.65;
                    stall.add(counter);
                    const canopy = new THREE.Mesh(
                        new THREE.BoxGeometry(4.2, 0.2, 5.4),
                        new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.6 })
                    );
                    canopy.position.y = 3.2;
                    stall.add(canopy);
                    const sign = new THREE.Mesh(
                        new THREE.BoxGeometry(0.25, 1.1, 4.4),
                        new THREE.MeshBasicMaterial({ map: chaiTapriSignTex })
                    );
                    sign.position.set(1.9, 2.7, 0);
                    stall.add(sign);
                    envGroup.add(stall);
                    return;
                }

                if ((i + (side > 0 ? 4 : 0)) % 16 === 0) {
                    const tree = new THREE.Group();
                    tree.position.set(pos.x, 0, pos.z);
                    if (def.hasOcean || def.isDesert) {
                        const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.36, 6.2, 7), trunkMat);
                        trunk.position.y = 3.1;
                        trunk.rotation.z = side * 0.08;
                        tree.add(trunk);
                        for (let f = 0; f < 6; f++) {
                            const frond = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.1, 3.2), treeFoliageMat);
                            frond.position.set(0, 6.1, 0);
                            frond.rotation.y = (f / 6) * Math.PI * 2;
                            frond.rotation.x = 0.38;
                            frond.translateZ(1.3);
                            tree.add(frond);
                        }
                    } else {
                        const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.46, 4.4, 7), trunkMat);
                        trunk.position.y = 2.2;
                        tree.add(trunk);
                        const c1 = new THREE.Mesh(new THREE.DodecahedronGeometry(2.5, 0), treeFoliageMat);
                        c1.position.y = 5.0;
                        c1.castShadow = true;
                        tree.add(c1);
                        const c2 = new THREE.Mesh(new THREE.DodecahedronGeometry(1.7, 0), treeFoliageMat);
                        c2.position.set(1.1, 4.5, 0.7);
                        tree.add(c2);
                    }
                    envGroup.add(tree);
                } else {
                    const h = 12 + ((i * 13 + (side > 0 ? 5 : 2)) % 22);
                    const w = 9 + ((i * 3) % 5);
                    const mat = facadeMaterials[(i + (side > 0 ? 1 : 0)) % facadeMaterials.length];

                    const bGroup = new THREE.Group();
                    bGroup.position.set(pos.x, -0.35, pos.z);
                    bGroup.rotation.y = yaw;

                    const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, w), [
                        mat, mat, roofCapMat, roofCapMat, mat, mat
                    ]);
                    body.position.y = h * 0.5;
                    body.castShadow = true;
                    body.receiveShadow = true;
                    bGroup.add(body);

                    const parapet = new THREE.Mesh(new THREE.BoxGeometry(w + 0.4, 0.65, w + 0.4), roofCapMat);
                    parapet.position.y = h + 0.2;
                    bGroup.add(parapet);

                    if (i % 16 === 0) {
                        const tank = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.95, 1.8, 10), tankMat);
                        tank.position.set(w * 0.22, h + 1.2, -w * 0.22);
                        bGroup.add(tank);

                        const signTex = shopTexList[(i / 16) % shopTexList.length];
                        const signMesh = new THREE.Mesh(
                            new THREE.BoxGeometry(0.3, 2.1, w * 0.88),
                            new THREE.MeshBasicMaterial({ map: signTex })
                        );
                        signMesh.position.set(-side * (w * 0.52), 4.0, 0);
                        bGroup.add(signMesh);

                        const awning = new THREE.Mesh(
                            new THREE.BoxGeometry(1.8, 0.16, w * 0.9),
                            new THREE.MeshStandardMaterial({
                                color: signColors[(i / 16) % signColors.length],
                                roughness: 0.6
                            })
                        );
                        awning.position.set(-side * (w * 0.5 + 0.7), 2.75, 0);
                        awning.rotation.z = side * 0.3;
                        bGroup.add(awning);
                    }

                    envGroup.add(bGroup);
                }
            });
        }
    }

    // Tricolor Speed Boost Pads
    const boostPads = [];
    const boostMat = new THREE.MeshBasicMaterial({ map: createBoostPadTexture() });
    const boostGeo = new THREE.PlaneGeometry(4.4, 7.5);
    for (let i = 36; i < sampleCount - 20; i += 76) {
        const s = samples[i];
        const side = i % 2 === 0 ? -1 : 1;
        const padPos = s.pos.clone().addScaledVector(s.right, side * (halfW * 0.35));
        const pad = new THREE.Mesh(boostGeo, boostMat);
        pad.rotation.x = -Math.PI / 2;
        pad.rotation.z = Math.atan2(s.tangent.x, s.tangent.z);
        pad.position.set(padPos.x, padPos.y + 0.08, padPos.z);
        envGroup.add(pad);
        boostPads.push({ pos: padPos, radius: 3.1, cooldown: 0 });
    }

    // Airborne Jump Ramps (3 per track)
    const ramps = [];
    const rampMat = new THREE.MeshStandardMaterial({
        color: 0xfacc15,
        emissive: 0xca8a04,
        emissiveIntensity: 0.45,
        roughness: 0.4
    });
    [Math.floor(sampleCount * 0.22), Math.floor(sampleCount * 0.68)].forEach((rIdx) => {
        const s = samples[rIdx];
        const rampPos = s.pos.clone().addScaledVector(s.right, -2.5);
        const ramp = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.65, 5.2), rampMat);
        ramp.position.set(rampPos.x, rampPos.y + 0.22, rampPos.z);
        ramp.rotation.y = Math.atan2(s.tangent.x, s.tangent.z);
        ramp.rotation.x = 0.16;
        envGroup.add(ramp);
        ramps.push({ pos: rampPos, radius: 2.9, cooldown: 0 });
    });

    // Speed Trap Radar Gates (2 per track)
    const speedTraps = [];
    const trapPoleMat = new THREE.MeshStandardMaterial({ color: 0x7c3aed, roughness: 0.4 });
    [Math.floor(sampleCount * 0.42), Math.floor(sampleCount * 0.85)].forEach((tIdx) => {
        const s = samples[tIdx];
        const yaw = Math.atan2(s.tangent.x, s.tangent.z);
        const gate = new THREE.Group();
        gate.position.copy(s.pos);
        gate.rotation.y = yaw;
        [-halfW - 0.8, halfW + 0.8].forEach((px) => {
            const p = new THREE.Mesh(new THREE.BoxGeometry(0.6, 7.2, 0.6), trapPoleMat);
            p.position.set(px, 3.6, 0);
            gate.add(p);
        });
        const sign = new THREE.Mesh(
            new THREE.BoxGeometry(roadWidth + 2, 1.7, 0.6),
            new THREE.MeshBasicMaterial({ map: speedTrapTex })
        );
        sign.position.set(0, 6.8, 0);
        gate.add(sign);
        envGroup.add(gate);
        speedTraps.push({ pos: s.pos.clone(), radius: halfW + 1, cooldown: 0 });
    });

    // Floating Chai Cups & Gold Coins
    const collectibles = [];
    const coinGeo = new THREE.CylinderGeometry(0.62, 0.62, 0.14, 16);
    const coinMat = new THREE.MeshStandardMaterial({
        color: 0xfacc15,
        emissive: 0xca8a04,
        emissiveIntensity: 0.75,
        metalness: 0.75,
        roughness: 0.25
    });
    const cupBodyMat = new THREE.MeshStandardMaterial({
        color: 0xfef3c7,
        emissive: 0xd97706,
        emissiveIntensity: 0.45
    });
    const teaMat = new THREE.MeshBasicMaterial({ color: 0x92400e });

    for (let i = 20; i < sampleCount - 12; i += 22) {
        const s = samples[i];
        const isChai = i % 44 === 0;
        const lat = ((i % 3) - 1) * (halfW * 0.42);
        const cPos = s.pos.clone().addScaledVector(s.right, lat);

        let mesh;
        if (isChai) {
            mesh = new THREE.Group();
            const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.3, 0.8, 12), cupBodyMat);
            mesh.add(cup);
            const tea = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.06, 12), teaMat);
            tea.position.y = 0.38;
            mesh.add(tea);
            const ring = new THREE.Mesh(
                new THREE.TorusGeometry(0.65, 0.06, 8, 20),
                new THREE.MeshBasicMaterial({ color: 0x22d3ee })
            );
            ring.rotation.x = Math.PI / 2;
            mesh.add(ring);
        } else {
            mesh = new THREE.Mesh(coinGeo, coinMat);
            mesh.rotation.x = Math.PI / 2;
        }

        mesh.position.set(cPos.x, cPos.y + 1.05, cPos.z);
        envGroup.add(mesh);

        collectibles.push({
            type: isChai ? 'chai' : 'coin',
            mesh,
            baseY: cPos.y + 1.05,
            pos: mesh.position,
            active: true,
            respawnTimer: 0
        });
    }

    // Classic Destructible Cones, Crates & Barriers
    const destructibles = [];
    const coneGeo = new THREE.ConeGeometry(0.42, 1.05, 10);
    const coneMat = new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.45 });
    const coneStripeMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const crateGeo = new THREE.BoxGeometry(1.05, 1.05, 1.05);
    const crateMat = new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.85 });
    const barrierGeo = new THREE.BoxGeometry(1.5, 0.95, 0.55);
    const barrierMat = new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.5 });

    for (let i = 14; i < sampleCount - 8; i += 11) {
        const s = samples[i];
        const side = i % 2 === 0 ? 1 : -1;
        const lateral = side * (halfW - 1.9);
        const propPos = s.pos.clone().addScaledVector(s.right, lateral);
        const yaw = Math.atan2(s.tangent.x, s.tangent.z);

        const mesh = new THREE.Group();
        let colorHex;
        const kind = i % 3;
        if (kind === 0) {
            const c = new THREE.Mesh(coneGeo, coneMat);
            c.position.y = 0.52;
            mesh.add(c);
            const band = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.3, 0.22, 10), coneStripeMat);
            band.position.y = 0.52;
            mesh.add(band);
            colorHex = 0xf97316;
        } else if (kind === 1) {
            const crate = new THREE.Mesh(crateGeo, crateMat);
            crate.position.y = 0.52;
            mesh.add(crate);
            colorHex = 0xd97706;
        } else {
            const bar = new THREE.Mesh(barrierGeo, barrierMat);
            bar.position.y = 0.48;
            mesh.add(bar);
            colorHex = 0xef4444;
        }

        mesh.position.set(propPos.x, propPos.y, propPos.z);
        mesh.rotation.y = yaw;
        envGroup.add(mesh);

        destructibles.push({
            mesh,
            homePos: mesh.position.clone(),
            homeYaw: yaw,
            pos: mesh.position.clone(),
            vel: new THREE.Vector3(),
            rotVel: new THREE.Vector3(),
            radius: 0.9,
            color: colorHex,
            broken: false,
            respawnTimer: 0
        });
    }

    return { envGroup, oceanMesh, destructibles, collectibles, boostPads, ramps, speedTraps };
}