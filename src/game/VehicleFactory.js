import * as THREE from 'three';
import { attachVehicleGlb } from './ModelLoader.js';

const SHARED_TIRE_MAT = new THREE.MeshStandardMaterial({
  color: 0x0f172a,
  roughness: 0.85,
  metalness: 0.12
});
const SHARED_RIM_MAT = new THREE.MeshStandardMaterial({
  color: 0xe2e8f0,
  roughness: 0.28,
  metalness: 0.8
});
const SHARED_HUB_MAT = new THREE.MeshStandardMaterial({
  color: 0x475569,
  roughness: 0.4,
  metalness: 0.7
});
const SHARED_GLASS_MAT = new THREE.MeshPhysicalMaterial({
  color: 0xbae6fd,
  transparent: true,
  opacity: 0.42,
  roughness: 0.1,
  metalness: 0.15
});
const SHARED_DARK_METAL = new THREE.MeshStandardMaterial({
  color: 0x1e293b,
  roughness: 0.5,
  metalness: 0.6
});
const SHARED_CHROME = new THREE.MeshStandardMaterial({
  color: 0xf1f5f9,
  roughness: 0.18,
  metalness: 0.9
});

let hornOkTexture = null;
function getHornOkTexture() {
  if (hornOkTexture) return hornOkTexture;
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#facc15';
  ctx.fillRect(0, 0, 256, 64);
  ctx.strokeStyle = '#dc2626';
  ctx.lineWidth = 5;
  ctx.strokeRect(4, 4, 248, 56);
  ctx.fillStyle = '#0f172a';
  ctx.font = 'bold 26px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('HORN OK PLEASE', 128, 34);
  hornOkTexture = new THREE.CanvasTexture(canvas);
  return hornOkTexture;
}

function createDetailedWheel(radius = 0.36, width = 0.24) {
  const group = new THREE.Group();
  const tire = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, width, 18), SHARED_TIRE_MAT);
  tire.rotation.z = Math.PI / 2;
  tire.castShadow = true;
  group.add(tire);

  const rim = new THREE.Mesh(
    new THREE.CylinderGeometry(radius * 0.56, radius * 0.56, width + 0.02, 12),
    SHARED_RIM_MAT
  );
  rim.rotation.z = Math.PI / 2;
  group.add(rim);

  const hub = new THREE.Mesh(
    new THREE.CylinderGeometry(radius * 0.24, radius * 0.24, width + 0.04, 10),
    SHARED_HUB_MAT
  );
  hub.rotation.z = Math.PI / 2;
  group.add(hub);

  return group;
}

