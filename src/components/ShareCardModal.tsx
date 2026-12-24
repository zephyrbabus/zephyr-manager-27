import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  BarChart3,
  Calendar,
  Check,
  Coins,
  Copy,
  Download,
  Share2,
  Trophy,
  User,
  X,
} from 'lucide-react';
import { sanitizePlainText } from '../engine/soulAndBalanceEngine';
import type { Club, LicenseMode } from '../engine/types';
import { ClubCrest, ClubKitSvg, ZephyrManagerShieldSvg } from './BrandArt';
import stadiumNightBackdrop from '../assets/images/stadium_night_backdrop_1796653154748.jpg';

export interface ShareCardPayload {
  kind: 'MATCH_WIN' | 'HISTORIC_WIN' | 'CHAMPIONSHIP';
  badgeLabel: string;
  headline: string;
  subheadline: string;
  clubName: string;
  primaryColor: string;
  secondaryColor: string;
  scoreOrStat: string;
  detailLine: string;
  managerName: string;
  seasonLabel: string;
  licenseMode?: LicenseMode;
  homeClub?: Club;
  awayClub?: Club;
  homeScore?: number;
  awayScore?: number;
  xgText?: string;
  possessionText?: string;
  gateRevenueText?: string;
}

interface ShareCardModalProps {
  open: boolean;
  data: ShareCardPayload | null;
  language: 'tr' | 'en' | string;
  onClose: () => void;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawChamferedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  cut: number
) {
  ctx.beginPath();
  ctx.moveTo(x + cut, y);
  ctx.lineTo(x + w - cut, y);
  ctx.lineTo(x + w, y + cut);
  ctx.lineTo(x + w, y + h - cut);
  ctx.lineTo(x + w - cut, y + h);
  ctx.lineTo(x + cut, y + h);
  ctx.lineTo(x, y + h - cut);
  ctx.lineTo(x, y + cut);
  ctx.closePath();
}

async function copyToClipboardSafe(text: string): Promise<boolean> {
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      /* fallback below */
    }
  }
  if (typeof document === 'undefined') return false;
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', 'true');
    ta.style.position = 'fixed';
    ta.style.left = '-9999px';
    ta.style.top = '0';
    document.body.appendChild(ta);
    ta.select();
    ta.setSelectionRange(0, text.length);
    const ok = document.execCommand('copy');
    ta.remove();
    return ok;
  } catch {
    return false;
  }
}

