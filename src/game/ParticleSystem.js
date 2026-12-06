import * as THREE from 'three';

export class ParticleSystem {
    constructor(scene, maxParticles = 240) {
        this.max = maxParticles;
        this.particles = [];

        const geo = new THREE.BoxGeometry(0.32, 0.32, 0.32);
        const mat = new THREE.MeshBasicMaterial({
            color: 0xffffff,
            transparent: true,
            opacity: 0.85
        });

        this.mesh = new THREE.InstancedMesh(geo, mat, maxParticles);
        this.mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
        this.mesh.frustumCulled = false;
        scene.add(this.mesh);

        this.dummy = new THREE.Object3D();
        this.tempColor = new THREE.Color();

        for (let i = 0; i < maxParticles; i++) {
            this.particles.push({
                active: false,
                x: 0,
                y: -999,
                z: 0,
                vx: 0,
                vy: 0,
                vz: 0,
                life: 0,
                maxLife: 1,
                scale: 1,
                color: 0xffffff
            });
            this.dummy.position.set(0, -999, 0);
            this.dummy.scale.set(0, 0, 0);
            this.dummy.updateMatrix();
            this.mesh.setMatrixAt(i, this.dummy.matrix);
            this.mesh.setColorAt(i, this.tempColor.setHex(0xffffff));
        }
        this.cursor = 0;
    }

    emit(x, y, z, vx, vy, vz, color = 0xe2e8f0, scale = 0.8, maxLife = 0.55) {
        const p = this.particles[this.cursor];
        this.cursor = (this.cursor + 1) % this.max;
        p.active = true;
        p.x = x;
        p.y = y;
        p.z = z;
        p.vx = vx;
        p.vy = vy;
        p.vz = vz;
        p.life = maxLife;
        p.maxLife = maxLife;
        p.scale = scale;
        p.color = color;
    }

    update(dt) {
        for (let i = 0; i < this.max; i++) {
            const p = this.particles[i];
            if (!p.active) continue;

            p.life -= dt;
            if (p.life <= 0) {
                p.active = false;
                this.dummy.position.set(0, -999, 0);
                this.dummy.scale.set(0, 0, 0);
                this.dummy.updateMatrix();
                this.mesh.setMatrixAt(i, this.dummy.matrix);
                continue;
            }

            p.x += p.vx * dt;
            p.y += p.vy * dt;
            p.z += p.vz * dt;
            const ratio = p.life / p.maxLife;
            const s = p.scale * (0.4 + (1 - ratio) * 1.1) * ratio;

            this.dummy.position.set(p.x, p.y, p.z);
            this.dummy.scale.set(s, s, s);
            this.dummy.rotation.set(p.life * 3, p.life * 2, 0);
            this.dummy.updateMatrix();
            this.mesh.setMatrixAt(i, this.dummy.matrix);
            this.mesh.setColorAt(i, this.tempColor.setHex(p.color));
        }

        this.mesh.instanceMatrix.needsUpdate = true;
        if (this.mesh.instanceColor) this.mesh.instanceColor.needsUpdate = true;
    }
}