export function createAutoRickshawMesh({
  vehicleId = 'classic_auto',
  bodyColor = '#16a34a',
  roofColor = '#facc15',
  isBullCart = false,
  isNight = false
} = {}) {
  const root = new THREE.Group();
  const chassis = new THREE.Group();
  root.add(chassis);

  const bodyMat = new THREE.MeshStandardMaterial({
    color: bodyColor,
    roughness: 0.32,
    metalness: 0.32
  });
  const roofMat = new THREE.MeshStandardMaterial({
    color: roofColor,
    roughness: 0.55,
    metalness: 0.12
  });
  const accentYellowMat = new THREE.MeshStandardMaterial({
    color: 0xfacc15,
    roughness: 0.35,
    metalness: 0.25
  });
  const leatherMat = new THREE.MeshStandardMaterial({ color: 0x3f2e21, roughness: 0.75 });
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xb47b56, roughness: 0.65 });
  const shirtMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.75 });
  const helmetMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.25, metalness: 0.3 });

  const floor = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.12, 2.38), SHARED_DARK_METAL);
  floor.position.set(0, 0.34, 0.08);
  chassis.add(floor);

  const rearTub = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.68, 1.54), bodyMat);
  rearTub.position.set(0, 0.72, 0.48);
  rearTub.castShadow = true;
  rearTub.receiveShadow = true;
  chassis.add(rearTub);

  const passengerSeat = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.18, 0.52), leatherMat);
  passengerSeat.position.set(0, 0.76, 0.78);
  chassis.add(passengerSeat);

  const passengerBack = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.45, 0.14), leatherMat);
  passengerBack.position.set(0, 1.0, 1.02);
  chassis.add(passengerBack);

  const waistStripe = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.13, 1.56), accentYellowMat);
  waistStripe.position.set(0, 0.98, 0.48);
  chassis.add(waistStripe);

  const noseLower = new THREE.Mesh(new THREE.BoxGeometry(1.02, 0.54, 1.05), bodyMat);
  noseLower.position.set(0, 0.66, -0.78);
  noseLower.castShadow = true;
  chassis.add(noseLower);

  const noseSlant = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.38, 0.88), bodyMat);
  noseSlant.position.set(0, 0.92, -0.84);
  noseSlant.rotation.x = 0.28;
  noseSlant.castShadow = true;
  chassis.add(noseSlant);

  const frontFender = new THREE.Mesh(
    new THREE.CylinderGeometry(0.45, 0.45, 0.36, 14, 1, false, -Math.PI * 0.42, Math.PI * 0.84),
    bodyMat
  );
  frontFender.rotation.z = Math.PI / 2;
  frontFender.position.set(0, 0.42, -1.2);
  chassis.add(frontFender);

  [-0.8, 0.8].forEach((x) => {
    const arch = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.32, 0.82), bodyMat);
    arch.position.set(x, 0.52, 0.82);
    chassis.add(arch);
  });

  [
    [-0.58, 1.46, -0.52],
    [0.58, 1.46, -0.52],
    [-0.72, 1.48, 0.22],
    [0.72, 1.48, 0.22],
    [-0.72, 1.48, 1.2],
    [0.72, 1.48, 1.2]
  ].forEach(([x, y, z], i) => {
    const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.9, 8), SHARED_DARK_METAL);
    pillar.position.set(x, y, z);
    if (i < 2) pillar.rotation.x = -0.26;
    chassis.add(pillar);
  });

  const windshield = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.72, 0.04), SHARED_GLASS_MAT);
  windshield.position.set(0, 1.45, -0.62);
  windshield.rotation.x = 0.26;
  chassis.add(windshield);

  const wiper = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.025, 0.04), SHARED_DARK_METAL);
  wiper.position.set(0.08, 1.32, -0.68);
  wiper.rotation.z = 0.45;
  chassis.add(wiper);

  [-0.68, 0.68].forEach((x) => {
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.03, 0.03), SHARED_DARK_METAL);
    arm.position.set(x, 1.45, -0.58);
    chassis.add(arm);
    const mirror = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.1, 0.05), SHARED_CHROME);
    mirror.position.set(x + Math.sign(x) * 0.09, 1.47, -0.6);
    chassis.add(mirror);
  });

  const roofBase = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.12, 1.88), roofMat);
  roofBase.position.set(0, 1.92, 0.34);
  roofBase.castShadow = true;
  chassis.add(roofBase);

  const marigoldOrange = new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.6 });
  const marigoldYellow = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.6 });
  for (let m = -3; m <= 3; m++) {
    const flower = new THREE.Mesh(
      new THREE.SphereGeometry(0.055, 6, 6),
      m % 2 === 0 ? marigoldOrange : marigoldYellow
    );
    flower.position.set(m * 0.16, 1.86 - Math.cos(m * 0.35) * 0.05, -0.6);
    chassis.add(flower);
  }

  const roofDome = new THREE.Mesh(
    new THREE.CylinderGeometry(0.76, 0.76, 1.84, 14, 1, false, 0, Math.PI),
    roofMat
  );
  roofDome.rotation.z = Math.PI / 2;
  roofDome.rotation.y = Math.PI / 2;
  roofDome.scale.set(1, 0.34, 1);
  roofDome.position.set(0, 1.97, 0.34);
  roofDome.castShadow = true;
  chassis.add(roofDome);

  const rearCanopy = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.86, 0.08), roofMat);
  rearCanopy.position.set(0, 1.48, 1.24);
  chassis.add(rearCanopy);

  const rearWindow = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.34, 0.1), SHARED_DARK_METAL);
  rearWindow.position.set(0, 1.54, 1.24);
  chassis.add(rearWindow);

  const hornOkBoard = new THREE.Mesh(
    new THREE.BoxGeometry(0.92, 0.22, 0.05),
    new THREE.MeshBasicMaterial({ map: getHornOkTexture() })
  );
  hornOkBoard.position.set(0, 0.98, 1.27);
  chassis.add(hornOkBoard);

  const meterBox = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.14, 0.12), SHARED_DARK_METAL);
  meterBox.position.set(0.32, 1.12, -0.58);
  chassis.add(meterBox);
  const meterFlag = new THREE.Mesh(
    new THREE.BoxGeometry(0.03, 0.1, 0.08),
    new THREE.MeshBasicMaterial({ color: 0xef4444 })
  );
  meterFlag.position.set(0.41, 1.18, -0.58);
  chassis.add(meterFlag);

  const frontBumper = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.12, 0.14), SHARED_CHROME);
  frontBumper.position.set(0, 0.5, -1.36);
  chassis.add(frontBumper);

  const lemon = new THREE.Mesh(
    new THREE.SphereGeometry(0.055, 8, 8),
    new THREE.MeshStandardMaterial({ color: 0xfde047, roughness: 0.4 })
  );
  lemon.position.set(-0.36, 0.39, -1.42);
  chassis.add(lemon);
  const chiliMat = new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.5 });
  [-0.04, 0, 0.04].forEach((ox, idx) => {
    const chili = new THREE.Mesh(new THREE.ConeGeometry(0.018, 0.08, 6), chiliMat);
    chili.rotation.x = Math.PI;
    chili.position.set(-0.36 + ox, 0.32 - idx * 0.01, -1.42);
    chassis.add(chili);
  });

  const plate = new THREE.Mesh(
    new THREE.BoxGeometry(0.42, 0.13, 0.04),
    new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.4 })
  );
  plate.position.set(0, 0.62, -1.33);
  chassis.add(plate);

  const rearBumper = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.14, 0.16), SHARED_DARK_METAL);
  rearBumper.position.set(0, 0.4, 1.29);
  chassis.add(rearBumper);

  const muffler = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.08, 0.55, 8), SHARED_CHROME);
  muffler.rotation.x = Math.PI / 2;
  muffler.position.set(-0.48, 0.32, 1.26);
  chassis.add(muffler);

  if (isBullCart) {
    const hornMat = new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.28, metalness: 0.35 });
    const woodMat = new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.85 });

    const bullBar = new THREE.Mesh(new THREE.BoxGeometry(1.28, 0.22, 0.18), SHARED_DARK_METAL);
    bullBar.position.set(0, 0.56, -1.46);
    chassis.add(bullBar);

    const noseRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.11, 0.025, 8, 16),
      new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.85, roughness: 0.2 })
    );
    noseRing.position.set(0, 0.5, -1.56);
    chassis.add(noseRing);

    [-0.58, 0.58].forEach((side) => {
      const horn = new THREE.Mesh(new THREE.ConeGeometry(0.095, 0.62, 10), hornMat);
      horn.position.set(side * 1.18, 0.82, -1.58);
      horn.rotation.z = side > 0 ? -0.68 : 0.68;
      horn.rotation.x = -0.48;
      chassis.add(horn);

      const woodRail = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.22, 1.48), woodMat);
      woodRail.position.set(side * 1.42, 1.12, 0.48);
      chassis.add(woodRail);

      const stack = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.25, 10), SHARED_CHROME);
      stack.position.set(side * 1.28, 1.48, 1.24);
      chassis.add(stack);
    });
  }

  const seat = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.18, 0.46), leatherMat);
  seat.position.set(0, 0.58, -0.15);
  chassis.add(seat);

  const driverGroup = new THREE.Group();
  driverGroup.position.set(0, 0.9, -0.16);
  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.48, 0.26), shirtMat);
  driverGroup.add(torso);

  const driverHead = new THREE.Group();
  driverHead.position.set(0, 0.38, 0);
  const face = new THREE.Mesh(new THREE.SphereGeometry(0.15, 10, 10), skinMat);
  driverHead.add(face);
  const helmet = new THREE.Mesh(
    new THREE.SphereGeometry(0.175, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.65),
    helmetMat
  );
  helmet.position.y = 0.03;
  driverHead.add(helmet);
  driverGroup.add(driverHead);
  chassis.add(driverGroup);

  const handlebar = new THREE.Group();
  handlebar.position.set(0, 1.04, -0.54);
  const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.74, 8), SHARED_CHROME);
  bar.rotation.z = Math.PI / 2;
  handlebar.add(bar);
  [-0.34, 0.34].forEach((x) => {
    const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.16, 8), SHARED_DARK_METAL);
    grip.rotation.z = Math.PI / 2;
    grip.position.x = x;
    handlebar.add(grip);
  });
  chassis.add(handlebar);

  const hlRim = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.1, 14), SHARED_CHROME);
  hlRim.rotation.x = Math.PI / 2;
  hlRim.position.set(0, 0.85, -1.28);
  chassis.add(hlRim);

  const headlightMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: 0xfef08a,
    emissiveIntensity: isNight ? 2.8 : 1.0
  });
  const headlight = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.12, 14), headlightMat);
  headlight.rotation.x = Math.PI / 2;
  headlight.position.set(0, 0.85, -1.29);
  chassis.add(headlight);

  const amberMat = new THREE.MeshStandardMaterial({
    color: 0xf59e0b,
    emissive: 0xd97706,
    emissiveIntensity: 0.9
  });
  [-0.42, 0.42].forEach((x) => {
    const ind = new THREE.Mesh(new THREE.SphereGeometry(0.065, 8, 8), amberMat);
    ind.position.set(x, 0.85, -1.25);
    chassis.add(ind);
  });

  if (isNight) {
    const beam = new THREE.Mesh(
      new THREE.ConeGeometry(2.1, 10, 14, 1, true),
      new THREE.MeshBasicMaterial({
        color: 0xfef9c3,
        transparent: true,
        opacity: 0.14,
        side: THREE.DoubleSide,
        depthWrite: false
      })
    );
    beam.rotation.x = Math.PI / 2;
    beam.position.set(0, 0.65, -6.2);
    chassis.add(beam);
  }

  const brakeMat = new THREE.MeshStandardMaterial({
    color: 0xef4444,
    emissive: 0x991b1b,
    emissiveIntensity: 0.7
  });
  [-0.58, 0.58].forEach((x) => {
    const tail = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.14, 0.08), brakeMat);
    tail.position.set(x, 0.74, 1.26);
    chassis.add(tail);
  });

  const nitroFlames = new THREE.Group();
  const outerFlameMat = new THREE.MeshBasicMaterial({ color: 0x0ea5e9, transparent: true, opacity: 0.8 });
  const coreFlameMat = new THREE.MeshBasicMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.95 });
  [-0.44, 0.44].forEach((x) => {
    const outer = new THREE.Mesh(new THREE.ConeGeometry(0.16, 1.05, 8), outerFlameMat);
    outer.rotation.x = Math.PI / 2;
    outer.position.set(x, 0.36, 1.82);
    nitroFlames.add(outer);

    const inner = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.65, 8), coreFlameMat);
    inner.rotation.x = Math.PI / 2;
    inner.position.set(x, 0.36, 1.65);
    nitroFlames.add(inner);
  });
  nitroFlames.visible = false;
  chassis.add(nitroFlames);

  const frontFork = new THREE.Group();
  frontFork.position.set(0, 0.36, -1.18);
  const frontWheel = createDetailedWheel(0.36, 0.22);
  frontFork.add(frontWheel);
  root.add(frontFork);

  const rearLeft = createDetailedWheel(0.38, 0.25);
  rearLeft.position.set(-0.78, 0.38, 0.82);
  root.add(rearLeft);

  const rearRight = createDetailedWheel(0.38, 0.25);
  rearRight.position.set(0.78, 0.38, 0.82);
  root.add(rearRight);

  root.userData = {
    chassis,
    frontFork,
    wheels: [frontWheel, rearLeft, rearRight],
    brakeMat,
    nitroFlames,
    driverHead,
    handlebar
  };

  if (vehicleId && vehicleId.startsWith('glb_')) {
    attachVehicleGlb(root, vehicleId);
  }

  return root;
}

