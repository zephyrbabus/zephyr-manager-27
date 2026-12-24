import React, { useEffect, useRef } from 'react';

interface Stadium2DBackdropProps {
  lowPerf?: boolean;
}

/**
 * WebGL desteklenmeyen cihazlarda ana menü için animasyonlu koyu stadyum 2D Canvas + CSS arka planı.
 */
export const Stadium2DBackdrop: React.FC<Stadium2DBackdropProps> = ({ lowPerf = false }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let timerId = 0;
    let disposed = false;
    let t = 0;

    const resize = () => {
      const w = canvas.clientWidth || window.innerWidth;
      const h = canvas.clientHeight || window.innerHeight;
      if (canvas.width !== Math.round(w) || canvas.height !== Math.round(h)) {
        canvas.width = Math.round(w);
        canvas.height = Math.round(h);
      }
    };

    resize();
    window.addEventListener('resize', resize);

    const draw = () => {
      if (disposed) return;
      t += lowPerf ? 0.025 : 0.032;
      const w = canvas.clientWidth || window.innerWidth;
      const h = canvas.clientHeight || window.innerHeight;
      if (canvas.width !== Math.round(w) || canvas.height !== Math.round(h)) {
        canvas.width = Math.round(w);
        canvas.height = Math.round(h);
      }

      ctx.save();

      // Deep night stadium backdrop
      const sky = ctx.createLinearGradient(0, 0, 0, h);
      sky.addColorStop(0, '#02060d');
      sky.addColorStop(0.55, '#071426');
      sky.addColorStop(0.78, '#082032');
      sky.addColorStop(1, '#030911');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, w, h);

      // Animated floodlight volumetric beams
      const beams = [
        { x: w * 0.36, angle: -0.24 + Math.sin(t * 0.5) * 0.03, spread: w * 0.17 },
        { x: w * 0.68, angle: 0.06 + Math.cos(t * 0.4) * 0.025, spread: w * 0.22 },
        { x: w * 0.9, angle: 0.28 + Math.sin(t * 0.45 + 1.2) * 0.03, spread: w * 0.18 },
      ];
      for (const b of beams) {
        ctx.save();
        ctx.translate(b.x, -20);
        ctx.rotate(b.angle);
        const bg = ctx.createLinearGradient(0, 0, 0, h * 0.9);
        bg.addColorStop(0, 'rgba(224, 248, 255, 0.24)');
        bg.addColorStop(0.42, 'rgba(0, 229, 255, 0.08)');
        bg.addColorStop(1, 'rgba(0, 229, 255, 0)');
        ctx.fillStyle = bg;
        ctx.beginPath();
        ctx.moveTo(-24, 0);
        ctx.lineTo(24, 0);
        ctx.lineTo(b.spread, h * 0.95);
        ctx.lineTo(-b.spread, h * 0.95);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }

      // Curved stadium bowl arc & glowing cyan LED ribbon
      const horizonY = h * 0.66;
      ctx.strokeStyle = 'rgba(0, 229, 255, 0.28)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(w * 0.62, horizonY + h * 0.08, w * 0.52, h * 0.24, 0, Math.PI * 1.05, Math.PI * 1.95);
      ctx.stroke();

      // Wet night turf floor & glowing pitch markings
      const turfGrad = ctx.createLinearGradient(0, horizonY, 0, h);
      turfGrad.addColorStop(0, '#04121b');
      turfGrad.addColorStop(0.5, '#07241b');
      turfGrad.addColorStop(1, '#030b10');
      ctx.fillStyle = turfGrad;
      ctx.fillRect(0, horizonY, w, h - horizonY);

      ctx.strokeStyle = 'rgba(226, 244, 255, 0.22)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(w * 0.68, horizonY + (h - horizonY) * 0.52, w * 0.24, (h - horizonY) * 0.28, -0.05, 0, Math.PI * 2);
      ctx.stroke();

      // Hero football silhouette & rotating pentagon glow on right third
      const narrow = w < 820;
      const ballX = narrow ? w * 0.54 : w * 0.72;
      const ballY = narrow ? h * 0.3 : h * 0.54 + Math.sin(t * 1.1) * 4;
      const ballR = Math.min(w, h) * (narrow ? 0.16 : 0.22);

      // Ground glow beneath ball
      const underGlow = ctx.createRadialGradient(ballX, ballY + ballR * 0.95, 4, ballX, ballY + ballR * 0.95, ballR * 1.5);
      underGlow.addColorStop(0, 'rgba(0, 229, 255, 0.36)');
      underGlow.addColorStop(0.55, 'rgba(183, 255, 74, 0.10)');
      underGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = underGlow;
      ctx.beginPath();
      ctx.ellipse(ballX, ballY + ballR * 0.98, ballR * 1.45, ballR * 0.34, 0, 0, Math.PI * 2);
      ctx.fill();

      // Football sphere body
      const sphereGrad = ctx.createRadialGradient(
        ballX - ballR * 0.3,
        ballY - ballR * 0.35,
        ballR * 0.1,
        ballX,
        ballY,
        ballR
      );
      sphereGrad.addColorStop(0, '#cbd5e1');
      sphereGrad.addColorStop(0.45, '#475569');
      sphereGrad.addColorStop(0.85, '#0f172a');
      sphereGrad.addColorStop(1, '#020617');
      ctx.fillStyle = sphereGrad;
      ctx.beginPath();
      ctx.arc(ballX, ballY, ballR, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = 'rgba(0, 229, 255, 0.48)';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Orbiting tactical ring & geodesic facets
      ctx.save();
      ctx.translate(ballX, ballY);
      ctx.rotate(t * 0.28);
      ctx.strokeStyle = 'rgba(0, 229, 255, 0.32)';
      ctx.lineWidth = 1.6;
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * ballR * 0.38, Math.sin(a) * ballR * 0.38);
        ctx.lineTo(Math.cos(a) * ballR * 0.92, Math.sin(a) * ballR * 0.92);
        ctx.stroke();
      }
      ctx.fillStyle = 'rgba(8, 17, 30, 0.92)';
      ctx.beginPath();
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
        const px = Math.cos(a) * ballR * 0.38;
        const py = Math.sin(a) * ballR * 0.38;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#00e5ff';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.restore();

      // Subtle floating floodlight motes
      if (!lowPerf) {
        for (let i = 0; i < 18; i++) {
          const mx = (i * 97 + t * 14) % w;
          const my = (i * 61 + Math.sin(t + i) * 18) % (h * 0.78);
          ctx.fillStyle = i % 3 === 0 ? 'rgba(183, 255, 74, 0.32)' : 'rgba(125, 211, 252, 0.36)';
          ctx.beginPath();
          ctx.arc(mx, my, i % 4 === 0 ? 1.8 : 1.1, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      ctx.restore();
      timerId = window.setTimeout(() => {
        if (!disposed) rafId = requestAnimationFrame(draw);
      }, lowPerf ? 55 : 36);
    };

    draw();

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      clearTimeout(timerId);
      window.removeEventListener('resize', resize);
    };
  }, [lowPerf]);

  return (
    <div
      data-testid="stadium-2d-backdrop"
      className="absolute inset-0 w-full h-full overflow-hidden bg-[#030812]"
    >
      <canvas ref={canvasRef} className="w-full h-full block" />
    </div>
  );
};
