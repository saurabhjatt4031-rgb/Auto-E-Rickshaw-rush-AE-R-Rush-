import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { VEHICLES } from '../game/constants.js';
import { createAutoRickshawMesh } from '../game/VehicleFactory.js';

export default function ShowcaseCanvas({ selectedVehicle, vehicleColor }) {
  const containerRef = useRef(null);
  const rigRef = useRef(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x090f20);
    scene.fog = new THREE.FogExp2(0x090f20, 0.032);

    const w = container.clientWidth || window.innerWidth;
    const h = container.clientHeight || window.innerHeight;
    const camera = new THREE.PerspectiveCamera(44, w / h, 0.1, 100);
    camera.position.set(4.5, 2.3, 5.2);
    camera.lookAt(0, 0.9, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.8));
    renderer.setSize(w, h);
    renderer.shadowMap.enabled = true;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    scene.add(new THREE.AmbientLight(0x93c5fd, 0.7));
    const keyLight = new THREE.DirectionalLight(0xfffbeb, 2.2);
    keyLight.position.set(5, 8, 5);
    keyLight.castShadow = true;
    scene.add(keyLight);

    const rimLight = new THREE.PointLight(0x06b6d4, 6, 25);
    rimLight.position.set(-4, 3, -4);
    scene.add(rimLight);

    const warmRim = new THREE.PointLight(0xf97316, 5, 25);
    warmRim.position.set(4, 2.5, -3);
    scene.add(warmRim);

    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(60, 60),
      new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.35, metalness: 0.45 })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    scene.add(floor);

    const podium = new THREE.Mesh(
      new THREE.CylinderGeometry(2.7, 2.9, 0.24, 48),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.3, metalness: 0.7 })
    );
    podium.position.y = 0.12;
    podium.receiveShadow = true;
    scene.add(podium);

    const neonRing = new THREE.Mesh(
      new THREE.TorusGeometry(2.78, 0.045, 10, 64),
      new THREE.MeshBasicMaterial({ color: 0xfacc15 })
    );
    neonRing.rotation.x = Math.PI / 2;
    neonRing.position.y = 0.24;
    scene.add(neonRing);

    const rig = new THREE.Group();
    rig.position.y = 0.24;
    scene.add(rig);
    rigRef.current = rig;

    let animId;
    const clock = new THREE.Clock();
    const animate = () => {
      animId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();
      rig.rotation.y = t * 0.45;
      camera.position.x = 4.6 + Math.sin(t * 0.35) * 0.65;
      camera.position.y = 2.25 + Math.cos(t * 0.4) * 0.22;
      camera.lookAt(0, 0.95, 0);
      renderer.render(scene, camera);
    };
    animate();

    const handleResize = () => {
      if (!container) return;
      const nw = container.clientWidth || window.innerWidth;
      const nh = container.clientHeight || window.innerHeight;
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', handleResize);
      renderer.dispose();
    };
  }, []);

  useEffect(() => {
    const rig = rigRef.current;
    if (!rig) return;
    while (rig.children.length > 0) rig.remove(rig.children[0]);

    const vehDef = VEHICLES.find((v) => v.id === selectedVehicle) || VEHICLES[0];
    const mesh = createAutoRickshawMesh({
      vehicleId: selectedVehicle,
      bodyColor: vehicleColor || vehDef.defaultColor,
      roofColor: vehDef.roofColor,
      isBullCart: vehDef.isBullCart,
      isNight: true
    });
    rig.add(mesh);
  }, [selectedVehicle, vehicleColor]);

  return <div ref={containerRef} className="canvas-layer" />;
}