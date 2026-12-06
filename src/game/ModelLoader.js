import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';

export const MODEL_CONFIG = {
  vehicles: {
    glb_tuktuk: {
      urls: ['/models/tuk-tuk.glb'],
      targetLength: 2.85,
      rotateY: Math.PI
    },
    glb_compact: {
      urls: ['/models/compact-car.glb', '/models/compact-car%20.glb'],
      targetLength: 3.35,
      rotateY: Math.PI
    },
    glb_atv: {
      urls: ['/models/atv-quad.glb', '/models/atv-quad%20.glb'],
      targetLength: 2.65,
      rotateY: Math.PI
    },
    glb_buggy: {
      urls: ['/models/dune-buggy.glb'],
      targetLength: 3.15,
      rotateY: Math.PI
    },
    glb_coupe: {
      urls: ['/models/coupe.glb'],
      targetLength: 3.55,
      rotateY: Math.PI / 2
    },
    glb_dragster: {
      urls: ['/models/dragster.glb'],
      targetLength: 3.9,
      rotateY: Math.PI
    }
  }
};

const dracoLoader = new DRACOLoader();
dracoLoader.setDecoderPath('https://www.gstatic.com/draco/versioned/decoders/1.5.7/');

const gltfLoader = new GLTFLoader();
gltfLoader.setDRACOLoader(dracoLoader);
gltfLoader.setMeshoptDecoder(MeshoptDecoder);

const templatePromises = new Map();

async function fetchGlbBuffer(urls) {
  for (const url of urls) {
    try {
      const res = await fetch(url);
      const ct = res.headers.get('content-type') || '';
      if (!res.ok || ct.includes('text/html')) continue;
      const buffer = await res.arrayBuffer();
      if (buffer.byteLength > 100) {
        return { url, buffer };
      }
    } catch {
      // ignore
    }
  }
  return null;
}

export function loadGlbTemplate(urls, { targetLength = 3.0, rotateY = Math.PI } = {}) {
  const key = `${urls.join(',')}|${targetLength}|${rotateY}`;
  if (!templatePromises.has(key)) {
    const promise = (async () => {
      const found = await fetchGlbBuffer(urls);
      if (!found) return null;

      return new Promise((resolve) => {
        gltfLoader.parse(
          found.buffer,
          '/models/',
          (gltf) => {
            const root = new THREE.Group();
            const model = gltf.scene;
            model.rotation.y = rotateY;

            model.traverse((child) => {
              if (child.isMesh) {
                child.castShadow = true;
                child.receiveShadow = true;
              }
            });

            const box = new THREE.Box3().setFromObject(model);
            const size = new THREE.Vector3();
            box.getSize(size);
            const maxHoriz = Math.max(size.x, size.z);
            const scale = maxHoriz > 0.001 ? targetLength / maxHoriz : 1;
            model.scale.setScalar(scale);

            box.setFromObject(model);
            const center = new THREE.Vector3();
            box.getCenter(center);
            model.position.x -= center.x;
            model.position.z -= center.z;
            model.position.y -= box.min.y;

            root.add(model);
            resolve(root);
          },
          () => resolve(null)
        );
      });
    })();
    templatePromises.set(key, promise);
  }

  return templatePromises.get(key).then((tpl) => (tpl ? tpl.clone() : null));
}

export async function attachVehicleGlb(targetRoot, vehicleKey) {
  const cfg = MODEL_CONFIG.vehicles[vehicleKey];
  if (!cfg) return;

  const model = await loadGlbTemplate(cfg.urls, cfg);
  if (!model) return;

  const ud = targetRoot.userData || {};
  const parent = ud.chassis || targetRoot;

  parent.children.forEach((child) => {
    if (child !== ud.nitroFlames) {
      child.visible = false;
    }
  });
  if (ud.frontFork) ud.frontFork.visible = false;
  if (ud.wheels) {
    ud.wheels.forEach((w) => {
      w.visible = false;
    });
  }

  parent.add(model);
}