export function createPoliceCarMesh() {
  const root = new THREE.Group();
  const chassis = new THREE.Group();
  root.add(chassis);

  const whiteMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.28, metalness: 0.25 });
  const blueMat = new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.35, metalness: 0.3 });

  const body = new THREE.Mesh(new THREE.BoxGeometry(1.94, 0.72, 3.88), whiteMat);
  body.position.set(0, 0.65, 0);
  body.castShadow = true;
  chassis.add(body);

  const hood = new THREE.Mesh(new THREE.BoxGeometry(1.88, 0.14, 1.1), blueMat);
  hood.position.set(0, 0.98, -1.25);
  chassis.add(hood);

  const sideStripe = new THREE.Mesh(new THREE.BoxGeometry(1.98, 0.24, 2.4), blueMat);
  sideStripe.position.set(0, 0.66, 0.1);
  chassis.add(sideStripe);

  const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.68, 0.64, 2.05), whiteMat);
  cabin.position.set(0, 1.3, 0.15);
  cabin.castShadow = true;
  chassis.add(cabin);

  const windshield = new THREE.Mesh(new THREE.BoxGeometry(1.54, 0.5, 2.09), SHARED_GLASS_MAT);
  windshield.position.set(0, 1.28, 0.15);
  chassis.add(windshield);

  const bullBar = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.26, 0.16), SHARED_DARK_METAL);
  bullBar.position.set(0, 0.56, -2.0);
  chassis.add(bullBar);

  const redLightMat = new THREE.MeshStandardMaterial({
    color: 0xef4444,
    emissive: 0xef4444,
    emissiveIntensity: 2.8
  });
  const blueLightMat = new THREE.MeshStandardMaterial({
    color: 0x3b82f6,
    emissive: 0x3b82f6,
    emissiveIntensity: 2.8
  });
  const redLight = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.17, 0.28), redLightMat);
  redLight.position.set(-0.27, 1.68, 0.1);
  chassis.add(redLight);

  const blueLight = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.17, 0.28), blueLightMat);
  blueLight.position.set(0.27, 1.68, 0.1);
  chassis.add(blueLight);

  const wheels = [];
  [
    [-0.92, 0.38, -1.18],
    [0.92, 0.38, -1.18],
    [-0.92, 0.38, 1.18],
    [0.92, 0.38, 1.18]
  ].forEach(([x, y, z]) => {
    const w = createDetailedWheel(0.38, 0.26);
    w.position.set(x, y, z);
    root.add(w);
    wheels.push(w);
  });

  root.userData = { chassis, wheels, redLightMat, blueLightMat };
  return root;
}

