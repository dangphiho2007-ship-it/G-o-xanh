import type {
  EngravingColor,
  EngravingPosition,
  ImageBlendMode,
} from '../../types';

export interface Front2DOptions {
  logicalSize: number;
  visualScale: number;
  diameterCm: number;
  radiusCm: number;
  isDark: boolean;
  showGuide: boolean;
  caliperLabel: string;
  userImage: HTMLImageElement | null;
  hasCustomImage: boolean;
  brandLogoImage: HTMLImageElement | null;
  showBrandLogo: boolean;
  brandLogoSide: 'right' | 'left';
  imgOffset: { x: number; y: number };
  imgScale: number;
  imgRotation: number;
  imgOpacity: number;
  blendMode: ImageBlendMode;
  engravingText: string;
  engravingFontFamily: string;
  engravingFontWeight: string;
  engravingFontSize: number;
  engravingPosition: EngravingPosition;
  engravingColor: EngravingColor;
  engravingOffsetY?: number;
  hintLabel: string;
}

/**
 * Draws a crisp 2D front elevation of the coconut bowl:
 * - Front exterior wall: laser-engraved text + Gáo Xanh brand logo right beside it
 * - Rim opening peek: preview of customer's printed artwork inside the bowl cavity
 */
export function drawFront2DBowl(ctx: CanvasRenderingContext2D, opts: Front2DOptions) {
  const S = opts.logicalSize;
  const cx = S / 2;
  const scale = opts.visualScale;

  // 1. Studio background matching theme
  const bg = ctx.createRadialGradient(cx - 30, S * 0.36, 40, cx, S * 0.5, S * 0.72);
  if (opts.isDark) {
    bg.addColorStop(0, '#271E17');
    bg.addColorStop(0.65, '#1D1611');
    bg.addColorStop(1, '#140F0B');
  } else {
    bg.addColorStop(0, '#FAF6F1');
    bg.addColorStop(0.65, '#F2EBE1');
    bg.addColorStop(1, '#E7DCCB');
  }
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, S, S);

  // Bowl dimensions in 600x600 space
  const rimHalfW = 212 * scale;
  const rimY = S * 0.37 - (scale - 0.89) * 18;
  const bowlH = 198 * scale;
  const baseHalfW = 86 * scale;
  const baseY = rimY + bowlH;
  const rimRy = 36 * scale;

  // 2. Ground shadow beneath foot ring
  ctx.save();
  const shGrad = ctx.createRadialGradient(cx, baseY + 12, 12, cx, baseY + 12, rimHalfW * 0.96);
  shGrad.addColorStop(0, opts.isDark ? 'rgba(0,0,0,0.68)' : 'rgba(46,30,20,0.34)');
  shGrad.addColorStop(0.55, opts.isDark ? 'rgba(0,0,0,0.28)' : 'rgba(46,30,20,0.12)');
  shGrad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = shGrad;
  ctx.beginPath();
  ctx.ellipse(cx, baseY + 12, rimHalfW * 0.95, 22 * scale, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // 3. Foot base collar
  ctx.save();
  const footGrad = ctx.createLinearGradient(cx - baseHalfW, 0, cx + baseHalfW, 0);
  footGrad.addColorStop(0, '#2A180D');
  footGrad.addColorStop(0.45, '#4A2E1B');
  footGrad.addColorStop(1, '#24140B');
  ctx.fillStyle = footGrad;
  ctx.beginPath();
  ctx.roundRect(cx - baseHalfW, baseY - 10 * scale, baseHalfW * 2, 18 * scale, 5);
  ctx.fill();
  ctx.restore();

  // 4. Outer coconut bowl body path
  const defineOuterPath = () => {
    ctx.beginPath();
    ctx.moveTo(cx - rimHalfW, rimY);
    ctx.bezierCurveTo(
      cx - rimHalfW * 1.02,
      rimY + bowlH * 0.52,
      cx - baseHalfW * 1.55,
      baseY - 18 * scale,
      cx - baseHalfW,
      baseY - 4 * scale
    );
    ctx.lineTo(cx + baseHalfW, baseY - 4 * scale);
    ctx.bezierCurveTo(
      cx + baseHalfW * 1.55,
      baseY - 18 * scale,
      cx + rimHalfW * 1.02,
      rimY + bowlH * 0.52,
      cx + rimHalfW,
      rimY
    );
    ctx.closePath();
  };

  ctx.save();
  defineOuterPath();
  const shellGrad = ctx.createLinearGradient(cx - rimHalfW, rimY, cx + rimHalfW, baseY);
  shellGrad.addColorStop(0, '#3C2314');
  shellGrad.addColorStop(0.28, '#5E3B23');
  shellGrad.addColorStop(0.55, '#4C2E1B');
  shellGrad.addColorStop(0.84, '#341E11');
  shellGrad.addColorStop(1, '#26150B');
  ctx.fillStyle = shellGrad;
  ctx.fill();

  // Natural coconut shell striations
  ctx.clip();
  for (let i = 0; i < 95; i++) {
    const yy = rimY + ((i * 19.3) % bowlH);
    const xx = cx - rimHalfW + ((i * 53.7) % (rimHalfW * 2));
    ctx.strokeStyle =
      i % 2 === 0 ? 'rgba(176, 128, 82, 0.12)' : 'rgba(20, 10, 4, 0.22)';
    ctx.lineWidth = 1.2 + (i % 3) * 0.5;
    ctx.beginPath();
    ctx.moveTo(xx - 26, yy);
    ctx.quadraticCurveTo(xx, yy + Math.sin(i) * 5, xx + 34, yy + (i % 5) - 2);
    ctx.stroke();
  }

  // Soft studio highlight on upper-left belly
  const bodyGlow = ctx.createRadialGradient(
    cx - rimHalfW * 0.34,
    rimY + bowlH * 0.36,
    12,
    cx - rimHalfW * 0.28,
    rimY + bowlH * 0.4,
    rimHalfW * 0.85
  );
  bodyGlow.addColorStop(0, 'rgba(255, 224, 186, 0.22)');
  bodyGlow.addColorStop(1, 'rgba(255, 224, 186, 0)');
  ctx.fillStyle = bodyGlow;
  ctx.fillRect(cx - rimHalfW, rimY, rimHalfW * 2, bowlH);

  // Shared vertical anchor for front engraving + brand logo right beside it
  let baseTextY = rimY + bowlH * 0.48;
  if (opts.engravingPosition === 'rim-top') baseTextY = rimY + bowlH * 0.3;
  if (opts.engravingPosition === 'rim-bottom') baseTextY = rimY + bowlH * 0.66;
  const textY = Math.max(
    rimY + rimRy + 16 * scale,
    Math.min(baseY - 22 * scale, baseTextY + (opts.engravingOffsetY ?? 0) * 0.85 * scale)
  );

  // 5. Front laser engraving text
  const trimmed = opts.engravingText.trim();
  const hasBadge = opts.showBrandLogo && !!opts.brandLogoImage;
  const logoR = 29 * scale;
  const textShiftX = hasBadge
    ? opts.brandLogoSide === 'right'
      ? -34 * scale
      : 34 * scale
    : 0;
  const textCenterX = cx + textShiftX;
  const maxW = hasBadge ? rimHalfW * 1.12 : rimHalfW * 1.5;

  if (trimmed) {
    const fontPx = Math.round(opts.engravingFontSize * scale * 1.0);
    ctx.font = `${opts.engravingFontWeight} ${fontPx}px ${opts.engravingFontFamily}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    if (opts.engravingColor === 'gold') {
      ctx.fillStyle = 'rgba(16, 8, 2, 0.9)';
      ctx.fillText(trimmed, textCenterX, textY + 2, maxW);
      const g = ctx.createLinearGradient(0, textY - fontPx * 0.5, 0, textY + fontPx * 0.5);
      g.addColorStop(0, '#FFF1CF');
      g.addColorStop(0.55, '#F2D29B');
      g.addColorStop(1, '#CFA362');
      ctx.fillStyle = g;
      ctx.fillText(trimmed, textCenterX, textY, maxW);

      const lineW = Math.min(54 * scale, ctx.measureText(trimmed).width * 0.36);
      const lineY = textY + fontPx * 0.66;
      ctx.strokeStyle = 'rgba(242, 210, 155, 0.72)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(textCenterX - lineW, lineY);
      ctx.lineTo(textCenterX - 6, lineY);
      ctx.moveTo(textCenterX + 6, lineY);
      ctx.lineTo(textCenterX + lineW, lineY);
      ctx.stroke();
      ctx.fillStyle = '#F2D29B';
      ctx.beginPath();
      ctx.arc(textCenterX, lineY, 2, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = 'rgba(235, 192, 142, 0.42)';
      ctx.fillText(trimmed, textCenterX, textY + 1.5, maxW);
      ctx.fillStyle = '#180B04';
      ctx.fillText(trimmed, textCenterX, textY, maxW);
    }
  }

  // 6. Fixed Gáo Xanh brand logo sitting RIGHT BESIDE the engraved text on the front wall
  if (hasBadge && opts.brandLogoImage) {
    const measuredW = trimmed
      ? Math.min(
          maxW,
          ctx.measureText(trimmed).width
        )
      : 0;
    const desiredOffset = trimmed
      ? Math.min(rimHalfW * 0.62, measuredW / 2 + logoR + 14 * scale)
      : 0;
    const lx =
      opts.brandLogoSide === 'right'
        ? textCenterX + desiredOffset
        : textCenterX - desiredOffset;

    ctx.save();
    ctx.translate(lx, textY);

    // Cream halo ring for crisp legibility on dark coconut shell
    ctx.beginPath();
    ctx.arc(0, 0, logoR + 3, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(249, 240, 222, 0.94)';
    ctx.fill();

    ctx.beginPath();
    ctx.arc(0, 0, logoR, 0, Math.PI * 2);
    ctx.clip();

    ctx.fillStyle = '#12331E';
    ctx.fillRect(-logoR, -logoR, logoR * 2, logoR * 2);

    const minFit = Math.max(
      (logoR * 2) / Math.max(opts.brandLogoImage.naturalWidth, 1),
      (logoR * 2) / Math.max(opts.brandLogoImage.naturalHeight, 1)
    );
    const dw = opts.brandLogoImage.naturalWidth * minFit * 1.4;
    const dh = opts.brandLogoImage.naturalHeight * minFit * 1.4;
    ctx.drawImage(opts.brandLogoImage, -dw / 2, -dh / 2, dw, dh);
    ctx.restore();

    ctx.save();
    ctx.translate(lx, textY);
    ctx.beginPath();
    ctx.arc(0, 0, logoR + 3, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(214, 174, 96, 0.92)';
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.restore();
  }

  ctx.restore(); // end outer bowl clip

  // 7. Rim opening ellipse with subtle peek of customer's printed image inside the bowl cavity
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(cx, rimY, rimHalfW, rimRy, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#9E714B';
  ctx.fill();

  const innerRimRx = rimHalfW - 11 * scale;
  const innerRimRy = rimRy - 6 * scale;
  ctx.beginPath();
  ctx.ellipse(cx, rimY + 1, innerRimRx, innerRimRy, 0, 0, Math.PI * 2);
  const cavGrad = ctx.createLinearGradient(cx, rimY - innerRimRy, cx, rimY + innerRimRy);
  cavGrad.addColorStop(0, '#5A3620');
  cavGrad.addColorStop(0.55, '#8A5B37');
  cavGrad.addColorStop(1, '#4C2E1B');
  ctx.fillStyle = cavGrad;
  ctx.fill();

  if (opts.hasCustomImage && opts.userImage) {
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(cx, rimY + 1, innerRimRx, innerRimRy, 0, 0, Math.PI * 2);
    ctx.clip();
    const peekW = innerRimRx * 1.35 * opts.imgScale;
    const peekH = innerRimRy * 2.2 * opts.imgScale;
    ctx.globalAlpha = 0.9 * opts.imgOpacity;
    ctx.drawImage(
      opts.userImage,
      cx - peekW / 2 + (opts.imgOffset.x / 208) * innerRimRx * 0.4,
      rimY - peekH * 0.42 + (opts.imgOffset.y / 208) * innerRimRy * 0.6,
      peekW,
      peekH
    );
    ctx.restore();
  }
  ctx.restore();

  // 8. Clean caption pill above rim
  ctx.save();
  ctx.font = '600 11px "Plus Jakarta Sans", sans-serif';
  const tw = ctx.measureText(opts.hintLabel).width;
  const py = rimY - rimRy - 26;
  ctx.fillStyle = opts.isDark ? 'rgba(46, 33, 24, 0.92)' : 'rgba(249, 245, 240, 0.94)';
  ctx.strokeStyle = opts.isDark ? 'rgba(230, 215, 195, 0.25)' : 'rgba(74, 50, 34, 0.2)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.roundRect(cx - tw / 2 - 12, py - 12, tw + 24, 24, 12);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = opts.isDark ? '#E6D7C3' : '#4A3222';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(opts.hintLabel, cx, py);
  ctx.restore();

  // 9. Caliper dimension bar beneath foot ring
  if (opts.showGuide) {
    const barY = baseY + 46;
    ctx.save();
    ctx.strokeStyle = opts.isDark ? 'rgba(230,215,195,0.45)' : 'rgba(74, 50, 34, 0.42)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(cx - rimHalfW, barY);
    ctx.lineTo(cx + rimHalfW, barY);
    ctx.moveTo(cx - rimHalfW, barY - 5);
    ctx.lineTo(cx - rimHalfW, barY + 5);
    ctx.moveTo(cx + rimHalfW, barY - 5);
    ctx.lineTo(cx + rimHalfW, barY + 5);
    ctx.stroke();

    const label = opts.caliperLabel;
    ctx.font = '600 11px "Plus Jakarta Sans", sans-serif';
    const lw = ctx.measureText(label).width;
    ctx.fillStyle = opts.isDark ? '#1D1611' : '#F2EBE1';
    ctx.fillRect(cx - lw / 2 - 10, barY - 9, lw + 20, 18);
    ctx.fillStyle = opts.isDark ? '#E6D7C3' : '#4A3222';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, cx, barY);
    ctx.restore();
  }
}
