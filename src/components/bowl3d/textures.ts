import * as THREE from 'three';
import type {
  EngravingColor,
  EngravingPosition,
  ImageBlendMode,
} from '../../types';

function seededRandom(seed: number): () => number {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

/** Generates fibrous reclaimed coconut shell exterior albedo + bump maps */
export function createCoconutExteriorTextures(maxAnisotropy: number): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
} {
  const w = 1024;
  const h = 512;
  const rand = seededRandom(42);

  const albedoCanvas = document.createElement('canvas');
  albedoCanvas.width = w;
  albedoCanvas.height = h;
  const actx = albedoCanvas.getContext('2d')!;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = w;
  bumpCanvas.height = h;
  const bctx = bumpCanvas.getContext('2d')!;

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = w;
  roughCanvas.height = h;
  const rctx = roughCanvas.getContext('2d')!;

  // Rich roasted coconut shell base gradient (darker toward base, warmer toward rim)
  const baseGrad = actx.createLinearGradient(0, 0, 0, h);
  baseGrad.addColorStop(0, '#5B3A24');
  baseGrad.addColorStop(0.28, '#4D2F1C');
  baseGrad.addColorStop(0.68, '#3B2314');
  baseGrad.addColorStop(1, '#28170D');
  actx.fillStyle = baseGrad;
  actx.fillRect(0, 0, w, h);

  bctx.fillStyle = '#808080';
  bctx.fillRect(0, 0, w, h);

  // Mid satin oil roughness (~0.55-0.78)
  rctx.fillStyle = '#9E9E9E';
  rctx.fillRect(0, 0, w, h);

  // Organic mottled tones
  for (let i = 0; i < 420; i++) {
    const x = rand() * w;
    const y = rand() * h;
    const rx = 20 + rand() * 90;
    const ry = 8 + rand() * 28;
    const dark = rand() > 0.45;
    actx.fillStyle = dark
      ? `rgba(28, 15, 7, ${0.06 + rand() * 0.14})`
      : `rgba(128, 86, 52, ${0.05 + rand() * 0.12})`;
    actx.beginPath();
    actx.ellipse(x, y, rx, ry, (rand() - 0.5) * 0.35, 0, Math.PI * 2);
    actx.fill();

    rctx.fillStyle = dark
      ? `rgba(195, 195, 195, ${0.15 + rand() * 0.2})`
      : `rgba(105, 105, 105, ${0.12 + rand() * 0.18})`;
    rctx.beginPath();
    rctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    rctx.fill();
  }

  // Signature horizontal/curved coconut shell fibers
  for (let i = 0; i < 1400; i++) {
    const x = rand() * w;
    const y = rand() * h;
    const len = 30 + rand() * 140;
    const thick = 0.7 + rand() * 2.1;
    const warm = rand() > 0.52;
    const bend = (rand() - 0.5) * 14;

    actx.strokeStyle = warm
      ? `rgba(148, 102, 62, ${0.12 + rand() * 0.22})`
      : `rgba(26, 14, 7, ${0.18 + rand() * 0.26})`;
    actx.lineWidth = thick;
    actx.beginPath();
    actx.moveTo(x, y);
    actx.quadraticCurveTo(x + len * 0.5, y + bend, x + len, y + (rand() - 0.5) * 6);
    actx.stroke();

    bctx.strokeStyle = warm ? 'rgba(215, 215, 215, 0.25)' : 'rgba(45, 45, 45, 0.3)';
    bctx.lineWidth = thick;
    bctx.beginPath();
    bctx.moveTo(x, y);
    bctx.quadraticCurveTo(x + len * 0.5, y + bend, x + len, y + (rand() - 0.5) * 6);
    bctx.stroke();
  }

  const map = new THREE.CanvasTexture(albedoCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.ClampToEdgeWrapping;
  map.anisotropy = maxAnisotropy;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.ClampToEdgeWrapping;
  bumpMap.anisotropy = maxAnisotropy;

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.wrapS = THREE.RepeatWrapping;
  roughnessMap.wrapT = THREE.ClampToEdgeWrapping;
  roughnessMap.anisotropy = maxAnisotropy;

  return { map, bumpMap, roughnessMap };
}

/** Smooth sanded warm wood-grain interior texture */
export function createCoconutInteriorTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 512;
  const rand = seededRandom(108);
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createRadialGradient(
    size * 0.48,
    size * 0.46,
    size * 0.04,
    size * 0.5,
    size * 0.5,
    size * 0.55
  );
  grad.addColorStop(0, '#9E6E46');
  grad.addColorStop(0.55, '#764B2C');
  grad.addColorStop(1, '#4C2E1B');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  // Subtle concentric rings
  for (let i = 0; i < 65; i++) {
    const r = (i / 65) * size * 0.56 + rand() * 3;
    ctx.strokeStyle =
      i % 2 === 0
        ? `rgba(42, 22, 10, ${0.06 + rand() * 0.1})`
        : `rgba(182, 134, 88, ${0.05 + rand() * 0.08})`;
    ctx.lineWidth = 1 + rand() * 2;
    ctx.beginPath();
    ctx.ellipse(
      size / 2 + (rand() - 0.5) * 8,
      size / 2 + (rand() - 0.5) * 8,
      r,
      r * (0.94 + rand() * 0.08),
      rand() * Math.PI,
      0,
      Math.PI * 2
    );
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

/** Light warm cross-section coconut rim texture */
export function createRimTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 64;
  const ctx = canvas.getContext('2d')!;
  const rand = seededRandom(77);

  ctx.fillStyle = '#9D714A';
  ctx.fillRect(0, 0, 512, 64);

  for (let i = 0; i < 220; i++) {
    const x = rand() * 512;
    const y = rand() * 64;
    ctx.fillStyle =
      rand() > 0.48
        ? `rgba(218, 178, 132, ${0.15 + rand() * 0.25})`
        : `rgba(68, 40, 22, ${0.18 + rand() * 0.28})`;
    ctx.fillRect(x, y, 8 + rand() * 34, 1 + rand() * 3);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

/** Soft radial contact shadow decal beneath the bowl base */
export function createContactShadowTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createRadialGradient(
    size / 2,
    size / 2,
    size * 0.08,
    size / 2,
    size / 2,
    size * 0.49
  );
  grad.addColorStop(0, 'rgba(20, 12, 6, 0.62)');
  grad.addColorStop(0.45, 'rgba(28, 16, 8, 0.34)');
  grad.addColorStop(0.75, 'rgba(28, 16, 8, 0.1)');
  grad.addColorStop(1, 'rgba(28, 16, 8, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  return new THREE.CanvasTexture(canvas);
}

/** Renders the circular glossy interior art/logo inlay for the inner cavity of the bowl */
export function drawInsideLogoCanvas(
  canvas: HTMLCanvasElement,
  image: HTMLImageElement | null,
  options: {
    offset: { x: number; y: number };
    scale: number;
    rotation: number;
    opacity: number;
    blendMode: ImageBlendMode;
  }
) {
  const size = 1024;
  if (canvas.width !== size || canvas.height !== size) {
    canvas.width = size;
    canvas.height = size;
  }
  const ctx = canvas.getContext('2d')!;
  const cx = size / 2;
  const cy = size / 2;
  const r = size * 0.48;

  ctx.clearRect(0, 0, size, size);

  if (!image) {
    // Transparent when no image so natural sanded coconut wood shows through
    return;
  }

  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.clip();

  // Warm deep lacquer base in source-over mode for vivid image clarity
  if (options.blendMode === 'source-over') {
    const base = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
    base.addColorStop(0, '#1B1410');
    base.addColorStop(1, '#0F0A07');
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, size, size);
  }

  const minFit = Math.max(
    (r * 2) / Math.max(image.naturalWidth, 1),
    (r * 2) / Math.max(image.naturalHeight, 1)
  );
  const dw = image.naturalWidth * minFit * options.scale;
  const dh = image.naturalHeight * minFit * options.scale;

  // Map logical 2D offset (-160..160) smoothly into 1024 canvas radius
  const ox = (options.offset.x / 208) * r;
  const oy = (options.offset.y / 208) * r;

  ctx.save();
  ctx.translate(cx + ox, cy + oy);
  ctx.rotate((options.rotation * Math.PI) / 180);
  ctx.globalAlpha = options.opacity;
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(image, -dw / 2, -dh / 2, dw, dh);
  ctx.restore();

  // Gentle rim depth + crisp specular crescent for glossy lacquer feel
  if (options.blendMode === 'source-over') {
    const rimShade = ctx.createRadialGradient(cx, cy, r * 0.72, cx, cy, r);
    rimShade.addColorStop(0, 'rgba(0,0,0,0)');
    rimShade.addColorStop(0.75, 'rgba(18,12,8,0.12)');
    rimShade.addColorStop(1, 'rgba(16,10,5,0.42)');
    ctx.fillStyle = rimShade;
    ctx.fillRect(0, 0, size, size);

    ctx.beginPath();
    ctx.arc(cx, cy, r * 0.62, Math.PI * 0.56, Math.PI * 1.0);
    ctx.strokeStyle = 'rgba(255,255,255,0.2)';
    ctx.lineWidth = 22;
    ctx.lineCap = 'round';
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(cx, cy, r - 4, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(24, 14, 8, 0.45)';
    ctx.lineWidth = 8;
    ctx.stroke();
  }

  ctx.restore();
}

/** Renders the circular logo badge applied to the OUTER side wall of the bowl */
export function drawSideLogoCanvas(
  canvas: HTMLCanvasElement,
  image: HTMLImageElement | null,
  options: {
    offset: { x: number; y: number };
    scale: number;
    rotation: number;
    opacity: number;
    blendMode: ImageBlendMode;
  }
) {
  const size = 512;
  if (canvas.width !== size || canvas.height !== size) {
    canvas.width = size;
    canvas.height = size;
  }
  const ctx = canvas.getContext('2d')!;
  const cx = size / 2;
  const cy = size / 2;
  const r = size * 0.44;

  ctx.clearRect(0, 0, size, size);
  if (!image) return;

  // Soft outer rim shadow & subtle cream/gold halo ring for readability on dark shell
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r + 6, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(244, 224, 186, 0.22)';
  ctx.fill();

  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.clip();

  if (options.blendMode === 'source-over') {
    ctx.fillStyle = '#F9F5F0';
    ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
  }

  const minFit = Math.max(
    (r * 2) / Math.max(image.naturalWidth, 1),
    (r * 2) / Math.max(image.naturalHeight, 1)
  );
  const dw = image.naturalWidth * minFit * options.scale;
  const dh = image.naturalHeight * minFit * options.scale;

  const ox = (options.offset.x / 208) * r;
  const oy = (options.offset.y / 208) * r;

  ctx.save();
  ctx.translate(cx + ox, cy + oy);
  ctx.rotate((options.rotation * Math.PI) / 180);
  ctx.globalAlpha = options.opacity;
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(image, -dw / 2, -dh / 2, dw, dh);
  ctx.restore();

  ctx.restore();

  // Crisp metallic gold/cream outer border ring
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.strokeStyle =
    options.blendMode === 'source-over'
      ? 'rgba(232, 200, 134, 0.9)'
      : 'rgba(245, 224, 186, 0.55)';
  ctx.lineWidth = 6;
  ctx.stroke();
}

/** Renders the fixed Gáo Xanh brand emblem cropped cleanly to a circular badge beside the front text */
export function drawBrandLogoBadgeCanvas(
  canvas: HTMLCanvasElement,
  image: HTMLImageElement | null
) {
  const size = 512;
  if (canvas.width !== size || canvas.height !== size) {
    canvas.width = size;
    canvas.height = size;
  }
  const ctx = canvas.getContext('2d')!;
  const cx = size / 2;
  const cy = size / 2;
  const r = size * 0.44;

  ctx.clearRect(0, 0, size, size);
  if (!image) return;

  // Soft outer halo so badge pops cleanly on dark roasted coconut shell
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r + 9, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(249, 240, 222, 0.92)';
  ctx.fill();

  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.clip();

  ctx.fillStyle = '#12331E';
  ctx.fillRect(cx - r, cy - r, r * 2, r * 2);

  // Crop cream square margins of logo_123_12682af9.png tightly to its green circular emblem
  const minFit = Math.max(
    (r * 2) / Math.max(image.naturalWidth, 1),
    (r * 2) / Math.max(image.naturalHeight, 1)
  );
  const scale = 1.4;
  const dw = image.naturalWidth * minFit * scale;
  const dh = image.naturalHeight * minFit * scale;
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(image, cx - dw / 2, cy - dh / 2, dw, dh);
  ctx.restore();

  // Crisp gold rim border matching brand aesthetic
  ctx.beginPath();
  ctx.arc(cx, cy, r + 9, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(214, 174, 96, 0.92)';
  ctx.lineWidth = 4;
  ctx.stroke();
}

/** Renders the laser engraving text (+ optional Gáo Xanh brand logo right beside it) onto the curved front wall canvas */
export function drawFrontEngravingCanvas(
  canvas: HTMLCanvasElement,
  text: string,
  options: {
    fontFamily: string;
    fontWeight: string;
    fontSize: number;
    position: EngravingPosition;
    colorMode: EngravingColor;
    offsetY?: number;
    brandLogoImage?: HTMLImageElement | null;
    showBrandLogo?: boolean;
    brandLogoSide?: 'right' | 'left';
  }
) {
  const w = 1024;
  const h = 512;
  if (canvas.width !== w || canvas.height !== h) {
    canvas.width = w;
    canvas.height = h;
  }
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, w, h);

  const trimmed = text.trim();
  const hasBadge = !!options.showBrandLogo && !!options.brandLogoImage;
  const badgeSide = options.brandLogoSide || 'right';
  if (!trimmed && !hasBadge) return;

  // Vertical position on the front exterior wall patch + continuous drag offset
  let y = h * 0.44;
  if (options.position === 'rim-top') y = h * 0.24;
  if (options.position === 'rim-bottom') y = h * 0.66;
  y = Math.max(h * 0.16, Math.min(h * 0.82, y + (options.offsetY ?? 0) * 1.6));

  // Map UI font size (16..44) onto crisp 1024×512 front wall UV patch
  const px = Math.round(options.fontSize * 2.95);
  ctx.font = `${options.fontWeight} ${px}px ${options.fontFamily}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  const logoR = 54;
  const gap = 30;
  const maxTextW = hasBadge ? w * 0.66 : w * 0.88;
  const rawTextW = trimmed ? Math.min(maxTextW, ctx.measureText(trimmed).width) : 0;

  // Compute balanced horizontal centers so text + logo sit cleanly centered together
  const totalGroupW =
    trimmed && hasBadge
      ? rawTextW + gap + logoR * 2
      : trimmed
        ? rawTextW
        : logoR * 2;
  const groupLeft = (w - totalGroupW) / 2;

  const textCenterX = hasBadge
    ? badgeSide === 'right'
      ? groupLeft + rawTextW / 2
      : groupLeft + logoR * 2 + gap + rawTextW / 2
    : w / 2;

  const logoCenterX = trimmed
    ? badgeSide === 'right'
      ? groupLeft + rawTextW + gap + logoR
      : groupLeft + logoR
    : w / 2;

  // 1. Draw engraved text
  if (trimmed) {
    if (options.colorMode === 'gold') {
      ctx.fillStyle = 'rgba(18, 8, 2, 0.92)';
      ctx.fillText(trimmed, textCenterX, y + 5, maxTextW);
      ctx.fillStyle = 'rgba(255, 240, 210, 0.35)';
      ctx.fillText(trimmed, textCenterX, y - 2, maxTextW);

      const goldGrad = ctx.createLinearGradient(0, y - px * 0.55, 0, y + px * 0.55);
      goldGrad.addColorStop(0, '#FFF1CF');
      goldGrad.addColorStop(0.5, '#F2D29B');
      goldGrad.addColorStop(1, '#CFA362');
      ctx.fillStyle = goldGrad;
      ctx.fillText(trimmed, textCenterX, y, maxTextW);

      const lineW = Math.min(160, rawTextW * 0.36);
      const lineY = y + px * 0.68;
      ctx.strokeStyle = 'rgba(242, 210, 155, 0.75)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(textCenterX - lineW, lineY);
      ctx.lineTo(textCenterX - 12, lineY);
      ctx.moveTo(textCenterX + 12, lineY);
      ctx.lineTo(textCenterX + lineW, lineY);
      ctx.stroke();

      ctx.fillStyle = '#F2D29B';
      ctx.beginPath();
      ctx.arc(textCenterX, lineY, 4, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = 'rgba(235, 192, 142, 0.45)';
      ctx.fillText(trimmed, textCenterX, y + 3, maxTextW);
      ctx.fillStyle = '#180B04';
      ctx.fillText(trimmed, textCenterX, y, maxTextW);
      ctx.strokeStyle = 'rgba(20, 10, 4, 0.5)';
      ctx.lineWidth = 2;
      ctx.strokeText(trimmed, textCenterX, y, maxTextW);
    }
  }

  // 2. Draw circular Gáo Xanh brand emblem right beside the text
  if (hasBadge && options.brandLogoImage) {
    const img = options.brandLogoImage;
    ctx.save();
    ctx.translate(logoCenterX, y);

    // Cream halo ring for crisp legibility on dark roasted coconut shell
    ctx.beginPath();
    ctx.arc(0, 0, logoR + 6, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(249, 240, 222, 0.94)';
    ctx.fill();

    ctx.beginPath();
    ctx.arc(0, 0, logoR, 0, Math.PI * 2);
    ctx.clip();

    ctx.fillStyle = '#12331E';
    ctx.fillRect(-logoR, -logoR, logoR * 2, logoR * 2);

    const minFit = Math.max(
      (logoR * 2) / Math.max(img.naturalWidth, 1),
      (logoR * 2) / Math.max(img.naturalHeight, 1)
    );
    const dw = img.naturalWidth * minFit * 1.4;
    const dh = img.naturalHeight * minFit * 1.4;
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, -dw / 2, -dh / 2, dw, dh);
    ctx.restore();

    ctx.save();
    ctx.translate(logoCenterX, y);
    ctx.beginPath();
    ctx.arc(0, 0, logoR + 6, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(214, 174, 96, 0.92)';
    ctx.lineWidth = 3.5;
    ctx.stroke();
    ctx.restore();
  }
}
