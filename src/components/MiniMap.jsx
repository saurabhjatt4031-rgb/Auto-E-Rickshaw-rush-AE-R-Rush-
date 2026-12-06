import React, { useEffect, useRef } from 'react';

export default function MiniMap({ trackSamples, racersMap, policeMap }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !trackSamples || trackSamples.length === 0) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const cssW = 148;
    const cssH = 128;
    if (canvas.width !== cssW * dpr || canvas.height !== cssH * dpr) {
      canvas.width = cssW * dpr;
      canvas.height = cssH * dpr;
    }

    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, cssW, cssH);

    // Subtle radar grid
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.12)';
    ctx.lineWidth = 1;
    for (let x = 24; x < cssW; x += 24) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, cssH);
      ctx.stroke();
    }
    for (let y = 24; y < cssH; y += 24) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(cssW, y);
      ctx.stroke();
    }

    let minX = Infinity,
      maxX = -Infinity,
      minZ = Infinity,
      maxZ = -Infinity;
    for (const s of trackSamples) {
      if (s.pos.x < minX) minX = s.pos.x;
      if (s.pos.x > maxX) maxX = s.pos.x;
      if (s.pos.z < minZ) minZ = s.pos.z;
      if (s.pos.z > maxZ) maxZ = s.pos.z;
    }

    const pad = 16;
    const spanX = Math.max(1, maxX - minX);
    const spanZ = Math.max(1, maxZ - minZ);
    const scale = Math.min((cssW - pad * 2) / spanX, (cssH - pad * 2) / spanZ);
    const offsetX = (cssW - spanX * scale) * 0.5 - minX * scale;
    const offsetY = (cssH - spanZ * scale) * 0.5 - minZ * scale;

    const toMap = (x, z) => [x * scale + offsetX, z * scale + offsetY];

    // Glowing outer road border + inner asphalt line
    ctx.beginPath();
    trackSamples.forEach((s, i) => {
      const [mx, my] = toMap(s.pos.x, s.pos.z);
      if (i === 0) ctx.moveTo(mx, my);
      else ctx.lineTo(mx, my);
    });
    ctx.closePath();
    ctx.lineJoin = 'round';
    ctx.lineWidth = 8;
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.28)';
    ctx.stroke();

    ctx.lineWidth = 3.5;
    ctx.strokeStyle = '#cbd5e1';
    ctx.stroke();

    // Checkered Start Line Marker
    const [sx, sy] = toMap(trackSamples[0].pos.x, trackSamples[0].pos.z);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(sx - 4, sy - 4, 8, 8);
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(sx - 4, sy - 4, 8, 8);

    // Police flashing beacons
    if (policeMap) {
      const flash = Math.floor(Date.now() / 180) % 2 === 0;
      policeMap.forEach((c) => {
        const [px, py] = toMap(c.x, c.z);
        ctx.beginPath();
        ctx.arc(px, py, 7, 0, Math.PI * 2);
        ctx.fillStyle = flash ? 'rgba(239, 68, 68, 0.3)' : 'rgba(59, 130, 246, 0.3)';
        ctx.fill();

        ctx.beginPath();
        ctx.arc(px, py, 4, 0, Math.PI * 2);
        ctx.fillStyle = flash ? '#ef4444' : '#3b82f6';
        ctx.fill();
      });
    }

    // Opponents & Player Directional Arrow
    if (racersMap) {
      racersMap.forEach((r) => {
        if (r.isPlayer) return;
        const [rx, ry] = toMap(r.x, r.z);
        ctx.beginPath();
        ctx.arc(rx, ry, 3.6, 0, Math.PI * 2);
        ctx.fillStyle = '#f97316';
        ctx.fill();
        ctx.lineWidth = 1;
        ctx.strokeStyle = '#0f172a';
        ctx.stroke();
      });

      const player = racersMap.find((r) => r.isPlayer);
      if (player) {
        const [px, py] = toMap(player.x, player.z);
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(-player.yaw);
        ctx.beginPath();
        ctx.moveTo(0, -8);
        ctx.lineTo(6, 5.5);
        ctx.lineTo(0, 3);
        ctx.lineTo(-6, 5.5);
        ctx.closePath();
        ctx.fillStyle = '#22c55e';
        ctx.fill();
        ctx.lineWidth = 1.6;
        ctx.strokeStyle = '#ffffff';
        ctx.stroke();
        ctx.restore();
      }
    }
  }, [trackSamples, racersMap, policeMap]);

  return (
    <div
      className="glass-panel"
      style={{
        padding: 6,
        borderRadius: 14,
        background: 'rgba(10, 15, 30, 0.84)',
        border: '1px solid rgba(56, 189, 248, 0.28)'
      }}
    >
      <canvas
        ref={canvasRef}
        style={{ width: 148, height: 128, display: 'block', borderRadius: 10 }}
      />
    </div>
  );
}