import React, { useEffect, useRef } from 'react';
import { Live2DTelemetry } from '../../three/Match3DEngineCanvas';
import { PITCH_L, PITCH_W } from '../../three/pitchConstants';

interface Match2DPitchCanvasProps {
  telemetryRef: React.MutableRefObject<Live2DTelemetry | null>;
}

function isLightHex(hex: string): boolean {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return false;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return r * 0.299 + g * 0.587 + b * 0.114 > 170;
}

function shortSurname(fullName: string): string {
  const parts = fullName.trim().split(/\s+/);
  const last = parts[parts.length - 1] ?? fullName;
  return last.length <= 13 ? last : last.slice(0, 12);
}

export const Match2DPitchCanvas: React.FC<Match2DPitchCanvasProps> = ({ telemetryRef }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const smoothActorsRef = useRef<Map<string, { x: number; z: number }>>(new Map());
  const smoothBallRef = useRef<{ x: number; y: number; z: number } | null>(null);
  const ballTrailRef = useRef<Array<{ x: number; z: number; alpha: number }>>([]);
  const lastFrameRef = useRef<number>(0);

  useEffect(() => {
    let rafId = 0;
    let disposed = false;

    const renderFrame = (nowMs: number) => {
      if (disposed) return;
      const dt = lastFrameRef.current ? Math.min(0.05, (nowMs - lastFrameRef.current) / 1000) : 0.016;
      lastFrameRef.current = nowMs;
      const lerpAlpha = 1 - Math.exp(-18 * dt);

      const canvas = canvasRef.current;
      if (canvas) {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const w = canvas.clientWidth || 1000;
        const h = canvas.clientHeight || 620;
        if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
          canvas.width = Math.round(w * dpr);
          canvas.height = Math.round(h * dpr);
        }
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.save();
          ctx.scale(dpr, dpr);

          // Broadcast dark stadium surround
          const bgGrad = ctx.createRadialGradient(w / 2, h / 2, h * 0.2, w / 2, h / 2, w * 0.72);
          bgGrad.addColorStop(0, '#0c1d22');
          bgGrad.addColorStop(1, '#060c10');
          ctx.fillStyle = bgGrad;
          ctx.fillRect(0, 0, w, h);

          // Horizontal FM27 2D pitch (Home attacks right +Z)
          const padX = Math.max(44, w * 0.075);
          const padTop = Math.max(76, h * 0.13);
          const padBottom = Math.max(122, h * 0.19);
          const pw = w - padX * 2;
          const ph = h - padTop - padBottom;
          const padY = padTop;

          // Subtle pitch border shadow
          ctx.fillStyle = 'rgba(0,0,0,0.45)';
          ctx.fillRect(padX - 6, padY - 6, pw + 12, ph + 12);

          // Mowed stripes across pitch length (16 crisp bands)
          const stripes = 16;
          for (let i = 0; i < stripes; i++) {
            ctx.fillStyle = i % 2 === 0 ? '#16582c' : '#1b6935';
            ctx.fillRect(padX + (i * pw) / stripes, padY, pw / stripes + 1, ph);
          }

          // Subtle top-down pitch vignette for depth
          const pitchVignette = ctx.createRadialGradient(
            padX + pw / 2,
            padY + ph / 2,
            Math.min(pw, ph) * 0.25,
            padX + pw / 2,
            padY + ph / 2,
            Math.max(pw, ph) * 0.65
          );
          pitchVignette.addColorStop(0, 'rgba(255,255,255,0.03)');
          pitchVignette.addColorStop(1, 'rgba(0,0,0,0.18)');
          ctx.fillStyle = pitchVignette;
          ctx.fillRect(padX, padY, pw, ph);

          // Crisp field markings
          ctx.strokeStyle = 'rgba(248, 250, 252, 0.88)';
          ctx.lineWidth = 2;
          ctx.strokeRect(padX, padY, pw, ph);

          // Center line, circle & spot
          const midX = padX + pw / 2;
          const midY = padY + ph / 2;
          ctx.beginPath();
          ctx.moveTo(midX, padY);
          ctx.lineTo(midX, padY + ph);
          ctx.stroke();

          ctx.beginPath();
          ctx.arc(midX, midY, Math.min(pw, ph) * 0.145, 0, Math.PI * 2);
          ctx.stroke();

          ctx.beginPath();
          ctx.arc(midX, midY, 3, 0, Math.PI * 2);
          ctx.fillStyle = '#f8fafc';
          ctx.fill();

          // Penalty boxes, 6-yard boxes, penalty spots & arcs
          const penLen = pw * 0.16;
          const penWid = ph * 0.54;
          const sixLen = pw * 0.055;
          const sixWid = ph * 0.26;
          ctx.strokeRect(padX, padY + (ph - penWid) / 2, penLen, penWid);
          ctx.strokeRect(padX, padY + (ph - sixWid) / 2, sixLen, sixWid);
          ctx.strokeRect(padX + pw - penLen, padY + (ph - penWid) / 2, penLen, penWid);
          ctx.strokeRect(padX + pw - sixLen, padY + (ph - sixWid) / 2, sixLen, sixWid);

          const penSpotOffset = pw * 0.105;
          ctx.beginPath();
          ctx.arc(padX + penSpotOffset, midY, 2.5, 0, Math.PI * 2);
          ctx.arc(padX + pw - penSpotOffset, midY, 2.5, 0, Math.PI * 2);
          ctx.fill();

          // Penalty arcs
          const arcR = Math.min(pw, ph) * 0.11;
          ctx.beginPath();
          ctx.arc(padX + penSpotOffset, midY, arcR, -0.68, 0.68);
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(padX + pw - penSpotOffset, midY, arcR, Math.PI - 0.68, Math.PI + 0.68);
          ctx.stroke();

          // Corner arcs
          const cr = 9;
          ctx.beginPath(); ctx.arc(padX, padY, cr, 0, Math.PI / 2); ctx.stroke();
          ctx.beginPath(); ctx.arc(padX + pw, padY, cr, Math.PI / 2, Math.PI); ctx.stroke();
          ctx.beginPath(); ctx.arc(padX + pw, padY + ph, cr, Math.PI, Math.PI * 1.5); ctx.stroke();
          ctx.beginPath(); ctx.arc(padX, padY + ph, cr, Math.PI * 1.5, Math.PI * 2); ctx.stroke();

          // Goal nets outside endlines
          const goalW = ph * 0.135;
          ctx.fillStyle = 'rgba(255,255,255,0.08)';
          ctx.strokeStyle = 'rgba(226,232,240,0.85)';
          ctx.lineWidth = 1.6;
          ctx.fillRect(padX - 11, padY + (ph - goalW) / 2, 11, goalW);
          ctx.strokeRect(padX - 11, padY + (ph - goalW) / 2, 11, goalW);
          ctx.fillRect(padX + pw, padY + (ph - goalW) / 2, 11, goalW);
          ctx.strokeRect(padX + pw, padY + (ph - goalW) / 2, 11, goalW);

          const tel = telemetryRef.current;
          if (tel) {
            const to2D = (wx: number, wz: number) => ({
              px: padX + ((wz + PITCH_L / 2) / PITCH_L) * pw,
              py: padY + ((wx + PITCH_W / 2) / PITCH_W) * ph,
            });

            // Smooth ball
            if (!smoothBallRef.current) {
              smoothBallRef.current = { x: tel.ball.x, y: tel.ball.y, z: tel.ball.z };
            } else {
              smoothBallRef.current.x += (tel.ball.x - smoothBallRef.current.x) * Math.min(1, lerpAlpha * 1.4);
              smoothBallRef.current.y += (tel.ball.y - smoothBallRef.current.y) * Math.min(1, lerpAlpha * 1.4);
              smoothBallRef.current.z += (tel.ball.z - smoothBallRef.current.z) * Math.min(1, lerpAlpha * 1.4);
            }
            const sb = smoothBallRef.current;

            // Ball trail update
            const speed = Math.hypot(tel.ball.vx ?? 0, tel.ball.vz ?? 0);
            if (speed > 4.5) {
              ballTrailRef.current.push({ x: sb.x, z: sb.z, alpha: 0.42 });
              if (ballTrailRef.current.length > 7) ballTrailRef.current.shift();
            }
            for (const pt of ballTrailRef.current) pt.alpha *= 0.84;
            ballTrailRef.current = ballTrailRef.current.filter((pt) => pt.alpha > 0.04);

            // Smooth actors & identify key involved players near the ball (max 4 labeled!)
            const smoothMap = smoothActorsRef.current;
            const renderedActors = tel.actors.map((act) => {
              const prev = smoothMap.get(act.playerId);
              let sx = act.x;
              let sz = act.z;
              if (prev) {
                const distJump = Math.hypot(act.x - prev.x, act.z - prev.z);
                if (distJump < 12) {
                  sx = prev.x + (act.x - prev.x) * lerpAlpha;
                  sz = prev.z + (act.z - prev.z) * lerpAlpha;
                }
              }
              smoothMap.set(act.playerId, { x: sx, z: sz });
              const distToBall = Math.hypot(sx - sb.x, sz - sb.z);
              return { ...act, sx, sz, distToBall };
            });

            const keyLabelIds = new Set<string>();
            const carrier = renderedActors.find((a) => a.hasBall);
            if (carrier) keyLabelIds.add(carrier.playerId);
            const sortedByBall = [...renderedActors].sort((a, b) => a.distToBall - b.distToBall);
            for (const near of sortedByBall) {
              if (keyLabelIds.size >= 4) break;
              if (near.distToBall < 9.5) keyLabelIds.add(near.playerId);
            }

            // Linesmen on touchlines (FM authenticity)
            const linesmanLeftZ = Math.max(-PITCH_L * 0.45, Math.min(0, sb.z));
            const linesmanRightZ = Math.min(PITCH_L * 0.45, Math.max(0, sb.z));
            for (const [lx, lz] of [
              [-PITCH_W / 2 - 1.1, linesmanLeftZ],
              [PITCH_W / 2 + 1.1, linesmanRightZ],
            ]) {
              const lp = to2D(lx, lz);
              ctx.beginPath();
              ctx.arc(lp.px, lp.py, 5.2, 0, Math.PI * 2);
              ctx.fillStyle = '#0f172a';
              ctx.fill();
              ctx.strokeStyle = '#facc15';
              ctx.lineWidth = 1.6;
              ctx.stroke();
            }

            // Main referee token
            const refPos = to2D(tel.referee.x, tel.referee.z);
            ctx.beginPath();
            ctx.arc(refPos.px + 1, refPos.py + 1.5, 7, 0, Math.PI * 2);
            ctx.fillStyle = 'rgba(0,0,0,0.38)';
            ctx.fill();
            ctx.beginPath();
            ctx.arc(refPos.px, refPos.py, 6.6, 0, Math.PI * 2);
            ctx.fillStyle = '#facc15';
            ctx.fill();
            ctx.strokeStyle = '#080d11';
            ctx.lineWidth = 1.8;
            ctx.stroke();

            // Draw 22 crisp FM27 circular tokens with shirt numbers & shadows
            const radius = Math.max(10.5, Math.min(13.5, Math.min(pw, ph) * 0.025));
            for (const act of renderedActors) {
              if (act.redCard) continue; // sent off leaves pitch
              const p = to2D(act.sx, act.sz);
              const baseColor =
                act.role === 'GK'
                  ? '#f59e0b'
                  : act.team === 'HOME'
                  ? tel.homeColor
                  : tel.awayColor;
              const lightBg = isLightHex(baseColor);

              // Carrier active halo ring
              if (act.hasBall) {
                const pulse = 1 + Math.sin(nowMs * 0.01) * 0.12;
                ctx.beginPath();
                ctx.arc(p.px, p.py, (radius + 5.5) * pulse, 0, Math.PI * 2);
                ctx.strokeStyle = '#b7ff4a';
                ctx.lineWidth = 2.6;
                ctx.stroke();
              }

              // Ground drop shadow
              ctx.beginPath();
              ctx.arc(p.px + 1.5, p.py + 2.4, radius, 0, Math.PI * 2);
              ctx.fillStyle = 'rgba(0,0,0,0.42)';
              ctx.fill();

              // Token fill + crisp high-contrast rim
              ctx.beginPath();
              ctx.arc(p.px, p.py, radius, 0, Math.PI * 2);
              ctx.fillStyle = baseColor;
              ctx.fill();
              ctx.lineWidth = act.hasBall ? 2.6 : 2;
              ctx.strokeStyle = act.hasBall ? '#ffffff' : lightBg ? '#0f172a' : 'rgba(255,255,255,0.88)';
              ctx.stroke();

              // Shirt number inside token
              ctx.fillStyle = lightBg ? '#080d11' : '#ffffff';
              ctx.font = `800 ${Math.round(radius * 0.92)}px "Chakra Petch", sans-serif`;
              ctx.textAlign = 'center';
              ctx.textBaseline = 'middle';
              ctx.fillText(`${act.shirtNumber}`, p.px, p.py + 0.5);

              // Yellow card micro-pip
              if (act.yellowCard) {
                ctx.fillStyle = '#facc15';
                ctx.strokeStyle = '#080d11';
                ctx.lineWidth = 1;
                ctx.fillRect(p.px + radius * 0.58, p.py - radius * 0.92, 5, 7);
                ctx.strokeRect(p.px + radius * 0.58, p.py - radius * 0.92, 5, 7);
              }
            }

            // Ball motion trail
            for (const pt of ballTrailRef.current) {
              const tp = to2D(pt.x, pt.z);
              ctx.beginPath();
              ctx.arc(tp.px, tp.py, 4, 0, Math.PI * 2);
              ctx.fillStyle = `rgba(255,255,255,${pt.alpha.toFixed(2)})`;
              ctx.fill();
            }

            // Ball + height-scaled shadow
            const bPos = to2D(sb.x, sb.z);
            const hBoost = Math.max(0, (sb.y - 0.25) * 1.45);
            ctx.beginPath();
            ctx.arc(bPos.px + hBoost + 1.2, bPos.py + hBoost + 2.5, 5.4, 0, Math.PI * 2);
            ctx.fillStyle = 'rgba(0,0,0,0.48)';
            ctx.fill();

            ctx.beginPath();
            ctx.arc(bPos.px, bPos.py - hBoost, 5.8 + hBoost * 0.22, 0, Math.PI * 2);
            ctx.fillStyle = '#ffffff';
            ctx.fill();
            ctx.strokeStyle = '#080d11';
            ctx.lineWidth = 2;
            ctx.stroke();

            // Smart name labels ONLY for ball carrier + key nearby players (drawn on top layer with collision avoidance)
            const placedLabels: Array<{ x1: number; y1: number; x2: number; y2: number }> = [];
            const labelActors = renderedActors
              .filter((act) => !act.redCard && keyLabelIds.has(act.playerId))
              .sort((a, b) => Number(b.hasBall) - Number(a.hasBall));

            for (const act of labelActors) {
              const p = to2D(act.sx, act.sz);
              const label = shortSurname(act.name);
              ctx.font = act.hasBall
                ? '700 11px "Plus Jakarta Sans", sans-serif'
                : '600 10px "Plus Jakarta Sans", sans-serif';
              const tw = ctx.measureText(label).width + 10;
              const pillH = 15;
              const candidates = [
                p.py + radius + 5,
                p.py - radius - pillH - 5,
                p.py + radius + 22,
                p.py - radius - pillH - 22,
              ];
              let pillY = candidates[0];
              for (const cand of candidates) {
                const box = { x1: p.px - tw / 2 - 2, y1: cand - 1, x2: p.px + tw / 2 + 2, y2: cand + pillH + 1 };
                const overlaps = placedLabels.some(
                  (b) => !(box.x2 < b.x1 || box.x1 > b.x2 || box.y2 < b.y1 || box.y1 > b.y2)
                );
                if (!overlaps) {
                  pillY = cand;
                  break;
                }
              }
              placedLabels.push({ x1: p.px - tw / 2 - 2, y1: pillY - 1, x2: p.px + tw / 2 + 2, y2: pillY + pillH + 1 });

              ctx.fillStyle = act.hasBall ? 'rgba(183,255,74,0.95)' : 'rgba(8,13,17,0.88)';
              ctx.beginPath();
              ctx.roundRect(p.px - tw / 2, pillY, tw, pillH, 4);
              ctx.fill();

              ctx.fillStyle = act.hasBall ? '#080d11' : '#f8fafc';
              ctx.textAlign = 'center';
              ctx.textBaseline = 'middle';
              ctx.fillText(label, p.px, pillY + pillH / 2);
            }

            // Direction headers
            ctx.fillStyle = 'rgba(226,232,240,0.58)';
            ctx.font = '700 11px "Chakra Petch", sans-serif';
            ctx.textAlign = 'left';
            ctx.fillText(`${tel.homeShort} KALESİ →`, padX + 8, padY - 12);
            ctx.textAlign = 'right';
            ctx.fillText(`← ${tel.awayShort} KALESİ`, padX + pw - 8, padY - 12);

            // QA DOM dataset metrics (preserved)
            let homeOutOfHalf = 0;
            let awayOutOfHalf = 0;
            let gkMinCond = 100;
            let outfieldMinCond = 100;
            let outfieldMaxCond = 0;
            for (const act of tel.actors) {
              if (act.team === 'HOME' && act.z > 0.25) homeOutOfHalf++;
              if (act.team === 'AWAY' && act.z < -0.25) awayOutOfHalf++;
              const c = Math.round(act.condition);
              if (act.role === 'GK') {
                if (c < gkMinCond) gkMinCond = c;
              } else {
                if (c < outfieldMinCond) outfieldMinCond = c;
                if (c > outfieldMaxCond) outfieldMaxCond = c;
              }
            }
            canvas.dataset.homeOutOfHalf = String(homeOutOfHalf);
            canvas.dataset.awayOutOfHalf = String(awayOutOfHalf);
            canvas.dataset.gkMinCond = String(gkMinCond);
            canvas.dataset.outfieldMinCond = String(outfieldMinCond);
            canvas.dataset.outfieldMaxCond = String(outfieldMaxCond);
          }

          ctx.restore();
        }
      }
      rafId = requestAnimationFrame(renderFrame);
    };

    rafId = requestAnimationFrame(renderFrame);
    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
    };
  }, [telemetryRef]);

  return (
    <canvas
      ref={canvasRef}
      data-testid="match-2d-canvas"
      className="absolute inset-0 w-full h-full block"
    />
  );
};
