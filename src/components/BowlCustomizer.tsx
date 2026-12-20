import { Reveal } from './Reveal';
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type DragEvent,
  type PointerEvent as ReactPointerEvent,
} from 'react';
import {
  AlignCenter,
  Box,
  Check,
  Circle,
  Crop,
  ImagePlus,
  Layers,
  Move,
  RotateCcw,
  RotateCw,
  ShoppingBag,
  Sparkles,
  Trash2,
  Type,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { CircularCropModal } from './CircularCropModal';
import { Bowl3DViewer, type Bowl3DViewerHandle } from './bowl3d/Bowl3DViewer';
import { drawFront2DBowl } from './bowl3d/draw2DFront';
import { VerticalBowlSlider } from './bowl3d/VerticalBowlSlider';
import {
  ASSETS,
  BOWL_SIZE_OPTIONS,
  ENGRAVING_FEE,
  ENGRAVING_FONTS,
  ENGRAVING_POSITIONS,
  formatVnd,
  IMAGE_INLAY_FEE,
} from '../data/products';
import type {
  BowlSizeId,
  EngravingColor,
  EngravingFontId,
  EngravingPosition,
  ImageBlendMode,
} from '../types';
import { useCart } from '../context/CartContext';
import { useLanguage } from '../context/LanguageContext';
import { useTheme } from '../context/ThemeContext';

interface BowlCustomizerProps {
  preferredSize?: BowlSizeId | null;
}

type PreviewMode = '3d' | '2d-front' | '2d-top';

const LOGICAL_SIZE = 600;
const MAX_ENGRAVING_CHARS = 36;
const BRAND_LOGO_SRC = '/assets/aistudio/logo_123_12682af9.png';

// Vivid glossy hand-painted lotus lacquer sample artwork (no watermark)
const SAMPLE_LOTUS_LACQUER_SVG = `data:image/svg+xml;utf8,${encodeURIComponent(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600">
  <defs>
    <radialGradient id="lacquerBg" cx="46%" cy="42%" r="60%">
      <stop offset="0%" stop-color="#132533"/>
      <stop offset="62%" stop-color="#0A141D"/>
      <stop offset="100%" stop-color="#060A0F"/>
    </radialGradient>
    <linearGradient id="petalGrad" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#FFFFFF"/>
      <stop offset="55%" stop-color="#FFE0D8"/>
      <stop offset="100%" stop-color="#F25638"/>
    </linearGradient>
    <linearGradient id="leafGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#5EB342"/>
      <stop offset="100%" stop-color="#22662B"/>
    </linearGradient>
  </defs>
  <rect width="600" height="600" fill="url(#lacquerBg)"/>
  <circle cx="300" cy="300" r="268" fill="none" stroke="#8C2F1E" stroke-width="10" opacity="0.45"/>
  <path d="M292,315 C265,375 232,420 198,462" fill="none" stroke="#4CA13F" stroke-width="9" stroke-linecap="round"/>
  <path d="M220,408 C140,425 88,362 96,282 C120,305 142,270 158,285 C172,298 188,268 205,295 C235,335 238,378 220,408 Z" fill="url(#leafGrad)"/>
  <path d="M214,398 C178,365 148,332 122,300 M186,368 L142,358 M168,348 L178,308" fill="none" stroke="#B7F0B2" stroke-width="3" stroke-linecap="round" opacity="0.85"/>
  <path d="M235,442 C185,495 245,540 315,520 C350,510 385,478 368,448 C342,430 282,428 235,442 Z" fill="url(#leafGrad)"/>
  <path d="M242,478 C288,468 326,462 356,456 M288,470 L276,502 M316,466 L312,494" fill="none" stroke="#B7F0B2" stroke-width="2.5" stroke-linecap="round" opacity="0.8"/>
  <path d="M322,395 C382,418 475,392 496,320 C465,330 436,302 418,325 C398,340 362,332 322,395 Z" fill="url(#leafGrad)"/>
  <path d="M336,390 C395,375 438,358 476,332 M386,374 L416,340 M415,365 L442,374" fill="none" stroke="#B7F0B2" stroke-width="3" stroke-linecap="round" opacity="0.85"/>
  <g stroke="#E04628" stroke-width="4" stroke-linejoin="round">
    <path d="M300,192 C270,225 256,272 268,312 C282,298 318,298 332,312 C344,272 330,225 300,192 Z" fill="url(#petalGrad)"/>
    <path d="M225,212 C222,255 242,292 272,316 C276,288 265,248 225,212 Z" fill="url(#petalGrad)"/>
    <path d="M375,212 C378,255 358,292 328,316 C324,288 335,248 375,212 Z" fill="url(#petalGrad)"/>
    <path d="M180,262 C202,302 242,326 278,328 C264,296 232,272 180,262 Z" fill="url(#petalGrad)"/>
    <path d="M420,262 C398,302 358,326 322,328 C336,296 368,272 420,262 Z" fill="url(#petalGrad)"/>
    <path d="M210,320 C248,342 282,340 300,325 C288,298 256,286 210,320 Z" fill="url(#petalGrad)"/>
    <path d="M390,320 C352,342 318,340 300,325 C312,298 344,286 390,320 Z" fill="url(#petalGrad)"/>
    <path d="M300,252 C276,282 274,316 300,338 C326,316 324,282 300,252 Z" fill="url(#petalGrad)"/>
  </g>
  <ellipse cx="300" cy="285" rx="22" ry="12" fill="#F4A236" opacity="0.9"/>
</svg>
`)}`;

/** Fallback procedural bowl wood-grain interior if image asset is unavailable */
function drawFallbackBowl(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  outerR: number,
  innerR: number
) {
  const rimGrad = ctx.createRadialGradient(
    cx - outerR * 0.15,
    cy - outerR * 0.15,
    innerR * 0.9,
    cx,
    cy,
    outerR
  );
  rimGrad.addColorStop(0, '#8A5B39');
  rimGrad.addColorStop(0.55, '#6B452A');
  rimGrad.addColorStop(0.88, '#4A2F1C');
  rimGrad.addColorStop(1, '#311E12');
  ctx.beginPath();
  ctx.arc(cx, cy, outerR, 0, Math.PI * 2);
  ctx.fillStyle = rimGrad;
  ctx.fill();

  const innerGrad = ctx.createRadialGradient(
    cx - innerR * 0.18,
    cy - innerR * 0.18,
    innerR * 0.05,
    cx,
    cy,
    innerR
  );
  innerGrad.addColorStop(0, '#BA8D63');
  innerGrad.addColorStop(0.58, '#8E5E3A');
  innerGrad.addColorStop(1, '#4C2E1B');
  ctx.beginPath();
  ctx.arc(cx, cy, innerR, 0, Math.PI * 2);
  ctx.fillStyle = innerGrad;
  ctx.fill();
}

export function BowlCustomizer({ preferredSize }: BowlCustomizerProps) {
  const { addCustomBowl } = useCart();
  const { lang, t } = useLanguage();
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  const viewer3DRef = useRef<Bowl3DViewerHandle>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const bowlImgRef = useRef<HTMLImageElement | null>(null);
  const userImgRef = useRef<HTMLImageElement | null>(null);
  const brandLogoImgRef = useRef<HTMLImageElement | null>(null);
  const dragStateRef = useRef<{
    active: boolean;
    pointerId: number;
    startX: number;
    startY: number;
    origOffsetX: number;
    origOffsetY: number;
  }>({
    active: false,
    pointerId: -1,
    startX: 0,
    startY: 0,
    origOffsetX: 0,
    origOffsetY: 0,
  });

  // Preview mode: 3D turntable default, plus 2D Front and 2D Top Inside
  const [previewMode, setPreviewMode] = useState<PreviewMode>('3d');

  // Configuration state
  const [sizeId, setSizeId] = useState<BowlSizeId>(preferredSize || 'medium');
  const [bowlImgReady, setBowlImgReady] = useState(false);

  // Uploaded image / artwork state (always printed INSIDE the bowl cavity)
  const [uploadedImageName, setUploadedImageName] = useState<string>('');
  const [hasCustomImage, setHasCustomImage] = useState(false);
  const [imageTick, setImageTick] = useState(0);
  const [imgOffset, setImgOffset] = useState({ x: 0, y: 0 });
  const [imgScale, setImgScale] = useState(1.0);
  const [imgRotation, setImgRotation] = useState(0);
  const [imgOpacity, setImgOpacity] = useState(1.0);
  const [blendMode, setBlendMode] = useState<ImageBlendMode>('source-over');
  const [cropModalOpen, setCropModalOpen] = useState(false);

  // Brand logo + engraving state (always positioned together on the OUTER FRONT wall)
  const [brandLogoTick, setBrandLogoTick] = useState(0);
  const [showBrandLogo, setShowBrandLogo] = useState(true);
  const [brandLogoSide, setBrandLogoSide] = useState<'right' | 'left'>('right');
  const [engravingText, setEngravingText] = useState(t.customizer.defaultEngravingText);
  const [engravingFontId, setEngravingFontId] = useState<EngravingFontId>('script');
  const [engravingFontSize, setEngravingFontSize] = useState(28);
  const [engravingPosition, setEngravingPosition] = useState<EngravingPosition>('center');
  const [engravingColor, setEngravingColor] = useState<EngravingColor>('gold');
  const [engravingOffsetY, setEngravingOffsetY] = useState(0);

  // Side vertical bowl rail controls
  const [elevation3D, setElevation3D] = useState(0.18);
  const [railMode, setRailMode] = useState<'angle' | 'text' | 'logo'>('angle');

  // Interaction & feedback state
  const [isDragging, setIsDragging] = useState(false);
  const [isDropActive, setIsDropActive] = useState(false);
  const [showGuide, setShowGuide] = useState(true);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [justAdded, setJustAdded] = useState(false);
  const [fontsLoadedTick, setFontsLoadedTick] = useState(0);

  // Sync preferred size when user clicks "Customize Similar Bowl" from catalog
  useEffect(() => {
    if (preferredSize && BOWL_SIZE_OPTIONS.some((opt) => opt.id === preferredSize)) {
      setSizeId(preferredSize);
    } else if (preferredSize) {
      setSizeId('medium');
    }
  }, [preferredSize]);

  // Preload overhead coconut bowl photo for 2D top view
  useEffect(() => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.decoding = 'async';
    img.onload = () => {
      bowlImgRef.current = img;
      setBowlImgReady(true);
    };
    img.onerror = () => {
      bowlImgRef.current = null;
      setBowlImgReady(false);
    };
    img.src = ASSETS.overheadBowl;
  }, []);

  // Re-render once Google Fonts finish loading so canvas & 3D engraving use real webfonts
  useEffect(() => {
    if (typeof document === 'undefined' || !('fonts' in document)) return;
    let active = true;
    Promise.all([
      document.fonts.load('700 32px "Dancing Script"'),
      document.fonts.load('700 32px "Cormorant Garamond"'),
      document.fonts.load('600 28px "Plus Jakarta Sans"'),
    ])
      .catch(() => {})
      .finally(() => {
        if (active) setFontsLoadedTick((tick) => tick + 1);
      });
    return () => {
      active = false;
    };
  }, []);

  // Preload fixed Gáo Xanh brand logo (rendered beside front engraved text)
  useEffect(() => {
    let active = true;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      if (!active) return;
      brandLogoImgRef.current = img;
      setBrandLogoTick((v) => v + 1);
    };
    img.src = BRAND_LOGO_SRC;
    return () => {
      active = false;
    };
  }, []);

  // Preload crisp lotus lacquer sample inside the bowl cavity so both artwork & front logo+text appear immediately
  useEffect(() => {
    let active = true;
    const img = new Image();
    img.onload = () => {
      if (!active || userImgRef.current) return;
      userImgRef.current = img;
      setUploadedImageName('Hoa sen sơn mài (mẫu)');
      setHasCustomImage(true);
      setImgScale(1.02);
      setImgOffset({ x: 0, y: 0 });
      setImgRotation(0);
      setImgOpacity(1.0);
      setBlendMode('source-over');
      setImageTick((v) => v + 1);
    };
    img.src = SAMPLE_LOTUS_LACQUER_SVG;
    return () => {
      active = false;
    };
  }, []);

  const selectedSize = useMemo(
    () => BOWL_SIZE_OPTIONS.find((s) => s.id === sizeId) || BOWL_SIZE_OPTIONS[0],
    [sizeId]
  );

  const selectedFont = useMemo(
    () => ENGRAVING_FONTS.find((f) => f.id === engravingFontId) || ENGRAVING_FONTS[0],
    [engravingFontId]
  );

  const trimmedText = engravingText.trim();
  const inlayFee = hasCustomImage ? IMAGE_INLAY_FEE : 0;
  const engravingFee = trimmedText.length > 0 ? ENGRAVING_FEE : 0;
  const totalPrice = selectedSize.basePrice + inlayFee + engravingFee;

  const outerR = Math.round(252 * selectedSize.visualScale);
  const innerR = Math.round(outerR * 0.825);

  const render2DCanvas = useCallback(
    (includeGuides: boolean) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const targetW = LOGICAL_SIZE * dpr;
      const targetH = LOGICAL_SIZE * dpr;
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }

      ctx.save();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      if (previewMode === '2d-front') {
        drawFront2DBowl(ctx, {
          logicalSize: LOGICAL_SIZE,
          visualScale: selectedSize.visualScale,
          diameterCm: selectedSize.diameterCm,
          radiusCm: selectedSize.radiusCm,
          isDark,
          showGuide: includeGuides && showGuide,
          caliperLabel: `Ø ${selectedSize.diameterCm} cm  ·  ${t.customizer.caliperInner} ${selectedSize.radiusCm} cm`,
          userImage: userImgRef.current,
          hasCustomImage,
          brandLogoImage: brandLogoImgRef.current,
          showBrandLogo: showBrandLogo && brandLogoTick >= 0,
          brandLogoSide,
          imgOffset,
          imgScale,
          imgRotation,
          imgOpacity,
          blendMode,
          engravingText,
          engravingFontFamily: selectedFont.family,
          engravingFontWeight: selectedFont.weight,
          engravingFontSize,
          engravingPosition,
          engravingColor,
          engravingOffsetY,
          hintLabel:
            lang === 'vi'
              ? 'Mặt trước: Chữ khắc & Logo Gáo Xanh · Trong lòng tô: Hình in của bạn'
              : 'Front: Engraved text & Gáo Xanh logo · Inside: Your artwork',
        });
        ctx.restore();
        return;
      }

      // 2D Top Inside view
      const cx = LOGICAL_SIZE / 2;
      const cy = LOGICAL_SIZE / 2;

      const bgGrad = ctx.createRadialGradient(
        cx - 40,
        cy - 60,
        40,
        cx,
        cy,
        LOGICAL_SIZE * 0.72
      );
      if (isDark) {
        bgGrad.addColorStop(0, '#271E17');
        bgGrad.addColorStop(0.65, '#1D1611');
        bgGrad.addColorStop(1, '#140F0B');
      } else {
        bgGrad.addColorStop(0, '#FAF6F1');
        bgGrad.addColorStop(0.65, '#F2EBE1');
        bgGrad.addColorStop(1, '#E7DCCB');
      }
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, LOGICAL_SIZE, LOGICAL_SIZE);

      // Soft ambient shadow
      const shadowGrad = ctx.createRadialGradient(
        cx + 6,
        cy + 16,
        outerR * 0.62,
        cx + 6,
        cy + 16,
        outerR * 1.12
      );
      shadowGrad.addColorStop(0, isDark ? 'rgba(0,0,0,0.65)' : 'rgba(54, 34, 20, 0.36)');
      shadowGrad.addColorStop(0.65, isDark ? 'rgba(0,0,0,0.28)' : 'rgba(54, 34, 20, 0.14)');
      shadowGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = shadowGrad;
      ctx.beginPath();
      ctx.arc(cx + 6, cy + 16, outerR * 1.12, 0, Math.PI * 2);
      ctx.fill();

      const bowlImg = bowlImgRef.current;
      const drawBowlPhoto = (alpha = 1, composite: GlobalCompositeOperation = 'source-over') => {
        if (!bowlImg) return false;
        const srcW = bowlImg.naturalWidth;
        const srcH = bowlImg.naturalHeight;
        const drawScale = outerR / (0.3 * srcW);
        const dw = srcW * drawScale;
        const dh = srcH * drawScale;
        const dx = cx - 0.495 * dw;
        const dy = cy - 0.492 * dh;
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.globalCompositeOperation = composite;
        ctx.drawImage(bowlImg, dx, dy, dw, dh);
        ctx.restore();
        return true;
      };

      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, outerR, 0, Math.PI * 2);
      ctx.clip();
      if (!drawBowlPhoto(1, 'source-over')) {
        drawFallbackBowl(ctx, cx, cy, outerR, innerR);
      }
      ctx.restore();

      // Inner circle clip
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, innerR, 0, Math.PI * 2);
      ctx.clip();

      const userImg = userImgRef.current;
      if (hasCustomImage && userImg) {
        const minFit = Math.max(
          (innerR * 2) / userImg.naturalWidth,
          (innerR * 2) / userImg.naturalHeight
        );
        const finalW = userImg.naturalWidth * minFit * imgScale;
        const finalH = userImg.naturalHeight * minFit * imgScale;

        ctx.save();
        ctx.translate(
          cx + imgOffset.x * selectedSize.visualScale,
          cy + imgOffset.y * selectedSize.visualScale
        );
        ctx.rotate((imgRotation * Math.PI) / 180);
        ctx.globalAlpha = imgOpacity;
        ctx.globalCompositeOperation = blendMode;
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(userImg, -finalW / 2, -finalH / 2, finalW, finalH);
        ctx.restore();

        if (blendMode === 'source-over') {
          const rimDepth = ctx.createRadialGradient(cx, cy, innerR * 0.72, cx, cy, innerR);
          rimDepth.addColorStop(0, 'rgba(0, 0, 0, 0)');
          rimDepth.addColorStop(0.7, 'rgba(18, 12, 8, 0.08)');
          rimDepth.addColorStop(1, 'rgba(18, 10, 5, 0.32)');
          ctx.fillStyle = rimDepth;
          ctx.fillRect(cx - innerR, cy - innerR, innerR * 2, innerR * 2);

          ctx.save();
          ctx.beginPath();
          ctx.arc(cx, cy, innerR * 0.62, Math.PI * 0.56, Math.PI * 1.02);
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.28)';
          ctx.lineWidth = Math.max(6, innerR * 0.042);
          ctx.lineCap = 'round';
          ctx.stroke();

          ctx.beginPath();
          ctx.arc(cx, cy, innerR * 0.56, -Math.PI * 0.34, -Math.PI * 0.14);
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.24)';
          ctx.lineWidth = Math.max(4, innerR * 0.025);
          ctx.lineCap = 'round';
          ctx.stroke();
          ctx.restore();
        } else {
          if (bowlImg) drawBowlPhoto(0.18, 'soft-light');
          const cavityShadow = ctx.createRadialGradient(
            cx - innerR * 0.14,
            cy - innerR * 0.14,
            innerR * 0.22,
            cx,
            cy,
            innerR
          );
          cavityShadow.addColorStop(0, 'rgba(30, 18, 9, 0.01)');
          cavityShadow.addColorStop(0.65, 'rgba(30, 18, 9, 0.1)');
          cavityShadow.addColorStop(1, 'rgba(22, 12, 5, 0.42)');
          ctx.fillStyle = cavityShadow;
          ctx.fillRect(cx - innerR, cy - innerR, innerR * 2, innerR * 2);
        }
      }

      ctx.beginPath();
      ctx.arc(cx, cy, innerR, 0, Math.PI * 2);
      ctx.lineWidth = 5;
      ctx.strokeStyle = 'rgba(26, 14, 6, 0.42)';
      ctx.stroke();
      ctx.restore();

      // Subtle front-wall note badge when viewing from top
      if (includeGuides && showGuide) {
        ctx.save();
        ctx.beginPath();
        ctx.arc(cx, cy, innerR, 0, Math.PI * 2);
        ctx.setLineDash([5, 5]);
        ctx.lineWidth = isDragging ? 1.8 : 1.3;
        ctx.strokeStyle = isDragging
          ? 'rgba(255, 250, 240, 0.92)'
          : 'rgba(249, 245, 240, 0.62)';
        ctx.stroke();

        if (hasCustomImage) {
          ctx.strokeStyle = isDragging
            ? 'rgba(255, 255, 255, 0.45)'
            : 'rgba(255, 255, 255, 0.24)';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.arc(cx, cy, innerR * 0.66, 0, Math.PI * 2);
          ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(cx - innerR, cy);
          ctx.lineTo(cx + innerR, cy);
          ctx.moveTo(cx, cy - innerR);
          ctx.lineTo(cx, cy + innerR);
          ctx.stroke();
        }
        ctx.restore();

        // Top badge noting where the front engraving & brand logo live
        const noteTop =
          lang === 'vi'
            ? 'Chữ khắc & Logo Gáo Xanh nằm ở mặt trước (xem 3D / 2D Mặt trước)'
            : 'Text & Gáo Xanh logo sit on the front wall (see 3D / 2D Front)';
        ctx.save();
        ctx.font = '600 11px "Plus Jakarta Sans", sans-serif';
        const nw = ctx.measureText(noteTop).width;
        const ny = Math.max(24, cy - outerR - 22);
        ctx.fillStyle = isDark ? 'rgba(46, 33, 24, 0.92)' : 'rgba(249, 245, 240, 0.94)';
        ctx.strokeStyle = isDark ? 'rgba(230, 215, 195, 0.25)' : 'rgba(74, 50, 34, 0.2)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.roundRect(cx - nw / 2 - 12, ny - 12, nw + 24, 24, 12);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = isDark ? '#E6D7C3' : '#4A3222';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(noteTop, cx, ny);
        ctx.restore();

        const barY = cy + outerR + 26;
        if (barY < LOGICAL_SIZE - 16) {
          ctx.save();
          ctx.strokeStyle = isDark ? 'rgba(230,215,195,0.42)' : 'rgba(74, 50, 34, 0.42)';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(cx - outerR, barY);
          ctx.lineTo(cx + outerR, barY);
          ctx.moveTo(cx - outerR, barY - 5);
          ctx.lineTo(cx - outerR, barY + 5);
          ctx.moveTo(cx + outerR, barY - 5);
          ctx.lineTo(cx + outerR, barY + 5);
          ctx.stroke();

          const label = `Ø ${selectedSize.diameterCm} cm  ·  ${t.customizer.caliperInner} ${selectedSize.radiusCm} cm`;
          ctx.font = '600 11px "Plus Jakarta Sans", sans-serif';
          const tw = ctx.measureText(label).width;
          ctx.fillStyle = isDark ? '#1D1611' : '#F2EBE1';
          ctx.fillRect(cx - tw / 2 - 10, barY - 9, tw + 20, 18);
          ctx.fillStyle = isDark ? '#E6D7C3' : '#4A3222';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(label, cx, barY);
          ctx.restore();
        }
      }

      ctx.restore();
    },
    [
      blendMode,
      bowlImgReady,
      brandLogoSide,
      brandLogoTick,
      engravingColor,
      engravingFontSize,
      engravingOffsetY,
      engravingPosition,
      engravingText,
      fontsLoadedTick,
      hasCustomImage,
      imageTick,
      imgOffset,
      imgOpacity,
      imgRotation,
      imgScale,
      innerR,
      isDark,
      isDragging,
      lang,
      outerR,
      previewMode,
      selectedFont,
      selectedSize,
      showBrandLogo,
      showGuide,
      t.customizer.caliperInner,
    ]
  );

  useEffect(() => {
    if (previewMode !== '3d') {
      render2DCanvas(true);
    }
  }, [previewMode, render2DCanvas]);

  const loadUserImageFile = (file: File) => {
    setUploadError(null);
    if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) {
      setUploadError(t.customizer.errFileType);
      return;
    }
    if (file.size > 12 * 1024 * 1024) {
      setUploadError(t.customizer.errFileSize);
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        userImgRef.current = img;
        setUploadedImageName(file.name);
        setHasCustomImage(true);
        setImgOffset({ x: 0, y: 0 });
        setImgScale(1.0);
        setImgRotation(0);
        setImgOpacity(1.0);
        setBlendMode('source-over');
        setImageTick((v) => v + 1);
        setCropModalOpen(true);
      };
      img.onerror = () => setUploadError(t.customizer.errReadFile);
      if (typeof reader.result === 'string') {
        img.src = reader.result;
      }
    };
    reader.readAsDataURL(file);
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) loadUserImageFile(file);
    e.target.value = '';
  };

  const handleUseBrandLogo = () => {
    setUploadError(null);
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      userImgRef.current = img;
      setUploadedImageName('Logo Gáo Xanh');
      setHasCustomImage(true);
      setImgOffset({ x: 0, y: 0 });
      setImgScale(1.38);
      setImgRotation(0);
      setImgOpacity(1.0);
      setBlendMode('source-over');
      setImageTick((v) => v + 1);
    };
    img.src = BRAND_LOGO_SRC;
  };

  const handleSampleArt = () => {
    setUploadError(null);
    const img = new Image();
    img.onload = () => {
      userImgRef.current = img;
      setUploadedImageName(
        lang === 'vi' ? 'Hoa sen sơn mài (mẫu)' : 'Lacquer Lotus (sample)'
      );
      setHasCustomImage(true);
      setImgOffset({ x: 0, y: 0 });
      setImgScale(1.02);
      setImgRotation(0);
      setImgOpacity(1.0);
      setBlendMode('source-over');
      setImageTick((v) => v + 1);
    };
    img.src = SAMPLE_LOTUS_LACQUER_SVG;
  };

  const handleRemoveImage = () => {
    userImgRef.current = null;
    setHasCustomImage(false);
    setUploadedImageName('');
    setImgOffset({ x: 0, y: 0 });
    setImgScale(1);
    setImgRotation(0);
    setUploadError(null);
    setImageTick((v) => v + 1);
  };

  const handleResetDesign = () => {
    handleRemoveImage();
    setSizeId('medium');
    setShowBrandLogo(true);
    setBrandLogoSide('right');
    setEngravingText('');
    setEngravingFontId('script');
    setEngravingFontSize(28);
    setEngravingPosition('center');
    setEngravingColor('gold');
    setEngravingOffsetY(0);
  };

  const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDropActive(true);
  };
  const handleDragLeave = () => setIsDropActive(false);
  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDropActive(false);
    const file = e.dataTransfer.files?.[0];
    if (file) loadUserImageFile(file);
  };

  const handlePointerDown = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    if (!hasCustomImage || previewMode !== '2d-top') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.setPointerCapture(e.pointerId);
    dragStateRef.current = {
      active: true,
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      origOffsetX: imgOffset.x,
      origOffsetY: imgOffset.y,
    };
    setIsDragging(true);
  };

  const handlePointerMove = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    if (!dragStateRef.current.active || dragStateRef.current.pointerId !== e.pointerId) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const cssToLogical = LOGICAL_SIZE / Math.max(rect.width, 1);
    const dx = ((e.clientX - dragStateRef.current.startX) * cssToLogical) / selectedSize.visualScale;
    const dy = ((e.clientY - dragStateRef.current.startY) * cssToLogical) / selectedSize.visualScale;
    const maxOffset = innerR / selectedSize.visualScale;
    setImgOffset({
      x: Math.max(-maxOffset, Math.min(maxOffset, dragStateRef.current.origOffsetX + dx)),
      y: Math.max(-maxOffset, Math.min(maxOffset, dragStateRef.current.origOffsetY + dy)),
    });
  };

  const handlePointerEnd = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    if (dragStateRef.current.pointerId === e.pointerId) {
      dragStateRef.current.active = false;
      setIsDragging(false);
    }
  };

  const handleAddToCart = () => {
    let snapshot: string = ASSETS.overheadBowl;
    if (previewMode === '3d') {
      snapshot = viewer3DRef.current?.captureSnapshot() || ASSETS.overheadBowl;
    } else if (canvasRef.current) {
      render2DCanvas(false);
      try {
        snapshot = canvasRef.current.toDataURL('image/png');
      } catch {
        snapshot = ASSETS.overheadBowl;
      }
      render2DCanvas(true);
    }

    const logoPlacementLabel =
      lang === 'vi'
        ? showBrandLogo
          ? `Hình trong lòng tô · Logo Gáo Xanh (${brandLogoSide === 'right' ? 'bên phải' : 'bên trái'} chữ)`
          : 'Hình trong lòng tô'
        : showBrandLogo
          ? `Inside bowl · Gáo Xanh logo (${brandLogoSide} of text)`
          : 'Inside bowl';

    addCustomBowl({
      unitPrice: totalPrice,
      thumbnail: snapshot,
      customMeta: {
        sizeId: selectedSize.id,
        sizeLabel: t.customizer.sizeLabels[selectedSize.id],
        diameterCm: selectedSize.diameterCm,
        radiusCm: selectedSize.radiusCm,
        basePrice: selectedSize.basePrice,
        imageInlayFee: inlayFee,
        engravingFee,
        hasCustomImage,
        uploadedImageName: uploadedImageName || undefined,
        logoPlacement: 'inside',
        logoPlacementLabel,
        engravingText: trimmedText,
        engravingFontId: engravingFontId,
        engravingFontLabel: t.customizer.fontFull[engravingFontId],
        engravingPositionId: engravingPosition,
        engravingPositionLabel: t.customizer.placementFull[engravingPosition],
        engravingColor,
        blendMode,
      },
    });

    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1800);
  };

  const modeTabs: Array<{ id: PreviewMode; label: string; icon: typeof Box }> = [
    {
      id: '3d',
      label:
        lang === 'vi'
          ? 'Mô hình 3D'
          : lang === 'ru'
            ? '3D-модель'
            : lang === 'zh'
              ? '3D 模型'
              : '3D Model',
      icon: Box,
    },
    {
      id: '2d-front',
      label:
        lang === 'vi'
          ? '2D Mặt trước'
          : lang === 'ru'
            ? '2D Спереди'
            : lang === 'zh'
              ? '2D 正面'
              : '2D Front',
      icon: Layers,
    },
    {
      id: '2d-top',
      label:
        lang === 'vi'
          ? '2D Lòng tô'
          : lang === 'ru'
            ? '2D Внутри'
            : lang === 'zh'
              ? '2D 碗内'
              : '2D Inside',
      icon: Circle,
    },
  ];

  return (
    <section
      id="customizer"
      className="py-20 md:py-28 px-4 sm:px-6 lg:px-10 bg-[#F2EBE1] dark:bg-[#1B1510] border-y border-[#D9C9B4] dark:border-[#3A2D23] transition-colors"
    >
      <div className="max-w-7xl mx-auto">
        {/* Section Heading */}
        <Reveal className="max-w-2xl mb-10 md:mb-12">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#5C735B] dark:text-[#9FC29D] mb-2">
            {t.customizer.eyebrow}
          </p>
          <h2 className="text-4xl sm:text-5xl font-semibold text-[#2E1E14] dark:text-[#F9F5F0] leading-[1.06] tracking-tight">
            {t.customizer.title}
          </h2>
          <p className="mt-3 text-[15px] sm:text-base text-[#6E5544] dark:text-[#D1BFA9] leading-relaxed">
            {t.customizer.subtitle}
          </p>
        </Reveal>

        {/* Separated Step 1: Standalone Bowl Size & Radius Bar */}
        <div className="mb-8 bg-[#F9F5F0] dark:bg-[#231B15] border border-[#D9C9B4] dark:border-[#3E3026] rounded-2xl p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <h3 className="text-xl font-semibold text-[#2E1E14] dark:text-[#F9F5F0]">
              {t.customizer.step1Title}
            </h3>
            <span className="text-xs font-medium text-[#5C735B] dark:text-[#9FC29D] tabular-nums">
              Ø {selectedSize.diameterCm} cm / {t.customizer.radiusShort} {selectedSize.radiusCm} cm
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {BOWL_SIZE_OPTIONS.map((opt) => {
              const active = opt.id === sizeId;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setSizeId(opt.id)}
                  className={`flex items-center justify-between sm:block text-left rounded-xl p-3.5 border transition-all cursor-pointer ${
                    active
                      ? 'bg-[#4A3222] dark:bg-[#E6D7C3] text-[#F9F5F0] dark:text-[#2E1E14] border-[#4A3222] dark:border-[#E6D7C3] shadow-sm'
                      : 'bg-[#F9F5F0] dark:bg-[#18120E] text-[#4A3222] dark:text-[#EFE4D6] border-[#D9C9B4] dark:border-[#4A3A2E] hover:border-[#4A3222]/60 dark:hover:border-[#E6D7C3]/60'
                  }`}
                >
                  <div>
                    <div className="text-sm font-semibold">{t.customizer.sizeLabels[opt.id]}</div>
                    <div
                      className={`text-[11px] tabular-nums mt-0.5 ${
                        active
                          ? 'text-[#E6D7C3] dark:text-[#5A4230]'
                          : 'text-[#705A4A] dark:text-[#BCA68E]'
                      }`}
                    >
                      {opt.diameterCm}cm · r {opt.radiusCm}cm
                    </div>
                  </div>
                  <div
                    className={`text-sm font-semibold tabular-nums sm:mt-2 ${
                      active
                        ? 'text-[#F9F5F0] dark:text-[#2E1E14]'
                        : 'text-[#4A3222] dark:text-[#EFE4D6]'
                    }`}
                  >
                    {formatVnd(opt.basePrice)}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Main 2-Column Studio Grid: 3D/2D Preview + Separate Scrollable Editor */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Left: Interactive 3D & 2D Workbench */}
          <div className="lg:col-span-7 lg:sticky lg:top-24 space-y-3">
            {/* Mode Switcher Bar: 3D / 2D Front / 2D Inside */}
            <div className="flex flex-wrap items-center justify-between gap-2 bg-[#F9F5F0] dark:bg-[#231B15] border border-[#D9C9B4] dark:border-[#3E3026] rounded-xl p-1.5">
              <div className="grid grid-cols-3 gap-1 flex-1">
                {modeTabs.map((tab) => {
                  const Icon = tab.icon;
                  const active = previewMode === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setPreviewMode(tab.id)}
                      className={`inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                        active
                          ? 'bg-[#4A3222] dark:bg-[#E6D7C3] text-[#F9F5F0] dark:text-[#2E1E14] shadow-sm'
                          : 'text-[#6E5544] dark:text-[#D1BFA9] hover:bg-[#E6D7C3]/60 dark:hover:bg-[#33271F]'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      {tab.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex items-stretch gap-2.5 sm:gap-3">
              <div
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                className={`relative flex-1 min-w-0 rounded-2xl overflow-hidden bg-[#F2EBE1] dark:bg-[#1C1611] border transition-colors ${
                  isDropActive
                    ? 'border-[#5C735B] dark:border-[#8AB089] ring-2 ring-[#5C735B]/30'
                    : 'border-[#D9C9B4] dark:border-[#3E3026]'
                }`}
              >
                {previewMode === '3d' ? (
                  <Bowl3DViewer
                    ref={viewer3DRef}
                    lang={lang}
                    isDark={isDark}
                    visualScale={selectedSize.visualScale}
                    diameterCm={selectedSize.diameterCm}
                    radiusCm={selectedSize.radiusCm}
                    userImage={userImgRef.current}
                    hasCustomImage={hasCustomImage && imageTick >= 0}
                    brandLogoImage={brandLogoImgRef.current}
                    showBrandLogo={showBrandLogo && brandLogoTick >= 0}
                    brandLogoSide={brandLogoSide}
                    imgOffset={imgOffset}
                    imgScale={imgScale}
                    imgRotation={imgRotation}
                    imgOpacity={imgOpacity}
                    blendMode={blendMode}
                    engravingText={engravingText}
                    engravingFontFamily={selectedFont.family}
                    engravingFontWeight={selectedFont.weight}
                    engravingFontSize={engravingFontSize}
                    engravingPosition={engravingPosition}
                    engravingColor={engravingColor}
                    engravingOffsetY={engravingOffsetY}
                    fontsLoadedTick={fontsLoadedTick}
                    onElevationChange={(norm) => setElevation3D(norm)}
                  />
                ) : (
                  <canvas
                    ref={canvasRef}
                    onPointerDown={handlePointerDown}
                    onPointerMove={handlePointerMove}
                    onPointerUp={handlePointerEnd}
                    onPointerCancel={handlePointerEnd}
                    aria-label={t.customizer.canvasAria(
                      t.customizer.sizeLabels[selectedSize.id],
                      selectedSize.diameterCm
                    )}
                    className={`block w-full aspect-square touch-none select-none ${
                      previewMode === '2d-top' && hasCustomImage
                        ? isDragging
                          ? 'cursor-grabbing'
                          : 'cursor-grab'
                        : 'cursor-default'
                    }`}
                  />
                )}

                {isDropActive && (
                  <div className="absolute inset-0 bg-[#4A3222]/65 flex flex-col items-center justify-center text-[#F9F5F0] pointer-events-none">
                    <ImagePlus className="w-10 h-10 mb-2" />
                    <p className="text-base font-medium">{t.customizer.dropOverlay}</p>
                  </div>
                )}

                {/* Subtle interactive hint bar beneath viewport */}
                <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 bg-[#F9F5F0] dark:bg-[#231B15] border-t border-[#D9C9B4] dark:border-[#3E3026] text-xs text-[#6E5544] dark:text-[#D1BFA9]">
                  <div className="flex items-center gap-2">
                    <Move className="w-3.5 h-3.5 text-[#5C735B] dark:text-[#9FC29D]" />
                    <span>
                      {previewMode === '3d'
                        ? lang === 'vi'
                          ? 'Kéo xoay 360° để xem cả chữ + logo mặt trước & hình in trong lòng tô'
                          : 'Drag to orbit 360° to view front text + logo and artwork inside'
                        : previewMode === '2d-front'
                          ? lang === 'vi'
                            ? 'Kéo thanh lên/xuống bên cạnh để chỉnh vị trí chữ khắc & logo Gáo Xanh'
                            : 'Use the vertical slider to shift engraved text & brand logo together'
                          : hasCustomImage
                            ? t.customizer.dragHintWithImage
                            : t.customizer.dragHintEmpty}
                    </span>
                  </div>
                  {previewMode !== '3d' && (
                    <button
                      type="button"
                      onClick={() => setShowGuide((g) => !g)}
                      className="font-medium text-[#4A3222] dark:text-[#F9F5F0] hover:text-[#5C735B] dark:hover:text-[#9FC29D] transition-colors whitespace-nowrap cursor-pointer"
                    >
                      {showGuide ? t.customizer.hideGuide : t.customizer.showGuide}
                    </button>
                  )}
                </div>
              </div>

              {/* Dedicated Vertical Up/Down Slider directly beside the bowl */}
              {(() => {
                const effectiveMode =
                  previewMode === '2d-top'
                    ? 'logo'
                    : previewMode === '2d-front'
                      ? railMode === 'angle'
                        ? 'text'
                        : railMode
                      : railMode;

                const modes =
                  previewMode === '3d'
                    ? [
                        { id: 'angle', label: lang === 'vi' ? 'Góc tô' : 'Tilt' },
                        { id: 'text', label: lang === 'vi' ? 'Chữ' : 'Text' },
                        { id: 'logo', label: lang === 'vi' ? 'Hình' : 'Art' },
                      ]
                    : previewMode === '2d-front'
                      ? [
                          { id: 'text', label: lang === 'vi' ? 'Chữ' : 'Text' },
                          { id: 'logo', label: lang === 'vi' ? 'Hình' : 'Art' },
                        ]
                      : undefined;

                if (effectiveMode === 'angle') {
                  return (
                    <VerticalBowlSlider
                      label={lang === 'vi' ? 'Góc tô' : 'Tilt'}
                      topLabel={lang === 'vi' ? 'Trên' : 'Top'}
                      bottomLabel={lang === 'vi' ? 'Trước' : 'Front'}
                      value={elevation3D}
                      min={0}
                      max={1}
                      step={0.01}
                      displayValue={`${Math.round(elevation3D * 90)}°`}
                      onChange={(next) => {
                        setElevation3D(next);
                        viewer3DRef.current?.setElevation(next);
                      }}
                      modes={modes}
                      activeMode={effectiveMode}
                      onModeChange={(id) => setRailMode(id as 'angle' | 'text' | 'logo')}
                      ariaLabel={lang === 'vi' ? 'Thanh kéo xoay tô lên xuống' : 'Vertical bowl tilt slider'}
                    />
                  );
                }

                if (effectiveMode === 'text') {
                  return (
                    <VerticalBowlSlider
                      label={lang === 'vi' ? 'Chữ' : 'Text'}
                      topLabel={lang === 'vi' ? 'Lên' : 'Up'}
                      bottomLabel={lang === 'vi' ? 'Xuống' : 'Down'}
                      value={-engravingOffsetY}
                      min={-80}
                      max={80}
                      step={1}
                      displayValue={`${engravingOffsetY === 0 ? '0' : `${-engravingOffsetY}`}`}
                      onChange={(next) => setEngravingOffsetY(-next)}
                      modes={modes}
                      activeMode={effectiveMode}
                      onModeChange={(id) => setRailMode(id as 'angle' | 'text' | 'logo')}
                      ariaLabel={lang === 'vi' ? 'Thanh kéo chữ khắc & logo mặt trước lên xuống' : 'Vertical front engraving & logo position slider'}
                    />
                  );
                }

                return (
                  <VerticalBowlSlider
                    label={lang === 'vi' ? 'Hình' : 'Art'}
                    topLabel={lang === 'vi' ? 'Lên' : 'Up'}
                    bottomLabel={lang === 'vi' ? 'Xuống' : 'Down'}
                    value={Math.round(-imgOffset.y)}
                    min={-160}
                    max={160}
                    step={2}
                    displayValue={`${Math.round(-imgOffset.y)}`}
                    onChange={(next) => setImgOffset((prev) => ({ ...prev, y: -next }))}
                    modes={modes}
                    activeMode={effectiveMode}
                    onModeChange={(id) => setRailMode(id as 'angle' | 'text' | 'logo')}
                    ariaLabel={lang === 'vi' ? 'Thanh kéo hình in trong lòng tô lên xuống' : 'Vertical artwork position slider'}
                  />
                );
              })()}
            </div>
          </div>

          {/* Right: Independently Scrollable Image & Front Engraving Controls + Pinned Summary */}
          <div className="lg:col-span-5 flex flex-col gap-5">
            <div className="flex items-center justify-between px-1">
              <span className="text-xs font-semibold uppercase tracking-[0.14em] text-[#5C735B] dark:text-[#9FC29D]">
                {lang === 'vi' ? 'Hình in lòng tô & Chữ + Logo mặt trước' : 'Inside Art & Front Text + Logo'}
              </span>
              <span className="text-[11px] text-[#705A4A] dark:text-[#BCA68E]">
                {lang === 'vi' ? 'Kéo lên / xuống để chỉnh' : 'Scroll to adjust'}
              </span>
            </div>

            <div className="studio-scroll max-h-[480px] lg:max-h-[540px] overflow-y-auto pr-2 space-y-5 rounded-2xl">
              {/* Step 2: Custom Printed Artwork (ALWAYS Inside Bowl Cavity) */}
              <div className="bg-[#F9F5F0] dark:bg-[#231B15] border border-[#D9C9B4] dark:border-[#3E3026] rounded-2xl p-5 sm:p-6">
                <div className="flex items-center justify-between mb-1.5">
                  <h3 className="text-lg font-semibold text-[#2E1E14] dark:text-[#F9F5F0]">
                    {t.customizer.step2Title}
                  </h3>
                  <span className="text-xs font-medium text-[#5C735B] dark:text-[#9FC29D] tabular-nums shrink-0 ml-2">
                    {IMAGE_INLAY_FEE > 0 ? `+${formatVnd(IMAGE_INLAY_FEE)}` : t.customizer.includedLabel}
                  </span>
                </div>
                <p className="text-xs text-[#705A4A] dark:text-[#BCA68E] mb-4">
                  {lang === 'vi'
                    ? 'Tải ảnh bạn muốn in (cắt lưới tròn sắc nét). Hình in luôn hiển thị trực tiếp bên trong lòng tô.'
                    : 'Upload the artwork to print inside the bowl cavity using the circular grid cropper.'}
                </p>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={handleFileChange}
                  className="sr-only"
                />

                {!hasCustomImage ? (
                  <div className="flex flex-col gap-3">
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="w-full rounded-xl border-2 border-dashed border-[#CBB69D] dark:border-[#5C493A] bg-[#F2EBE1]/60 dark:bg-[#18120E] hover:bg-[#E6D7C3]/55 dark:hover:bg-[#2A2019] hover:border-[#5C735B] dark:hover:border-[#8AB089] transition-colors py-6 px-4 flex flex-col items-center justify-center text-center cursor-pointer"
                    >
                      <ImagePlus className="w-6 h-6 text-[#5C735B] dark:text-[#9FC29D] mb-2" />
                      <span className="text-sm font-semibold text-[#4A3222] dark:text-[#F9F5F0]">
                        {t.customizer.uploadButtonTitle}
                      </span>
                      <span className="text-xs text-[#705A4A] dark:text-[#BCA68E] mt-1">
                        {t.customizer.uploadButtonHint(selectedSize.radiusCm)}
                      </span>
                    </button>
                    <div className="flex flex-wrap gap-x-4 gap-y-2">
                      <button
                        type="button"
                        onClick={handleUseBrandLogo}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5C735B] dark:text-[#9FC29D] hover:text-[#475B46] dark:hover:text-[#BFD7BD] transition-colors cursor-pointer"
                      >
                        <Sparkles className="w-3.5 h-3.5" />
                        {lang === 'vi' ? 'Dùng logo Gáo Xanh' : 'Use Gáo Xanh logo'}
                      </button>
                      <button
                        type="button"
                        onClick={handleSampleArt}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#6E5544] dark:text-[#D1BFA9] hover:text-[#4A3222] dark:hover:text-[#F9F5F0] transition-colors cursor-pointer"
                      >
                        <Sparkles className="w-3.5 h-3.5" />
                        {t.customizer.sampleArtBtn}
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="flex flex-col gap-2">
                      <div className="flex items-center justify-between gap-3 rounded-lg bg-[#F2EBE1] dark:bg-[#18120E] border border-[#D9C9B4] dark:border-[#4A3A2E] px-3 py-2">
                        <span className="text-xs font-medium text-[#4A3222] dark:text-[#EFE4D6] truncate">
                          {uploadedImageName}
                        </span>
                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => fileInputRef.current?.click()}
                            className="text-xs font-semibold text-[#5C735B] dark:text-[#9FC29D] hover:text-[#475B46] dark:hover:text-[#BFD7BD] cursor-pointer"
                          >
                            {t.customizer.replaceImage}
                          </button>
                          <button
                            type="button"
                            onClick={handleRemoveImage}
                            aria-label={t.customizer.removeImageAria}
                            className="p-1 text-[#705A4A] dark:text-[#BCA68E] hover:text-[#8C3B2B] dark:hover:text-[#F09A89] transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => setCropModalOpen(true)}
                          className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-[#5C735B] hover:bg-[#475B46] text-[#F9F5F0] text-xs font-semibold py-2.5 px-3 transition-colors cursor-pointer"
                        >
                          <Crop className="w-3.5 h-3.5" />
                          {lang === 'vi'
                            ? 'Lưới tròn chọn ảnh'
                            : 'Circular Grid Crop'}
                        </button>
                        <button
                          type="button"
                          onClick={handleUseBrandLogo}
                          className="rounded-xl border border-[#D9C9B4] dark:border-[#4A3A2E] hover:bg-[#E6D7C3] dark:hover:bg-[#33271F] text-[#4A3222] dark:text-[#EFE4D6] text-xs font-semibold py-2.5 px-3 transition-colors cursor-pointer whitespace-nowrap"
                        >
                          {lang === 'vi' ? 'Logo Gáo Xanh' : 'Gáo Xanh'}
                        </button>
                        <button
                          type="button"
                          onClick={handleSampleArt}
                          className="rounded-xl border border-[#D9C9B4] dark:border-[#4A3A2E] hover:bg-[#E6D7C3] dark:hover:bg-[#33271F] text-[#4A3222] dark:text-[#EFE4D6] text-xs font-semibold py-2.5 px-3 transition-colors cursor-pointer whitespace-nowrap"
                        >
                          {lang === 'vi' ? 'Hoa sen' : 'Lotus'}
                        </button>
                      </div>
                    </div>

                    {/* Position Sliders: Up/Down (Y) & Left/Right (X) */}
                    <div className="grid grid-cols-1 gap-3 pt-1 pb-2 border-b border-[#E6D7C3] dark:border-[#3A2D23]">
                      <div>
                        <div className="flex items-center justify-between text-xs mb-1">
                          <span className="font-medium text-[#4A3222] dark:text-[#EFE4D6]">
                            {lang === 'vi' ? 'Vị trí lên / xuống' : 'Move up / down'}
                          </span>
                          <span className="text-[#705A4A] dark:text-[#BCA68E] tabular-nums">
                            {Math.round(imgOffset.y)}px
                          </span>
                        </div>
                        <input
                          type="range"
                          min={-160}
                          max={160}
                          step={1}
                          value={Math.round(imgOffset.y)}
                          onChange={(e) =>
                            setImgOffset((prev) => ({
                              ...prev,
                              y: parseInt(e.target.value, 10),
                            }))
                          }
                          className="studio-range"
                        />
                      </div>
                      <div>
                        <div className="flex items-center justify-between text-xs mb-1">
                          <span className="font-medium text-[#4A3222] dark:text-[#EFE4D6]">
                            {lang === 'vi' ? 'Vị trí trái / phải' : 'Move left / right'}
                          </span>
                          <span className="text-[#705A4A] dark:text-[#BCA68E] tabular-nums">
                            {Math.round(imgOffset.x)}px
                          </span>
                        </div>
                        <input
                          type="range"
                          min={-160}
                          max={160}
                          step={1}
                          value={Math.round(imgOffset.x)}
                          onChange={(e) =>
                            setImgOffset((prev) => ({
                              ...prev,
                              x: parseInt(e.target.value, 10),
                            }))
                          }
                          className="studio-range"
                        />
                      </div>
                    </div>

                    {/* Zoom Slider */}
                    <div>
                      <div className="flex items-center justify-between text-xs mb-1.5">
                        <span className="font-medium text-[#4A3222] dark:text-[#EFE4D6]">
                          {t.customizer.zoomLabel}
                        </span>
                        <span className="text-[#705A4A] dark:text-[#BCA68E] tabular-nums">
                          {Math.round(imgScale * 100)}%
                        </span>
                      </div>
                      <div className="flex items-center gap-2.5">
                        <button
                          type="button"
                          aria-label={t.customizer.zoomOutAria}
                          onClick={() => setImgScale((v) => Math.max(0.4, +(v - 0.1).toFixed(2)))}
                          className="p-1.5 rounded-md border border-[#D9C9B4] dark:border-[#4A3A2E] hover:bg-[#E6D7C3] dark:hover:bg-[#33271F] text-[#4A3222] dark:text-[#EFE4D6] cursor-pointer"
                        >
                          <ZoomOut className="w-3.5 h-3.5" />
                        </button>
                        <input
                          type="range"
                          min={0.4}
                          max={2.4}
                          step={0.02}
                          value={imgScale}
                          onChange={(e) => setImgScale(parseFloat(e.target.value))}
                          className="studio-range"
                        />
                        <button
                          type="button"
                          aria-label={t.customizer.zoomInAria}
                          onClick={() => setImgScale((v) => Math.min(2.4, +(v + 0.1).toFixed(2)))}
                          className="p-1.5 rounded-md border border-[#D9C9B4] dark:border-[#4A3A2E] hover:bg-[#E6D7C3] dark:hover:bg-[#33271F] text-[#4A3222] dark:text-[#EFE4D6] cursor-pointer"
                        >
                          <ZoomIn className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    {/* Rotation Slider */}
                    <div>
                      <div className="flex items-center justify-between text-xs mb-1.5">
                        <span className="font-medium text-[#4A3222] dark:text-[#EFE4D6]">
                          {t.customizer.rotateLabel}
                        </span>
                        <span className="text-[#705A4A] dark:text-[#BCA68E] tabular-nums">
                          {imgRotation}°
                        </span>
                      </div>
                      <div className="flex items-center gap-2.5">
                        <button
                          type="button"
                          aria-label={t.customizer.rotateLeftAria}
                          onClick={() => setImgRotation((r) => Math.max(-180, r - 15))}
                          className="p-1.5 rounded-md border border-[#D9C9B4] dark:border-[#4A3A2E] hover:bg-[#E6D7C3] dark:hover:bg-[#33271F] text-[#4A3222] dark:text-[#EFE4D6] cursor-pointer"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                        </button>
                        <input
                          type="range"
                          min={-180}
                          max={180}
                          step={1}
                          value={imgRotation}
                          onChange={(e) => setImgRotation(parseInt(e.target.value, 10))}
                          className="studio-range"
                        />
                        <button
                          type="button"
                          aria-label={t.customizer.rotateRightAria}
                          onClick={() => setImgRotation((r) => Math.min(180, r + 15))}
                          className="p-1.5 rounded-md border border-[#D9C9B4] dark:border-[#4A3A2E] hover:bg-[#E6D7C3] dark:hover:bg-[#33271F] text-[#4A3222] dark:text-[#EFE4D6] cursor-pointer"
                        >
                          <RotateCw className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    {/* Blend Mode & Opacity */}
                    <div className="grid grid-cols-2 gap-3 pt-1">
                      <div>
                        <span className="block text-xs font-medium text-[#4A3222] dark:text-[#EFE4D6] mb-1.5">
                          {t.customizer.blendLabel}
                        </span>
                        <div className="grid grid-cols-3 gap-1 p-0.5 rounded-lg bg-[#E6D7C3]/70 dark:bg-[#18120E]">
                          {(['source-over', 'overlay', 'multiply'] as const).map((modeId) => (
                            <button
                              key={modeId}
                              type="button"
                              onClick={() => setBlendMode(modeId)}
                              className={`py-1.5 text-[11px] font-semibold rounded-md transition-colors cursor-pointer ${
                                blendMode === modeId
                                  ? 'bg-[#F9F5F0] dark:bg-[#4A3222] text-[#4A3222] dark:text-[#F9F5F0] shadow-sm'
                                  : 'text-[#6E5544] dark:text-[#CBB69D] hover:text-[#4A3222] dark:hover:text-[#F9F5F0]'
                              }`}
                            >
                              {t.customizer.blendModes[modeId]}
                            </button>
                          ))}
                        </div>
                      </div>
                      <div>
                        <div className="flex items-center justify-between text-xs mb-1.5">
                          <span className="font-medium text-[#4A3222] dark:text-[#EFE4D6]">
                            {t.customizer.opacityLabel}
                          </span>
                          <span className="text-[#705A4A] dark:text-[#BCA68E] tabular-nums">
                            {Math.round(imgOpacity * 100)}%
                          </span>
                        </div>
                        <div className="pt-2.5">
                          <input
                            type="range"
                            min={0.4}
                            max={1}
                            step={0.02}
                            value={imgOpacity}
                            onChange={(e) => setImgOpacity(parseFloat(e.target.value))}
                            className="studio-range"
                          />
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => setImgOffset({ x: 0, y: 0 })}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5C735B] dark:text-[#9FC29D] hover:text-[#475B46] dark:hover:text-[#BFD7BD] cursor-pointer"
                    >
                      <AlignCenter className="w-3.5 h-3.5" />
                      {t.customizer.recenterBtn}
                    </button>
                  </div>
                )}

                {uploadError && (
                  <p className="mt-2.5 text-xs font-medium text-[#8C3B2B] dark:text-[#F09A89]">
                    {uploadError}
                  </p>
                )}
              </div>

              {/* Step 3: Custom Laser Engraving (OUTER FRONT WALL) */}
              <div className="bg-[#F9F5F0] dark:bg-[#231B15] border border-[#D9C9B4] dark:border-[#3E3026] rounded-2xl p-5 sm:p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-[#2E1E14] dark:text-[#F9F5F0]">
                    {t.customizer.step3Title}
                  </h3>
                  <span className="text-xs font-medium text-[#5C735B] dark:text-[#9FC29D] tabular-nums shrink-0 ml-2">
                    {ENGRAVING_FEE > 0 ? `+${formatVnd(ENGRAVING_FEE)}` : t.customizer.includedLabel}
                  </span>
                </div>

                <div className="space-y-4">
                  <div>
                    <div className="flex items-center justify-between text-xs mb-1.5">
                      <label
                        htmlFor="engraving-input"
                        className="font-medium text-[#4A3222] dark:text-[#EFE4D6]"
                      >
                        {t.customizer.engravingInputLabel}
                      </label>
                      <span className="text-[#705A4A] dark:text-[#BCA68E] tabular-nums">
                        {engravingText.length}/{MAX_ENGRAVING_CHARS}
                      </span>
                    </div>
                    <div className="relative">
                      <Type className="w-4 h-4 text-[#705A4A] dark:text-[#BCA68E] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        id="engraving-input"
                        type="text"
                        maxLength={MAX_ENGRAVING_CHARS}
                        value={engravingText}
                        onChange={(e) => {
                          setEngravingText(e.target.value);
                          if (previewMode === '3d') {
                            viewer3DRef.current?.setCameraPreset('front');
                          }
                        }}
                        placeholder={t.customizer.engravingPlaceholder}
                        className="w-full pl-9 pr-3 py-2.5 rounded-lg bg-[#FFFFFF] dark:bg-[#18120E] border border-[#D9C9B4] dark:border-[#4A3A2E] text-sm text-[#2E1E14] dark:text-[#F9F5F0] placeholder:text-[#A4907E] dark:placeholder:text-[#8E7A68] focus:border-[#5C735B] dark:focus:border-[#9FC29D] focus:outline-none"
                      />
                    </div>
                  </div>

                  {/* Fixed Brand Logo beside Front Engraved Text */}
                  <div className="rounded-xl bg-[#F2EBE1]/80 dark:bg-[#18120E] border border-[#D9C9B4] dark:border-[#3E3026] p-3 space-y-2.5">
                    <div className="flex items-center justify-between gap-2.5">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className="w-8 h-8 rounded-full overflow-hidden ring-1 ring-[#D9C9B4] dark:ring-[#5C493A] bg-[#F5F0E6] shrink-0 flex items-center justify-center">
                          <img
                            src={BRAND_LOGO_SRC}
                            alt="Gáo Xanh"
                            className="w-full h-full object-cover scale-[1.4]"
                          />
                        </span>
                        <div className="min-w-0">
                          <span className="block text-xs font-semibold text-[#4A3222] dark:text-[#EFE4D6] truncate">
                            {lang === 'vi'
                              ? 'Logo thương hiệu cạnh chữ khắc'
                              : 'Brand logo beside engraved text'}
                          </span>
                          <span className="block text-[10px] text-[#705A4A] dark:text-[#BCA68E]">
                            {lang === 'vi' ? 'Gáo Xanh · mặt trước tô' : 'Gáo Xanh · front wall'}
                          </span>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setShowBrandLogo((v) => !v)}
                        className={`px-3 py-1 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer shrink-0 ${
                          showBrandLogo
                            ? 'bg-[#5C735B] text-[#F9F5F0]'
                            : 'bg-[#E6D7C3] dark:bg-[#2A2019] text-[#6E5544] dark:text-[#CBB69D]'
                        }`}
                      >
                        {showBrandLogo
                          ? lang === 'vi'
                            ? 'Đang bật'
                            : 'Shown'
                          : lang === 'vi'
                            ? 'Đã ẩn'
                            : 'Hidden'}
                      </button>
                    </div>
                    {showBrandLogo && (
                      <div className="grid grid-cols-2 gap-1.5 p-1 rounded-lg bg-[#E6D7C3]/70 dark:bg-[#231B15]">
                        <button
                          type="button"
                          onClick={() => setBrandLogoSide('right')}
                          className={`py-1.5 px-2.5 rounded-md text-[11px] font-semibold transition-colors cursor-pointer ${
                            brandLogoSide === 'right'
                              ? 'bg-[#4A3222] dark:bg-[#E6D7C3] text-[#F9F5F0] dark:text-[#2E1E14] shadow-sm'
                              : 'text-[#6E5544] dark:text-[#CBB69D] hover:text-[#4A3222] dark:hover:text-[#F9F5F0]'
                          }`}
                        >
                          {lang === 'vi' ? 'Bên phải chữ' : 'Right of text'}
                        </button>
                        <button
                          type="button"
                          onClick={() => setBrandLogoSide('left')}
                          className={`py-1.5 px-2.5 rounded-md text-[11px] font-semibold transition-colors cursor-pointer ${
                            brandLogoSide === 'left'
                              ? 'bg-[#4A3222] dark:bg-[#E6D7C3] text-[#F9F5F0] dark:text-[#2E1E14] shadow-sm'
                              : 'text-[#6E5544] dark:text-[#CBB69D] hover:text-[#4A3222] dark:hover:text-[#F9F5F0]'
                          }`}
                        >
                          {lang === 'vi' ? 'Bên trái chữ' : 'Left of text'}
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Engraving Finish: Gold vs Dark Laser */}
                  <div>
                    <span className="block text-xs font-medium text-[#4A3222] dark:text-[#EFE4D6] mb-1.5">
                      {lang === 'vi' ? 'Màu nét khắc mặt trước' : 'Engraving Finish'}
                    </span>
                    <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-[#E6D7C3]/70 dark:bg-[#18120E]">
                      <button
                        type="button"
                        onClick={() => setEngravingColor('gold')}
                        className={`py-1.5 px-3 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                          engravingColor === 'gold'
                            ? 'bg-[#4A3222] dark:bg-[#E6D7C3] text-[#F9F5F0] dark:text-[#2E1E14] shadow-sm'
                            : 'text-[#6E5544] dark:text-[#CBB69D] hover:text-[#4A3222] dark:hover:text-[#F9F5F0]'
                        }`}
                      >
                        {lang === 'vi' ? 'Vàng sáng nổi' : 'Gold Leaf'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setEngravingColor('dark')}
                        className={`py-1.5 px-3 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                          engravingColor === 'dark'
                            ? 'bg-[#4A3222] dark:bg-[#E6D7C3] text-[#F9F5F0] dark:text-[#2E1E14] shadow-sm'
                            : 'text-[#6E5544] dark:text-[#CBB69D] hover:text-[#4A3222] dark:hover:text-[#F9F5F0]'
                        }`}
                      >
                        {lang === 'vi' ? 'Khắc cháy tối' : 'Charred Wood'}
                      </button>
                    </div>
                  </div>

                  {/* Font selector */}
                  <div>
                    <span className="block text-xs font-medium text-[#4A3222] dark:text-[#EFE4D6] mb-1.5">
                      {t.customizer.fontLabel}
                    </span>
                    <div className="grid grid-cols-3 gap-2">
                      {ENGRAVING_FONTS.map((f) => {
                        const active = f.id === engravingFontId;
                        return (
                          <button
                            key={f.id}
                            type="button"
                            onClick={() => setEngravingFontId(f.id)}
                            className={`rounded-lg py-2 px-2 border text-center transition-colors cursor-pointer ${
                              active
                                ? 'bg-[#4A3222] dark:bg-[#E6D7C3] text-[#F9F5F0] dark:text-[#2E1E14] border-[#4A3222] dark:border-[#E6D7C3]'
                                : 'bg-[#FFFFFF] dark:bg-[#18120E] text-[#4A3222] dark:text-[#EFE4D6] border-[#D9C9B4] dark:border-[#4A3A2E] hover:border-[#4A3222]/60 dark:hover:border-[#E6D7C3]/60'
                            }`}
                          >
                            <span
                              className="block text-base leading-none mb-1"
                              style={{ fontFamily: f.family }}
                            >
                              Aa
                            </span>
                            <span className="block text-[10px] font-medium tracking-wide truncate">
                              {t.customizer.fontShort[f.id]}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Position on Front Wall + Font Size */}
                  <div className="space-y-3">
                    <div>
                      <span className="block text-xs font-medium text-[#4A3222] dark:text-[#EFE4D6] mb-1.5">
                        {t.customizer.placementLabel}
                      </span>
                      <div className="grid grid-cols-3 gap-1 p-0.5 rounded-lg bg-[#E6D7C3]/70 dark:bg-[#18120E]">
                        {ENGRAVING_POSITIONS.map((pos) => (
                          <button
                            key={pos.id}
                            type="button"
                            onClick={() => setEngravingPosition(pos.id)}
                            className={`py-1.5 px-1 text-[11px] font-semibold rounded-md transition-colors whitespace-nowrap truncate cursor-pointer ${
                              engravingPosition === pos.id
                                ? 'bg-[#F9F5F0] dark:bg-[#4A3222] text-[#4A3222] dark:text-[#F9F5F0] shadow-sm'
                                : 'text-[#6E5544] dark:text-[#CBB69D] hover:text-[#4A3222] dark:hover:text-[#F9F5F0]'
                            }`}
                          >
                            {t.customizer.placementShort[pos.id]}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <div className="flex items-center justify-between text-xs mb-1.5">
                        <span className="font-medium text-[#4A3222] dark:text-[#EFE4D6]">
                          {lang === 'vi' ? 'Vị trí chữ lên / xuống' : 'Text Vertical Offset'}
                        </span>
                        <span className="text-[#705A4A] dark:text-[#BCA68E] tabular-nums">
                          {-engravingOffsetY}px
                        </span>
                      </div>
                      <input
                        type="range"
                        min={-80}
                        max={80}
                        step={1}
                        value={-engravingOffsetY}
                        onChange={(e) => setEngravingOffsetY(-parseInt(e.target.value, 10))}
                        className="studio-range"
                      />
                    </div>

                    <div>
                      <div className="flex items-center justify-between text-xs mb-1.5">
                        <span className="font-medium text-[#4A3222] dark:text-[#EFE4D6]">
                          {t.customizer.letterSizeLabel}
                        </span>
                        <span className="text-[#705A4A] dark:text-[#BCA68E] tabular-nums">
                          {engravingFontSize}px
                        </span>
                      </div>
                      <input
                        type="range"
                        min={16}
                        max={44}
                        step={1}
                        value={engravingFontSize}
                        onChange={(e) => setEngravingFontSize(parseInt(e.target.value, 10))}
                        className="studio-range"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Live Pricing Summary & Primary Actions (Pinned below scroll container) */}
            <div className="bg-[#4A3222] dark:bg-[#2E2118] dark:border dark:border-[#4A3A2E] text-[#F9F5F0] rounded-2xl p-5 sm:p-6">
              <div className="space-y-2 text-sm pb-4 border-b border-[#F9F5F0]/15">
                <div className="flex items-center justify-between text-[#E6D7C3]">
                  <span>
                    {t.customizer.summaryBowlLine(
                      t.customizer.sizeLabels[selectedSize.id],
                      selectedSize.diameterCm,
                      selectedSize.radiusCm
                    )}
                  </span>
                  <span className="tabular-nums font-medium">{formatVnd(selectedSize.basePrice)}</span>
                </div>
                <div className="flex items-center justify-between text-[#E6D7C3]">
                  <span>{t.customizer.summaryInlayLine}</span>
                  <span className="tabular-nums font-medium text-[#9FC29D]">
                    {inlayFee > 0 ? `+${formatVnd(inlayFee)}` : t.customizer.includedLabel}
                  </span>
                </div>
                <div className="flex items-center justify-between text-[#E6D7C3]">
                  <span>{t.customizer.summaryEngravingLine}</span>
                  <span className="tabular-nums font-medium text-[#9FC29D]">
                    {engravingFee > 0 ? `+${formatVnd(engravingFee)}` : t.customizer.includedLabel}
                  </span>
                </div>
              </div>

              <div className="flex items-baseline justify-between my-4">
                <span className="text-xs uppercase tracking-[0.14em] text-[#E6D7C3]">
                  {t.customizer.customTotal}
                </span>
                <span className="text-3xl font-serif-display font-semibold tabular-nums">
                  {formatVnd(totalPrice)}
                </span>
              </div>

              <div className="flex flex-col sm:flex-row gap-2.5">
                <button
                  type="button"
                  onClick={handleAddToCart}
                  className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-[#F9F5F0] hover:bg-[#E6D7C3] text-[#4A3222] font-semibold text-sm py-3.5 px-5 transition-colors cursor-pointer"
                >
                  {justAdded ? (
                    <>
                      <Check className="w-4 h-4 text-[#5C735B]" />
                      {t.customizer.addedToBag}
                    </>
                  ) : (
                    <>
                      <ShoppingBag className="w-4 h-4" />
                      {t.customizer.addCustomToCart}
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={handleResetDesign}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#F9F5F0]/30 hover:border-[#F9F5F0] text-[#F9F5F0] font-medium text-sm py-3.5 px-4 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  {t.customizer.resetDesign}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <CircularCropModal
        isOpen={cropModalOpen}
        image={userImgRef.current}
        imageName={uploadedImageName}
        initialOffset={imgOffset}
        initialScale={imgScale}
        initialRotation={imgRotation}
        onCancel={() => setCropModalOpen(false)}
        onConfirm={({ offset, scale, rotation }) => {
          setImgOffset(offset);
          setImgScale(scale);
          setImgRotation(rotation);
          setImgOpacity(1.0);
          setBlendMode('source-over');
          setCropModalOpen(false);
        }}
      />
    </section>
  );
}