async function svgContainerToImage(
  container: HTMLElement | null,
  width: number,
  height: number
): Promise<HTMLImageElement | null> {
  if (!container) return null;
  const svgEl = container.querySelector('svg');
  if (!svgEl) return null;

  const clone = svgEl.cloneNode(true) as SVGSVGElement;
  clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  clone.setAttribute('width', String(width));
  clone.setAttribute('height', String(height));

  const xml = new XMLSerializer().serializeToString(clone);
  const src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(xml)}`;

  return new Promise((resolve) => {
    const img = new Image();
    const timer = window.setTimeout(() => resolve(null), 1500);
    img.onload = () => {
      window.clearTimeout(timer);
      resolve(img);
    };
    img.onerror = () => {
      window.clearTimeout(timer);
      resolve(null);
    };
    img.src = src;
  });
}

async function loadImageSafe(src: string): Promise<HTMLImageElement | null> {
  if (typeof Image === 'undefined') return null;
  return new Promise((resolve) => {
    const img = new Image();
    const timer = window.setTimeout(() => resolve(null), 2000);
    img.onload = () => {
      window.clearTimeout(timer);
      resolve(img);
    };
    img.onerror = () => {
      window.clearTimeout(timer);
      resolve(null);
    };
    img.src = src;
  });
}

function parseCardMetrics(data: ShareCardPayload) {
  let xgText = data.xgText ? sanitizePlainText(data.xgText, 32) : '';
  let possessionText = data.possessionText ? sanitizePlainText(data.possessionText, 36) : '';

  if (!xgText || !possessionText) {
    const parts = data.subheadline.split('·').map((s) => s.trim());
    for (const part of parts) {
      if (!xgText && /^xg\b/i.test(part)) xgText = sanitizePlainText(part, 32);
      else if (!possessionText && /topa sahip olma|possession/i.test(part)) {
        possessionText = sanitizePlainText(part, 36);
      }
    }
  }

  let revenueText = data.gateRevenueText
    ? sanitizePlainText(data.gateRevenueText, 32)
    : sanitizePlainText(data.detailLine, 68);
  revenueText = revenueText.replace(/^Gişe Geliri:/i, 'Maç Geliri:');

  const scoreTokens = data.scoreOrStat.split('-').map((s) => s.trim());
  const isTwoSideScore =
    typeof data.homeScore === 'number' && typeof data.awayScore === 'number'
      ? true
      : scoreTokens.length === 2 && /^\d+$/.test(scoreTokens[0]) && /^\d+$/.test(scoreTokens[1]);

  const leftScore =
    typeof data.homeScore === 'number'
      ? String(data.homeScore)
      : isTwoSideScore
      ? scoreTokens[0]
      : '';
  const rightScore =
    typeof data.awayScore === 'number'
      ? String(data.awayScore)
      : isTwoSideScore
      ? scoreTokens[1]
      : '';

  return {
    xgText,
    possessionText,
    revenueText,
    isTwoSideScore,
    leftScore,
    rightScore,
  };
}

export const ShareCardModal: React.FC<ShareCardModalProps> = ({
  open,
  data,
  language,
  onClose,
}) => {
  const tr = language === 'tr';
  const zephyrExportSvgRef = useRef<HTMLDivElement | null>(null);
  const homeCrestExportSvgRef = useRef<HTMLDivElement | null>(null);
  const awayCrestExportSvgRef = useRef<HTMLDivElement | null>(null);

  const [busy, setBusy] = useState(false);
  const [copiedCaption, setCopiedCaption] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!open) {
      setBusy(false);
      setCopiedCaption(false);
      setStatusMsg(null);
      return;
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const metrics = useMemo(() => (data ? parseCardMetrics(data) : null), [data]);

  const plainSummaryText = useMemo(() => {
    if (!data) return '';
    return `${sanitizePlainText(data.seasonLabel, 24)} · ${sanitizePlainText(
      data.badgeLabel,
      40
    )} | ${sanitizePlainText(data.headline, 54)} — ${sanitizePlainText(
      data.scoreOrStat,
      34
    )} (${sanitizePlainText(data.subheadline, 72)}) | ${sanitizePlainText(
      data.managerName,
      36
    )} · Zephyr Manager 27`;
  }, [data]);

  const renderHighResPngBlob = useCallback(async (): Promise<Blob | null> => {
    if (!data || !metrics) return null;

    const w = 1920;
    const h = 1080;
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    const [zephyrImg, homeImg, awayImg, stadiumImg] = await Promise.all([
      svgContainerToImage(zephyrExportSvgRef.current, 144, 160),
      svgContainerToImage(homeCrestExportSvgRef.current, 260, 276),
      svgContainerToImage(awayCrestExportSvgRef.current, 260, 276),
      loadImageSafe(stadiumNightBackdrop),
    ]);

    // 1. Deep dark navy stadium atmosphere backdrop
    const bgGrad = ctx.createLinearGradient(0, 0, w, h);
    bgGrad.addColorStop(0, '#020712');
    bgGrad.addColorStop(0.5, '#061529');
    bgGrad.addColorStop(1, '#02060f');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, w, h);

    if (stadiumImg && stadiumImg.width > 0 && stadiumImg.height > 0) {
      ctx.save();
      const imgRatio = stadiumImg.width / stadiumImg.height;
      const canvasRatio = w / h;
      let drawW = w;
      let drawH = h;
      let drawX = 0;
      let drawY = 0;
      if (imgRatio > canvasRatio) {
        drawH = h;
        drawW = h * imgRatio;
        drawX = (w - drawW) / 2;
      } else {
        drawW = w;
        drawH = w / imgRatio;
        drawY = (h - drawH) / 2;
      }
      ctx.globalAlpha = 0.94;
      ctx.drawImage(stadiumImg, drawX, drawY, drawW, drawH);

      // Center vignette so the match report glass card reads cleanly
      const centerShade = ctx.createRadialGradient(w * 0.5, h * 0.48, 220, w * 0.5, h * 0.5, w * 0.65);
      centerShade.addColorStop(0, 'rgba(3, 10, 24, 0.55)');
      centerShade.addColorStop(0.7, 'rgba(2, 8, 20, 0.35)');
      centerShade.addColorStop(1, 'rgba(2, 6, 15, 0.58)');
      ctx.fillStyle = centerShade;
      ctx.fillRect(0, 0, w, h);
      ctx.restore();
    }

    // Diagonal futuristic stadium shadow & neon cyan beam accents
    ctx.save();
    ctx.fillStyle = 'rgba(0, 229, 255, 0.06)';
    ctx.beginPath();
    ctx.moveTo(w * 0.62, 0);
    ctx.lineTo(w * 0.84, 0);
    ctx.lineTo(w * 0.34, h);
    ctx.lineTo(w * 0.14, h);
    ctx.closePath();
    ctx.fill();

    // Stadium floodlight radial cones (left & right upper corners)
    const leftLight = ctx.createRadialGradient(90, 220, 12, 90, 220, 620);
    leftLight.addColorStop(0, 'rgba(0, 229, 255, 0.28)');
    leftLight.addColorStop(0.35, 'rgba(56, 189, 248, 0.1)');
    leftLight.addColorStop(1, 'rgba(2, 7, 18, 0)');
    ctx.fillStyle = leftLight;
    ctx.fillRect(0, 0, w * 0.55, h * 0.75);

    const rightLight = ctx.createRadialGradient(w - 70, 210, 14, w - 70, 210, 660);
    rightLight.addColorStop(0, 'rgba(56, 189, 248, 0.34)');
    rightLight.addColorStop(0.35, 'rgba(0, 229, 255, 0.12)');
    rightLight.addColorStop(1, 'rgba(2, 7, 18, 0)');
    ctx.fillStyle = rightLight;
    ctx.fillRect(w * 0.45, 0, w * 0.55, h * 0.8);

    // Stadium glowing turf base band
    const turfGlow = ctx.createLinearGradient(0, h - 180, 0, h);
    turfGlow.addColorStop(0, 'rgba(0, 229, 255, 0)');
    turfGlow.addColorStop(0.65, 'rgba(0, 229, 255, 0.09)');
    turfGlow.addColorStop(1, 'rgba(6, 182, 212, 0.2)');
    ctx.fillStyle = turfGlow;
    ctx.fillRect(0, h - 180, w, 180);
    ctx.restore();

    // 2. Header Row: Original Zephyr Logo + ZEPHYR MANAGER 27 | Season & Week Badge
    if (zephyrImg) {
      ctx.save();
      ctx.shadowColor = 'rgba(0, 229, 255, 0.45)';
      ctx.shadowBlur = 18;
      ctx.drawImage(zephyrImg, 96, 36, 86, 96);
      ctx.restore();
    }

    ctx.textAlign = 'left';
    ctx.font = '800 44px system-ui, -apple-system, sans-serif';
    const titlePrefix = 'ZEPHYR MANAGER ';
    ctx.fillStyle = '#f8fafc';
    ctx.fillText(titlePrefix, 204, 102);
    const prefixW = ctx.measureText(titlePrefix).width;
    ctx.fillStyle = '#00e5ff';
    ctx.fillText('27', 204 + prefixW, 102);

    // Top-right Season/Week chamfered badge
    const seasonText = `${sanitizePlainText(data.seasonLabel, 24)} · ${sanitizePlainText(
      data.badgeLabel,
      36
    )}`.toUpperCase();
    ctx.font = '700 28px system-ui, -apple-system, sans-serif';
    const seasonTextW = ctx.measureText(seasonText).width;
    const badgeW = Math.max(360, seasonTextW + 116);
    const badgeX = w - 96 - badgeW;
    const badgeY = 50;
    const badgeH = 68;

    ctx.save();
    drawChamferedRect(ctx, badgeX, badgeY, badgeW, badgeH, 16);
    ctx.fillStyle = 'rgba(6, 20, 40, 0.88)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(0, 229, 255, 0.55)';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // Calendar icon
    const calX = badgeX + 26;
    const calY = badgeY + 19;
    ctx.strokeStyle = '#00e5ff';
    ctx.lineWidth = 2.5;
    drawRoundedRect(ctx, calX, calY + 4, 28, 26, 4);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(calX, calY + 12);
    ctx.lineTo(calX + 28, calY + 12);
    ctx.moveTo(calX + 8, calY);
    ctx.lineTo(calX + 8, calY + 7);
    ctx.moveTo(calX + 20, calY);
    ctx.lineTo(calX + 20, calY + 7);
    ctx.stroke();

    ctx.fillStyle = '#e2e8f0';
    ctx.textAlign = 'left';
    ctx.fillText(seasonText, badgeX + 70, badgeY + 44);
    ctx.restore();

    // 3. Main Match Report Glass Container
    const cardX = 96;
    const cardY = 156;
    const cardW = w - 192;
    const cardH = 824;

    ctx.save();
    drawRoundedRect(ctx, cardX, cardY, cardW, cardH, 28);
    const cardGrad = ctx.createLinearGradient(cardX, cardY, cardX, cardY + cardH);
    cardGrad.addColorStop(0, 'rgba(9, 26, 48, 0.88)');
    cardGrad.addColorStop(0.55, 'rgba(6, 17, 34, 0.92)');
    cardGrad.addColorStop(1, 'rgba(4, 12, 26, 0.95)');
    ctx.fillStyle = cardGrad;
    ctx.fill();

    ctx.shadowColor = 'rgba(0, 229, 255, 0.35)';
    ctx.shadowBlur = 24;
    ctx.strokeStyle = 'rgba(0, 229, 255, 0.72)';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.restore();

    // Inner glowing header bar
    ctx.save();
    ctx.fillStyle = '#00e5ff';
    ctx.shadowColor = 'rgba(0, 229, 255, 0.8)';
    ctx.shadowBlur = 16;
    drawRoundedRect(ctx, cardX + 28, cardY + 34, 10, 118, 5);
    ctx.fill();
    ctx.restore();

    // Trophy mini icon + Club kicker
    ctx.save();
    const kickerX = cardX + 68;
    const kickerY = cardY + 64;
    ctx.strokeStyle = '#00e5ff';
    ctx.fillStyle = '#00e5ff';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(kickerX + 6, kickerY - 18);
    ctx.lineTo(kickerX + 26, kickerY - 18);
    ctx.lineTo(kickerX + 22, kickerY - 4);
    ctx.quadraticCurveTo(kickerX + 16, kickerY + 2, kickerX + 10, kickerY - 4);
    ctx.closePath();
    ctx.fill();
    ctx.fillRect(kickerX + 14, kickerY - 2, 4, 8);
    ctx.fillRect(kickerX + 9, kickerY + 5, 14, 3);

    ctx.font = '800 32px system-ui, -apple-system, sans-serif';
    ctx.fillStyle = '#00e5ff';
    ctx.textAlign = 'left';
    ctx.fillText(sanitizePlainText(data.clubName, 40).toUpperCase(), kickerX + 42, kickerY + 5);

    ctx.font = '800 60px system-ui, -apple-system, sans-serif';
    ctx.fillStyle = '#ffffff';
    ctx.fillText(sanitizePlainText(data.headline, 44), kickerX, cardY + 142);
    ctx.restore();

    // Divider below headline
    const div1Y = cardY + 184;
    const lineGrad1 = ctx.createLinearGradient(cardX, div1Y, cardX + cardW, div1Y);
    lineGrad1.addColorStop(0, 'rgba(0, 229, 255, 0.12)');
    lineGrad1.addColorStop(0.5, 'rgba(0, 229, 255, 0.65)');
    lineGrad1.addColorStop(1, 'rgba(0, 229, 255, 0.12)');
    ctx.strokeStyle = lineGrad1;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cardX + 24, div1Y);
    ctx.lineTo(cardX + cardW - 24, div1Y);
    ctx.stroke();

    // 4. Center Score Stage (Flanked by Home & Away Club Crests)
    const stageCenterY = cardY + 372;
    const homeCrestX = cardX + 360;
    const awayCrestX = cardX + cardW - 360;

    // Ambient team glows behind crests
    const homeGlow = ctx.createRadialGradient(homeCrestX, stageCenterY, 20, homeCrestX, stageCenterY, 220);
    homeGlow.addColorStop(0, `${data.homeClub?.primaryColor ?? data.primaryColor ?? '#00e5ff'}44`);
    homeGlow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = homeGlow;
    ctx.fillRect(homeCrestX - 220, stageCenterY - 180, 440, 360);

    const awayColor = data.awayClub?.primaryColor ?? data.secondaryColor ?? '#38bdf8';
    const awayGlow = ctx.createRadialGradient(awayCrestX, stageCenterY, 20, awayCrestX, stageCenterY, 220);
    awayGlow.addColorStop(0, `${awayColor}44`);
    awayGlow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = awayGlow;
    ctx.fillRect(awayCrestX - 220, stageCenterY - 180, 440, 360);

    if (homeImg) {
      ctx.drawImage(homeImg, homeCrestX - 130, stageCenterY - 138, 260, 276);
    }
    if (awayImg) {
      ctx.drawImage(awayImg, awayCrestX - 130, stageCenterY - 138, 260, 276);
    }

    // Center Score Digits
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    if (metrics.isTwoSideScore) {
      ctx.font = '900 176px system-ui, -apple-system, sans-serif';
      ctx.fillStyle = '#ffffff';
      ctx.shadowColor = 'rgba(255, 255, 255, 0.35)';
      ctx.shadowBlur = 22;
      ctx.fillText(metrics.leftScore, w / 2 - 148, stageCenterY + 6);
      ctx.fillText(metrics.rightScore, w / 2 + 148, stageCenterY + 6);

      ctx.fillStyle = '#00e5ff';
      ctx.shadowColor = 'rgba(0, 229, 255, 0.85)';
      ctx.shadowBlur = 26;
      ctx.fillRect(w / 2 - 36, stageCenterY - 8, 72, 20);
    } else {
      ctx.font = '900 108px system-ui, -apple-system, sans-serif';
      ctx.fillStyle = '#ffffff';
      ctx.shadowColor = 'rgba(0, 229, 255, 0.45)';
      ctx.shadowBlur = 22;
      ctx.fillText(sanitizePlainText(data.scoreOrStat, 24), w / 2, stageCenterY + 4);
    }
    ctx.restore();

    // Divider above stats strip
    const div2Y = cardY + 562;
    ctx.strokeStyle = lineGrad1;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cardX + 24, div2Y);
    ctx.lineTo(cardX + cardW - 24, div2Y);
    ctx.stroke();

    // 5. Match Stats Strip (xG + Possession)
    const statsMidY = cardY + 616;
    ctx.save();
    ctx.textBaseline = 'middle';
    if (metrics.xgText && metrics.possessionText) {
      ctx.font = '700 34px system-ui, -apple-system, sans-serif';
      const xgW = ctx.measureText(metrics.xgText).width;
      const posW = ctx.measureText(metrics.possessionText).width;
      const totalBlockW = 46 + xgW + 76 + 46 + posW;
      let cursorX = w / 2 - totalBlockW / 2;

      // Mini bar chart icon
      ctx.fillStyle = '#00e5ff';
      ctx.fillRect(cursorX, statsMidY - 2, 7, 16);
      ctx.fillRect(cursorX + 11, statsMidY - 12, 7, 26);
      ctx.fillRect(cursorX + 22, statsMidY - 6, 7, 20);
      cursorX += 46;

      ctx.fillStyle = '#f8fafc';
      ctx.textAlign = 'left';
      ctx.fillText(metrics.xgText, cursorX, statsMidY + 2);
      cursorX += xgW + 38;

      // Vertical separator
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.45)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cursorX, statsMidY - 18);
      ctx.lineTo(cursorX, statsMidY + 18);
      ctx.stroke();
      cursorX += 38;

      // Football emblem icon
      ctx.beginPath();
      ctx.arc(cursorX + 16, statsMidY, 16, 0, Math.PI * 2);
      ctx.fillStyle = '#f8fafc';
      ctx.fill();
      ctx.fillStyle = '#080d11';
      ctx.beginPath();
      ctx.arc(cursorX + 16, statsMidY, 6, 0, Math.PI * 2);
      ctx.fill();
      cursorX += 46;

      ctx.fillStyle = '#f8fafc';
      ctx.fillText(metrics.possessionText, cursorX, statsMidY + 2);
    } else {
      ctx.font = '700 32px system-ui, -apple-system, sans-serif';
      ctx.fillStyle = '#e2e8f0';
      ctx.textAlign = 'center';
      ctx.fillText(sanitizePlainText(data.subheadline, 72), w / 2, statsMidY + 2);
    }
    ctx.restore();

    // Divider above footer
    const div3Y = cardY + 670;
    ctx.strokeStyle = lineGrad1;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cardX, div3Y);
    ctx.lineTo(cardX + cardW, div3Y);
    ctx.stroke();

    // 6. Card Footer: Left (Revenue + Manager) | Right (MAÇ RAPORUNU PAYLAŞ / SONUÇ KARTINI DIŞA AKTAR)
    ctx.save();
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';

    // Gold coins icon + Revenue
    ctx.fillStyle = '#facc15';
    ctx.beginPath();
    ctx.ellipse(cardX + 76, cardY + 716, 16, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(cardX + 76, cardY + 725, 16, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.font = '600 30px system-ui, -apple-system, sans-serif';
    ctx.fillStyle = '#e2e8f0';
    ctx.fillText(metrics.revenueText, cardX + 112, cardY + 722);

    // Coach bust icon + Manager
    ctx.fillStyle = '#cbd5e1';
    ctx.beginPath();
    ctx.arc(cardX + 76, cardY + 768, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(cardX + 76, cardY + 790, 15, Math.PI, 0);
    ctx.fill();

    ctx.font = '700 30px system-ui, -apple-system, sans-serif';
    ctx.fillStyle = '#f8fafc';
    ctx.fillText(
      `Teknik Direktör: ${sanitizePlainText(data.managerName, 36)}`,
      cardX + 112,
      cardY + 776
    );

    // Bottom-right beveled action badge: MAÇ RAPORUNU PAYLAŞ / SONUÇ KARTINI DIŞA AKTAR
    const ctaW = 636;
    const ctaH = 154;
    const ctaX = cardX + cardW - ctaW;
    const ctaY = div3Y;

    ctx.beginPath();
    ctx.moveTo(ctaX + 64, ctaY);
    ctx.lineTo(ctaX + ctaW, ctaY);
    ctx.lineTo(ctaX + ctaW, ctaY + ctaH - 28);
    ctx.quadraticCurveTo(ctaX + ctaW, ctaY + ctaH, ctaX + ctaW - 28, ctaY + ctaH);
    ctx.lineTo(ctaX, ctaY + ctaH);
    ctx.closePath();

    const ctaGrad = ctx.createLinearGradient(ctaX, ctaY, ctaX + ctaW, ctaY + ctaH);
    ctaGrad.addColorStop(0, 'rgba(6, 40, 68, 0.92)');
    ctaGrad.addColorStop(1, 'rgba(4, 20, 40, 0.96)');
    ctx.fillStyle = ctaGrad;
    ctx.fill();
    ctx.strokeStyle = 'rgba(0, 229, 255, 0.72)';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // Share nodes icon
    const sx = ctaX + 132;
    const sy = ctaY + 77;
    ctx.strokeStyle = '#00e5ff';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(sx - 18, sy);
    ctx.lineTo(sx + 18, sy - 20);
    ctx.moveTo(sx - 18, sy);
    ctx.lineTo(sx + 18, sy + 20);
    ctx.stroke();

    ctx.fillStyle = '#00e5ff';
    [
      [sx - 18, sy],
      [sx + 18, sy - 20],
      [sx + 18, sy + 20],
    ].forEach(([cx, cy]) => {
      ctx.beginPath();
      ctx.arc(cx, cy, 10, 0, Math.PI * 2);
      ctx.fill();
    });

    ctx.fillStyle = '#ffffff';
    ctx.font = '800 32px system-ui, -apple-system, sans-serif';
    ctx.fillText('MAÇ RAPORUNU PAYLAŞ', ctaX + 184, ctaY + 62);

    ctx.fillStyle = '#7dd3fc';
    ctx.font = '600 22px system-ui, -apple-system, sans-serif';
    ctx.fillText('SONUÇ KARTINI DIŞA AKTAR', ctaX + 184, ctaY + 102);
    ctx.restore();

    return new Promise((resolve) => {
      if (typeof canvas.toBlob === 'function') {
        canvas.toBlob((blob) => resolve(blob), 'image/png');
        return;
      }
      try {
        const dataUrl = canvas.toDataURL('image/png');
        const base64 = dataUrl.split(',')[1];
        if (!base64) return resolve(null);
        const binary = atob(base64);
        const bytes = new Uint8Array(binary.length);
        for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
        resolve(new Blob([bytes], { type: 'image/png' }));
      } catch {
        resolve(null);
      }
    });
  }, [data, metrics]);

  const triggerPngDownload = useCallback((blob: Blob, filename: string) => {
    const objectUrl = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = objectUrl;
    a.download = filename;
    a.rel = 'noopener';
    a.style.display = 'none';
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.setTimeout(() => URL.revokeObjectURL(objectUrl), 4000);
  }, []);

  /**
   * Yalnızca yüksek çözünürlüklü PNG görselini paylaşır.
   * Metin, başlık, açıklama, link veya hashtag KESİNLİKLE eklenmez.
   */
  const handleShareImageOnly = useCallback(async () => {
    if (busy) return;
    setBusy(true);
    try {
      const blob = await renderHighResPngBlob();
      if (!blob) {
        setStatusMsg(
          tr
            ? 'PNG maç raporu oluşturulamadı. Lütfen tekrar deneyin.'
            : 'Could not render PNG report. Please try again.'
        );
        return;
      }

      const filename = `zm27-mac-raporu-${Date.now()}.png`;
      const pngFile =
        typeof File !== 'undefined' ? new File([blob], filename, { type: 'image/png' }) : null;

      if (
        pngFile &&
        typeof navigator !== 'undefined' &&
        typeof navigator.share === 'function' &&
        (typeof navigator.canShare !== 'function' || navigator.canShare({ files: [pngFile] }))
      ) {
        try {
          await navigator.share({ files: [pngFile] });
          setStatusMsg(
            tr
              ? 'Maç raporu PNG görseli paylaşıma açıldı.'
              : 'Match report PNG shared.'
          );
          return;
        } catch (err) {
          if (err instanceof DOMException && err.name === 'AbortError') {
            return;
          }
          // Fall through to clean PNG download only when OS/browser rejects native file share
        }
      }

      triggerPngDownload(blob, filename);
      setStatusMsg(
        tr
          ? `Yerel paylaşım menüsü desteklenmediği için yüksek çözünürlüklü PNG (${filename}) indirildi.`
          : `High-resolution PNG (${filename}) downloaded.`
      );
    } finally {
      setBusy(false);
    }
  }, [busy, renderHighResPngBlob, tr, triggerPngDownload]);

  const handleDownloadPngOnly = useCallback(async () => {
    if (busy) return;
    setBusy(true);
    try {
      const blob = await renderHighResPngBlob();
      if (!blob) {
        setStatusMsg(
          tr ? 'PNG dosyası oluşturulamadı.' : 'Could not create PNG file.'
        );
        return;
      }
      const filename = `zm27-mac-raporu-${Date.now()}.png`;
      triggerPngDownload(blob, filename);
      setStatusMsg(
        tr
          ? `Yüksek çözünürlüklü PNG (${filename}) indirildi.`
          : `High-res PNG (${filename}) downloaded.`
      );
    } finally {
      setBusy(false);
    }
  }, [busy, renderHighResPngBlob, tr, triggerPngDownload]);

  const handleCopyCaptionIndependent = useCallback(async () => {
    const ok = await copyToClipboardSafe(plainSummaryText);
    setCopiedCaption(ok);
    setStatusMsg(
      ok
        ? tr
          ? 'Metin özeti görselden bağımsız olarak panoya kopyalandı.'
          : 'Plain summary copied to clipboard.'
        : tr
        ? 'Panoya erişilemedi.'
        : 'Clipboard unavailable.'
    );
    if (ok) window.setTimeout(() => setCopiedCaption(false), 2200);
  }, [plainSummaryText, tr]);

  if (!open || !data || !metrics) return null;

  const effectiveLicenseMode: LicenseMode = data.licenseMode ?? 'FULL_LICENSE';
  const seasonBadge = `${sanitizePlainText(data.seasonLabel, 24)} · ${sanitizePlainText(
    data.badgeLabel,
    36
  )}`;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={tr ? 'Maç Raporu Kartı' : 'Match Report Card'}
      className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center pt-[max(0.625rem,env(safe-area-inset-top))] pb-[max(0.625rem,env(safe-area-inset-bottom))] pl-[max(0.625rem,env(safe-area-inset-left))] pr-[max(0.625rem,env(safe-area-inset-right))] sm:p-5"
    >
      {/* Hidden exact-vector DOM clones used exclusively to serialize original SVGs into the 1920x1080 PNG canvas */}
      <div
        aria-hidden="true"
        className="fixed -left-[9999px] top-0 pointer-events-none opacity-0"
      >
        <div ref={zephyrExportSvgRef}>
          <ZephyrManagerShieldSvg size={120} showWordmark={false} />
        </div>
        <div ref={homeCrestExportSvgRef}>
          {data.homeClub ? (
            <ClubCrest club={data.homeClub} licenseMode={effectiveLicenseMode} size={220} />
          ) : (
            <ZephyrManagerShieldSvg size={180} showWordmark={false} />
          )}
        </div>
        <div ref={awayCrestExportSvgRef}>
          {data.awayClub ? (
            <ClubCrest club={data.awayClub} licenseMode={effectiveLicenseMode} size={220} />
          ) : data.homeClub ? (
            <ClubKitSvg club={data.homeClub} size={220} />
          ) : (
            <ZephyrManagerShieldSvg size={180} showWordmark={false} />
          )}
        </div>
      </div>

      <div className="w-full max-w-4xl rounded-2xl bg-[#050d1a] border border-[#00e5ff]/25 p-3 sm:p-5 space-y-3.5 max-h-[94dvh] overflow-y-auto overflow-x-hidden shadow-[0_0_50px_rgba(0,229,255,0.16)]">
        {/* Modal Top Close Header */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 min-w-0">
            <span className="text-xs font-display font-bold tracking-wider text-[#00e5ff] uppercase truncate">
              {tr ? 'Maç Raporu & Sonuç Kartı' : 'Match Report & Result Card'}
            </span>
          </div>
          <button
            type="button"
            data-zm-close="true"
            onClick={onClose}
            aria-label={tr ? 'Kapat' : 'Close'}
            className="zm-touch-close rounded-lg bg-[#091528] border border-white/15 text-slate-300 hover:text-white hover:border-[#00e5ff]/50 cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Stadium Atmosphere Match Report Card */}
        <div
          data-testid="match-report-card-preview"
          className="relative rounded-2xl overflow-hidden border border-[#00e5ff]/45 bg-[#020814] p-3.5 sm:p-6 shadow-[0_0_32px_rgba(0,229,255,0.18)]"
        >
          {/* Full Night Stadium Backdrop Image + Atmospheric Cyan Scrim */}
          <img
            src={stadiumNightBackdrop}
            alt=""
            aria-hidden="true"
            className="absolute inset-0 w-full h-full object-cover object-center pointer-events-none select-none opacity-95"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 pointer-events-none"
            style={{
              backgroundImage:
                'radial-gradient(circle at 50% 48%, rgba(2, 10, 24, 0.45) 0%, rgba(2, 8, 18, 0.26) 72%, rgba(2, 6, 14, 0.55) 100%), linear-gradient(122deg, transparent 48%, rgba(0, 229, 255, 0.08) 56%, transparent 66%)',
            }}
          />

          {/* Top Brand + Season Row */}
          <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 mb-3.5 sm:mb-4">
            <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
              <div className="shrink-0 drop-shadow-[0_0_12px_rgba(0,229,255,0.4)]">
                <ZephyrManagerShieldSvg size={34} showWordmark={false} />
              </div>
              <div className="font-display font-extrabold tracking-wide text-sm sm:text-xl text-white whitespace-nowrap">
                ZEPHYR MANAGER <span className="text-[#00e5ff]">27</span>
              </div>
            </div>

            <div className="inline-flex items-center gap-2 rounded-lg border border-[#00e5ff]/55 bg-[#051428]/85 px-3 py-1.5 text-[11px] sm:text-xs font-display font-bold tracking-wider text-slate-100 uppercase shadow-[0_0_16px_rgba(0,229,255,0.18)]">
              <Calendar className="w-3.5 h-3.5 text-[#00e5ff] shrink-0" />
              <span>{seasonBadge}</span>
            </div>
          </div>

          {/* Inner Glass Match Panel */}
          <div className="relative z-10 rounded-xl border border-[#00e5ff]/60 bg-[#051326]/74 backdrop-blur-md shadow-[inset_0_0_24px_rgba(0,229,255,0.1)] overflow-hidden">
            {/* Club Kicker + Match Headline */}
            <div className="px-4 sm:px-6 py-3.5 sm:py-4 flex items-stretch gap-3 sm:gap-4 border-b border-[#00e5ff]/25">
              <div
                aria-hidden="true"
                className="w-1.5 rounded-full bg-[#00e5ff] shadow-[0_0_12px_#00e5ff] shrink-0"
              />
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 text-[11px] sm:text-sm font-display font-extrabold tracking-wider text-[#00e5ff] uppercase">
                  <Trophy className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">{sanitizePlainText(data.clubName, 40)}</span>
                </div>
                <h3 className="font-display font-extrabold text-lg sm:text-2xl md:text-3xl text-white leading-tight mt-0.5 break-words">
                  {sanitizePlainText(data.headline, 54)}
                </h3>
              </div>
            </div>

            {/* Center Score + Flanking Club Crests */}
            <div className="relative px-4 sm:px-8 py-5 sm:py-7 grid grid-cols-[1fr_auto_1fr] items-center gap-3 sm:gap-6 border-b border-[#00e5ff]/25">
              <div className="flex flex-col items-center justify-center relative">
                <div
                  aria-hidden="true"
                  className="absolute w-24 h-24 sm:w-32 sm:h-32 rounded-full blur-2xl opacity-30 pointer-events-none"
                  style={{ backgroundColor: data.homeClub?.primaryColor ?? data.primaryColor }}
                />
                <div className="relative drop-shadow-[0_6px_18px_rgba(0,0,0,0.65)]">
                  {data.homeClub ? (
                    <ClubCrest
                      club={data.homeClub}
                      licenseMode={effectiveLicenseMode}
                      size={88}
                    />
                  ) : (
                    <ZephyrManagerShieldSvg size={74} showWordmark={false} />
                  )}
                </div>
              </div>

              <div className="text-center px-1 sm:px-4">
                {metrics.isTwoSideScore ? (
                  <div className="font-display font-black text-4xl sm:text-6xl md:text-7xl tracking-tight tabular-nums leading-none flex items-center justify-center gap-3 sm:gap-5">
                    <span className="text-white drop-shadow-[0_0_18px_rgba(255,255,255,0.28)]">
                      {metrics.leftScore}
                    </span>
                    <span className="text-[#00e5ff] drop-shadow-[0_0_18px_rgba(0,229,255,0.75)]">
                      -
                    </span>
                    <span className="text-white drop-shadow-[0_0_18px_rgba(255,255,255,0.28)]">
                      {metrics.rightScore}
                    </span>
                  </div>
                ) : (
                  <div className="font-display font-black text-2xl sm:text-4xl text-white tracking-tight tabular-nums drop-shadow-[0_0_16px_rgba(0,229,255,0.45)]">
                    {sanitizePlainText(data.scoreOrStat, 28)}
                  </div>
                )}
              </div>

              <div className="flex flex-col items-center justify-center relative">
                <div
                  aria-hidden="true"
                  className="absolute w-24 h-24 sm:w-32 sm:h-32 rounded-full blur-2xl opacity-30 pointer-events-none"
                  style={{
                    backgroundColor: data.awayClub?.primaryColor ?? data.secondaryColor,
                  }}
                />
                <div className="relative drop-shadow-[0_6px_18px_rgba(0,0,0,0.65)]">
                  {data.awayClub ? (
                    <ClubCrest
                      club={data.awayClub}
                      licenseMode={effectiveLicenseMode}
                      size={88}
                    />
                  ) : data.homeClub ? (
                    <ClubKitSvg club={data.homeClub} size={84} />
                  ) : (
                    <ZephyrManagerShieldSvg size={74} showWordmark={false} />
                  )}
                </div>
              </div>
            </div>

            {/* Stats Strip Panel */}
            <div className="px-4 sm:px-6 py-2.5 sm:py-3 border-b border-[#00e5ff]/25 bg-[#041022]/60 flex flex-wrap items-center justify-center gap-x-5 gap-y-1.5 text-xs sm:text-sm font-semibold text-slate-100">
              {metrics.xgText && metrics.possessionText ? (
                <>
                  <div className="inline-flex items-center gap-2 tabular-nums">
                    <BarChart3 className="w-4 h-4 text-[#00e5ff] shrink-0" />
                    <span>{metrics.xgText}</span>
                  </div>
                  <span aria-hidden="true" className="text-slate-600 hidden sm:inline">
                    |
                  </span>
                  <div className="inline-flex items-center gap-2 tabular-nums">
                    <span
                      aria-hidden="true"
                      className="w-3.5 h-3.5 rounded-full bg-white border-2 border-[#080d11] ring-1 ring-[#00e5ff]/70 inline-block shrink-0"
                    />
                    <span>{metrics.possessionText}</span>
                  </div>
                </>
              ) : (
                <div className="inline-flex items-center gap-2 text-center">
                  <BarChart3 className="w-4 h-4 text-[#00e5ff] shrink-0" />
                  <span>{sanitizePlainText(data.subheadline, 72)}</span>
                </div>
              )}
            </div>

            {/* Footer: Left Metadata + Bottom-Right Corner Share Trigger */}
            <div className="flex flex-col sm:flex-row sm:items-stretch justify-between gap-2 sm:gap-4">
              <div className="px-4 sm:px-6 py-3 sm:py-4 space-y-1.5 text-xs sm:text-sm">
                <div className="flex items-center gap-2 text-slate-200">
                  <Coins className="w-4 h-4 text-[#facc15] shrink-0" />
                  <span className="tabular-nums">{metrics.revenueText}</span>
                </div>
                <div className="flex items-center gap-2 text-slate-100 font-semibold">
                  <User className="w-4 h-4 text-slate-300 shrink-0" />
                  <span>
                    {tr ? 'Teknik Direktör: ' : 'Manager: '}
                    {sanitizePlainText(data.managerName, 36)}
                  </span>
                </div>
              </div>

              <button
                type="button"
                data-testid="share-report-corner-btn"
                disabled={busy}
                onClick={() => void handleShareImageOnly()}
                className="min-h-[56px] px-5 sm:px-7 py-3 border-t sm:border-t-0 sm:border-l border-[#00e5ff]/55 bg-gradient-to-br from-[#072a45]/95 to-[#041428]/95 hover:from-[#0a3c61] hover:to-[#071f3b] text-left flex items-center gap-3.5 transition-colors cursor-pointer disabled:opacity-60 shrink-0"
              >
                <Share2 className="w-6 h-6 text-[#00e5ff] shrink-0" />
                <div>
                  <div className="font-display font-extrabold text-xs sm:text-sm tracking-wide text-white leading-tight">
                    {tr ? 'MAÇ RAPORUNU PAYLAŞ' : 'SHARE MATCH REPORT'}
                  </div>
                  <div className="text-[10px] sm:text-[11px] font-semibold tracking-wider text-[#7dd3fc] leading-tight mt-0.5">
                    {tr ? 'SONUÇ KARTINI DIŞA AKTAR' : 'EXPORT RESULT CARD'}
                  </div>
                </div>
              </button>
            </div>
          </div>
        </div>

        {/* Independent Action Controls Below Card */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pt-1">
          <div className="text-xs text-[#00e5ff] min-h-[18px] break-words">
            {statusMsg ??
              (tr
                ? 'Paylaşım işleminde yalnızca yüksek çözünürlüklü PNG görseli aktarılır.'
                : 'Sharing exports the high-resolution PNG card image only.')}
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              disabled={busy}
              onClick={() => void handleShareImageOnly()}
              className="min-h-[42px] px-4 py-2 rounded-xl bg-[#00e5ff] hover:bg-[#38bdf8] text-[#040a14] font-display font-bold text-xs sm:text-sm inline-flex items-center gap-2 cursor-pointer disabled:opacity-60"
            >
              <Share2 className="w-4 h-4 shrink-0" />
              <span>{tr ? 'Görseli Paylaş (PNG)' : 'Share Image (PNG)'}</span>
            </button>

            <button
              type="button"
              disabled={busy}
              onClick={() => void handleDownloadPngOnly()}
              className="min-h-[42px] px-4 py-2 rounded-xl bg-[#0b192c] border border-[#00e5ff]/40 hover:border-[#00e5ff] text-slate-100 font-display font-bold text-xs sm:text-sm inline-flex items-center gap-2 cursor-pointer disabled:opacity-60"
            >
              <Download className="w-4 h-4 text-[#00e5ff] shrink-0" />
              <span>{tr ? 'PNG İndir' : 'Download PNG'}</span>
            </button>

            <button
              type="button"
              onClick={() => void handleCopyCaptionIndependent()}
              className="min-h-[42px] px-3.5 py-2 rounded-xl bg-[#091322] border border-white/15 hover:border-white/35 text-slate-300 hover:text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              {copiedCaption ? (
                <Check className="w-3.5 h-3.5 text-[#b7ff4a] shrink-0" />
              ) : (
                <Copy className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              )}
              <span>
                {copiedCaption
                  ? tr
                    ? 'Özet Kopyalandı'
                    : 'Copied'
                  : tr
                  ? 'Metni Kopyala'
                  : 'Copy Text'}
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