export function createTrafficVehicleMesh(type = 'car') {
  if (type === 'auto') {
    return createAutoRickshawMesh({
      vehicleId: 'classic_auto',
      bodyColor: '#15803d',
      roofColor: '#eab308'
    });
  }

  const root = new THREE.Group();
  if (type === 'bus') {
    const busMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.42 });
    const trimMat = new THREE.MeshStandardMaterial({ color: 0xfef08a, roughness: 0.5 });
    const body = new THREE.Mesh(new THREE.BoxGeometry(2.38, 2.25, 6.4), busMat);
    body.position.set(0, 1.48, 0);
    body.castShadow = true;
    root.add(body);

    const stripe = new THREE.Mesh(new THREE.BoxGeometry(2.42, 0.32, 6.42), trimMat);
    stripe.position.set(0, 1.18, 0);
    root.add(stripe);

    const windows = new THREE.Mesh(new THREE.BoxGeometry(2.42, 0.72, 5.6), SHARED_GLASS_MAT);
    windows.position.set(0, 1.95, 0);
    root.add(windows);

    const hornSticker = new THREE.Mesh(
      new THREE.BoxGeometry(1.5, 0.34, 0.06),
      new THREE.MeshBasicMaterial({ map: getHornOkTexture() })
    );
    hornSticker.position.set(0, 0.75, 3.22);
    root.add(hornSticker);

    const roofAC = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.24, 2.2), SHARED_CHROME);
    roofAC.position.set(0, 2.72, 0.2);
    root.add(roofAC);

    [
      [-1.1, 0.44, -2.05],
      [1.1, 0.44, -2.05],
      [-1.1, 0.44, 2.05],
      [1.1, 0.44, 2.05]
    ].forEach(([x, y, z]) => {
      const w = createDetailedWheel(0.44, 0.28);
      w.position.set(x, y, z);
      root.add(w);
    });
    root.userData = { radius: 2.35 };
    return root;
  }

  const carColors = [0xf8fafc, 0x3b82f6, 0xf59e0b, 0x64748b, 0x10b981];
  const color = carColors[Math.floor(Math.random() * carColors.length)];
  const carMat = new THREE.MeshStandardMaterial({ color, roughness: 0.3, metalness: 0.3 });

  const body = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.66, 3.5), carMat);
  body.position.set(0, 0.62, 0);
  body.castShadow = true;
  root.add(body);

  const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.58, 1.75), carMat);
  cabin.position.set(0, 1.22, 0.15);
  root.add(cabin);

  const glass = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.46, 1.52), SHARED_GLASS_MAT);
  glass.position.set(0, 1.2, 0.15);
  root.add(glass);

  [
    [-0.85, 0.34, -1.08],
    [0.85, 0.34, -1.08],
    [-0.85, 0.34, 1.08],
    [0.85, 0.34, 1.08]
  ].forEach(([x, y, z]) => {
    const w = createDetailedWheel(0.34, 0.22);
    w.position.set(x, y, z);
    root.add(w);
  });

  root.userData = { radius: 1.5 };
  
  return root;
}
