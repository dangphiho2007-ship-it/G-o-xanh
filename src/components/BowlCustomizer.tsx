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
  Check,
  ImagePlus,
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
import {
  ASSETS,
  BOWL_SIZE_OPTIONS,
  ENGRAVING_FEE,
  ENGRAVING_FONTS,
  ENGRAVING_POSITIONS,
  IMAGE_INLAY_FEE,
} from '../data/products';
import type {
  BowlSizeId,
  EngravingFontId,
  EngravingPosition,
  ImageBlendMode,
} from '../types';
import { useCart } from '../context/CartContext';
import { useLanguage } from '../context/LanguageContext';

interface BowlCustomizerProps {
  preferredSize?: BowlSizeId | null;
}

const LOGICAL_SIZE = 600;
const MAX_ENGRAVING_CHARS = 36;

// Sample botanical illustration rendered cleanly as an inline SVG data URI
const SAMPLE_BOTANICAL_SVG = `data:image/svg+xml;utf8,${encodeURIComponent(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600">
  <rect width="600" height="600" fill="#EADCC9"/>
  <circle cx="300" cy="300" r="245" fill="none" stroke="#5C735B" stroke-width="2" opacity="0.45"/>
  <circle cx="300" cy="300" r="230" fill="none" stroke="#4A3222" stroke-width="1" stroke-dasharray="6 6" opacity="0.35"/>
  <g transform="translate(300,310)" fill="none" stroke="#3D523C" stroke-linecap="round" stroke-linejoin="round">
    <path d="M0,130 C-8,40 -4,-60 0,-155" stroke-width="6"/>
    <path d="M0,-150 C-55,-125 -95,-75 -92,-25 C-50,-40 -18,-78 0,-112" fill="#5C735B" fill-opacity="0.38" stroke-width="3.5"/>
    <path d="M0,-150 C55,-125 95,-75 92,-25 C50,-40 18,-78 0,-112" fill="#5C735B" fill-opacity="0.38" stroke-width="3.5"/>
    <path d="M0,-85 C-68,-68 -120,-12 -118,45 C-65,30 -25,-8 0,-42" fill="#5C735B" fill-opacity="0.46" stroke-width="3.5"/>
    <path d="M0,-85 C68,-68 120,-12 118,45 C65,30 25,-8 0,-42" fill="#5C735B" fill-opacity="0.46" stroke-width="3.5"/>
    <path d="M0,-15 C-70,0 -116,52 -106,104 C-56,88 -20,52 0,18" fill="#5C735B" fill-opacity="0.32" stroke-width="3.5"/>
    <path d="M0,-15 C70,0 116,52 106,104 C56,88 20,52 0,18" fill="#5C735B" fill-opacity="0.32" stroke-width="3.5"/>
  </g>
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
  // Rim outer wood bevel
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

  // Inner concave cavity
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

  // Subtle concentric organic wood striations
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, innerR, 0, Math.PI * 2);
  ctx.clip();
  ctx.strokeStyle = 'rgba(54, 30, 14, 0.18)';
  for (let i = 1; i <= 14; i++) {
    ctx.lineWidth = 1.2 + (i % 3) * 0.6;
    ctx.beginPath();
    ctx.ellipse(
      cx + Math.sin(i * 1.4) * 8,
      cy + Math.cos(i * 1.1) * 6,
      innerR * (i / 13),
      innerR * (i / 14.5),
      0.15 * i,
      0,
      Math.PI * 2
    );
    ctx.stroke();
  }
  ctx.restore();
}

/** Draws curved text symmetrically along a circular arc inside the bowl rim */
function drawCurvedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  cx: number,
  cy: number,
  radius: number,
  isTop: boolean
) {
  const chars = Array.from(text);
  if (!chars.length) return;

  const widths = chars.map((ch) => ctx.measureText(ch).width);
  const letterSpacing = Math.max(1.2, parseFloat(ctx.font) * 0.06);
  const totalWidth =
    widths.reduce((sum, w) => sum + w, 0) + Math.max(0, chars.length - 1) * letterSpacing;
  const totalAngle = totalWidth / Math.max(radius, 1);

  let angle = isTop ? -Math.PI / 2 - totalAngle / 2 : Math.PI / 2 + totalAngle / 2;

  for (let i = 0; i < chars.length; i++) {
    const ch = chars[i];
    const w = widths[i];
    const charAngle = (w + letterSpacing * (i < chars.length - 1 ? 1 : 0)) / radius;
    const midAngle = isTop ? angle + w / 2 / radius : angle - w / 2 / radius;

    ctx.save();
    ctx.translate(cx + radius * Math.cos(midAngle), cy + radius * Math.sin(midAngle));
    ctx.rotate(isTop ? midAngle + Math.PI / 2 : midAngle - Math.PI / 2);
    ctx.fillText(ch, 0, 0);
    ctx.restore();

    angle = isTop ? angle + charAngle : angle - charAngle;
  }
}

export function BowlCustomizer({ preferredSize }: BowlCustomizerProps) {
  const { addCustomBowl } = useCart();
  const { t } = useLanguage();

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const bowlImgRef = useRef<HTMLImageElement | null>(null);
  const userImgRef = useRef<HTMLImageElement | null>(null);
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

  // Configuration state
  const [sizeId, setSizeId] = useState<BowlSizeId>(preferredSize || 'medium');
  const [bowlImgReady, setBowlImgReady] = useState(false);

  // Uploaded image state
  const [uploadedImageName, setUploadedImageName] = useState<string>('');
  const [hasCustomImage, setHasCustomImage] = useState(false);
  const [imgOffset, setImgOffset] = useState({ x: 0, y: 0 });
  const [imgScale, setImgScale] = useState(1.0);
  const [imgRotation, setImgRotation] = useState(0);
  const [imgOpacity, setImgOpacity] = useState(0.86);
  const [blendMode, setBlendMode] = useState<ImageBlendMode>('multiply');

  // Engraving state
  const [engravingText, setEngravingText] = useState(t.customizer.defaultEngravingText);
  const [engravingFontId, setEngravingFontId] = useState<EngravingFontId>('script');
  const [engravingFontSize, setEngravingFontSize] = useState(28);
  const [engravingPosition, setEngravingPosition] =
    useState<EngravingPosition>('rim-bottom');

  // Interaction & feedback state
  const [isDragging, setIsDragging] = useState(false);
  const [isDropActive, setIsDropActive] = useState(false);
  const [showGuide, setShowGuide] = useState(true);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [justAdded, setJustAdded] = useState(false);
  const [fontsLoadedTick, setFontsLoadedTick] = useState(0);

  // Sync preferred size when user clicks "Customize Similar Bowl" from catalog
  useEffect(() => {
    if (preferredSize) {
      setSizeId(preferredSize);
    }
  }, [preferredSize]);

  // Preload overhead coconut bowl photo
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

  // Re-render once Google Fonts finish loading so canvas engraving uses real webfonts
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
        if (active) setFontsLoadedTick((t) => t + 1);
      });
    return () => {
      active = false;
    };
  }, []);

  const selectedSize = useMemo(
    () => BOWL_SIZE_OPTIONS.find((s) => s.id === sizeId) || BOWL_SIZE_OPTIONS[1],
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

  // Derived bowl radii in logical 600×600 canvas space
  const outerR = Math.round(252 * selectedSize.visualScale);
  const innerR = Math.round(outerR * 0.825);

  const renderCanvas = useCallback(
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

      const cx = LOGICAL_SIZE / 2;
      const cy = LOGICAL_SIZE / 2;

      // 1. Warm sand linen studio mat background
      const bgGrad = ctx.createRadialGradient(
        cx - 40,
        cy - 60,
        40,
        cx,
        cy,
        LOGICAL_SIZE * 0.72
      );
      bgGrad.addColorStop(0, '#FAF6F1');
      bgGrad.addColorStop(0.65, '#F2EBE1');
      bgGrad.addColorStop(1, '#E7DCCB');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, LOGICAL_SIZE, LOGICAL_SIZE);

      // 2. Soft grounded ambient shadow beneath the coconut bowl
      ctx.save();
      const shadowGrad = ctx.createRadialGradient(
        cx + 6,
        cy + 16,
        outerR * 0.62,
        cx + 6,
        cy + 16,
        outerR * 1.12
      );
      shadowGrad.addColorStop(0, 'rgba(54, 34, 20, 0.36)');
      shadowGrad.addColorStop(0.65, 'rgba(54, 34, 20, 0.14)');
      shadowGrad.addColorStop(1, 'rgba(54, 34, 20, 0)');
      ctx.fillStyle = shadowGrad;
      ctx.beginPath();
      ctx.arc(cx + 6, cy + 16, outerR * 1.12, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // 3. Draw real overhead coconut bowl photo (clipped cleanly to its outer circular silhouette)
      const bowlImg = bowlImgRef.current;
      const drawBowlPhoto = (alpha = 1, composite: GlobalCompositeOperation = 'source-over') => {
        if (!bowlImg) return false;
        const srcW = bowlImg.naturalWidth;
        const srcH = bowlImg.naturalHeight;
        // Measured from generated coconut_bowl_overhead image:
        // center ~ (0.495, 0.492), outer rim radius ~ 0.300 of image width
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

      // 4. Inner concave clipping mask for uploaded image + lighting overlay + engraving
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, innerR, 0, Math.PI * 2);
      ctx.clip();

      const userImg = userImgRef.current;
      if (hasCustomImage && userImg) {
        // Compute base cover size so scale=1 fills the inner circle cleanly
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
        ctx.drawImage(userImg, -finalW / 2, -finalH / 2, finalW, finalH);
        ctx.restore();

        // Subtle wood-grain texture pass back over the uploaded artwork
        if (bowlImg) {
          drawBowlPhoto(0.2, 'soft-light');
        }

        // Concave bowl interior radial depth & rim shadow overlay
        const cavityShadow = ctx.createRadialGradient(
          cx - innerR * 0.14,
          cy - innerR * 0.14,
          innerR * 0.18,
          cx,
          cy,
          innerR
        );
        cavityShadow.addColorStop(0, 'rgba(30, 18, 9, 0.02)');
        cavityShadow.addColorStop(0.58, 'rgba(30, 18, 9, 0.14)');
        cavityShadow.addColorStop(0.86, 'rgba(28, 16, 7, 0.34)');
        cavityShadow.addColorStop(1, 'rgba(22, 12, 5, 0.56)');
        ctx.fillStyle = cavityShadow;
        ctx.fillRect(cx - innerR, cy - innerR, innerR * 2, innerR * 2);

        // Directional top-left highlight to sell spherical concavity
        const lightSheen = ctx.createLinearGradient(
          cx - innerR,
          cy - innerR,
          cx + innerR,
          cy + innerR
        );
        lightSheen.addColorStop(0, 'rgba(255, 240, 215, 0.16)');
        lightSheen.addColorStop(0.45, 'rgba(255, 240, 215, 0)');
        lightSheen.addColorStop(1, 'rgba(24, 14, 6, 0.22)');
        ctx.fillStyle = lightSheen;
        ctx.fillRect(cx - innerR, cy - innerR, innerR * 2, innerR * 2);
      }

      // Soft inner rim ambient occlusion ring
      ctx.beginPath();
      ctx.arc(cx, cy, innerR, 0, Math.PI * 2);
      ctx.lineWidth = 6;
      ctx.strokeStyle = 'rgba(26, 14, 6, 0.38)';
      ctx.stroke();

      // 5. Laser-Engraved Name / Text Effect
      if (trimmedText) {
        const scaledFontSize = Math.round(engravingFontSize * selectedSize.visualScale);
        ctx.font = `${selectedFont.weight} ${scaledFontSize}px ${selectedFont.family}`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';

        const drawTextLayer = (
          offsetX: number,
          offsetY: number,
          fillStyle: string,
          alpha: number
        ) => {
          ctx.save();
          ctx.globalAlpha = alpha;
          ctx.fillStyle = fillStyle;
          if (engravingPosition === 'center') {
            ctx.fillText(trimmedText, cx + offsetX, cy + offsetY, innerR * 1.55);
          } else {
            const isTop = engravingPosition === 'rim-top';
            const arcRadius = innerR * (isTop ? 0.72 : 0.73);
            drawCurvedText(ctx, trimmedText, cx + offsetX, cy + offsetY, arcRadius, isTop);
          }
          ctx.restore();
        };

        // Pass 1: lower light wood inner bevel catchlight
        drawTextLayer(0, 1.2, 'rgba(245, 214, 178, 0.55)', 0.75);
        // Pass 2: upper recessed dark shadow edge
        drawTextLayer(0, -0.9, 'rgba(20, 10, 4, 0.6)', 0.65);
        // Pass 3: primary charred laser-engraved wood tone
        drawTextLayer(0, 0, '#2B180C', 0.9);
      }

      ctx.restore(); // end inner circle clip

      // 6. Subtle live guides (hidden during clean snapshot export)
      if (includeGuides && showGuide) {
        ctx.save();
        ctx.beginPath();
        ctx.arc(cx, cy, innerR, 0, Math.PI * 2);
        ctx.setLineDash([5, 5]);
        ctx.lineWidth = isDragging ? 1.8 : 1.2;
        ctx.strokeStyle = isDragging
          ? 'rgba(255, 250, 240, 0.85)'
          : 'rgba(249, 245, 240, 0.5)';
        ctx.stroke();
        ctx.restore();

        // Subtle diameter dimension caliper along bottom of studio mat
        const barY = cy + outerR + 26;
        if (barY < LOGICAL_SIZE - 16) {
          ctx.save();
          ctx.strokeStyle = 'rgba(74, 50, 34, 0.42)';
          ctx.fillStyle = '#4A3222';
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
          ctx.fillStyle = '#F2EBE1';
          ctx.fillRect(cx - tw / 2 - 10, barY - 9, tw + 20, 18);
          ctx.fillStyle = '#4A3222';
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
      engravingFontSize,
      engravingPosition,
      fontsLoadedTick,
      hasCustomImage,
      imgOffset.x,
      imgOffset.y,
      imgOpacity,
      imgRotation,
      imgScale,
      innerR,
      isDragging,
      outerR,
      selectedFont,
      selectedSize,
      showGuide,
      t.customizer.caliperInner,
      trimmedText,
    ]
  );

  useEffect(() => {
    renderCanvas(true);
  }, [renderCanvas]);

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
        setImgOpacity(0.86);
        setBlendMode('multiply');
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

  const handleSampleArt = () => {
    setUploadError(null);
    const img = new Image();
    img.onload = () => {
      userImgRef.current = img;
      setUploadedImageName(t.customizer.sampleArtName);
      setHasCustomImage(true);
      setImgOffset({ x: 0, y: 0 });
      setImgScale(1.05);
      setImgRotation(0);
      setImgOpacity(0.88);
      setBlendMode('multiply');
    };
    img.src = SAMPLE_BOTANICAL_SVG;
  };

  const handleRemoveImage = () => {
    userImgRef.current = null;
    setHasCustomImage(false);
    setUploadedImageName('');
    setImgOffset({ x: 0, y: 0 });
    setImgScale(1);
    setImgRotation(0);
    setUploadError(null);
  };

  const handleResetDesign = () => {
    handleRemoveImage();
    setSizeId('medium');
    setEngravingText('');
    setEngravingFontId('script');
    setEngravingFontSize(28);
    setEngravingPosition('rim-bottom');
  };

  // Drag & drop upload directly onto the canvas wrapper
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

  // Unified pointer events for mouse + touch dragging of the uploaded image
  const handlePointerDown = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    if (!hasCustomImage) return;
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
    const canvas = canvasRef.current;
    if (!canvas) return;

    // Render clean snapshot without dashed guides/dimension bar, then restore preview
    renderCanvas(false);
    let snapshot: string = ASSETS.overheadBowl;
    try {
      snapshot = canvas.toDataURL('image/png');
    } catch {
      snapshot = ASSETS.overheadBowl;
    }
    renderCanvas(true);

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
        engravingText: trimmedText,
        engravingFontId: engravingFontId,
        engravingFontLabel: t.customizer.fontFull[engravingFontId],
        engravingPositionId: engravingPosition,
        engravingPositionLabel: t.customizer.placementFull[engravingPosition],
        blendMode,
      },
    });

    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1800);
  };

  return (
    <section
      id="customizer"
      className="py-20 md:py-28 px-4 sm:px-6 lg:px-10 bg-[#F2EBE1] border-y border-[#D9C9B4]"
    >
      <div className="max-w-7xl mx-auto">
        {/* Section Heading */}
        <Reveal className="max-w-2xl mb-10 md:mb-14">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#5C735B] mb-2">
            {t.customizer.eyebrow}
          </p>
          <h2 className="text-4xl sm:text-5xl font-semibold text-[#2E1E14] leading-[1.06] tracking-tight">
            {t.customizer.title}
          </h2>
          <p className="mt-3 text-[15px] sm:text-base text-[#6E5544] leading-relaxed">
            {t.customizer.subtitle}
          </p>
        </Reveal>

        {/* Main 2-Column Studio Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Left: Live HTML5 Canvas Workbench */}
          <div className="lg:col-span-7 lg:sticky lg:top-24">
            <div
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              className={`relative rounded-2xl overflow-hidden bg-[#F2EBE1] border transition-colors ${
                isDropActive ? 'border-[#5C735B] ring-2 ring-[#5C735B]/30' : 'border-[#D9C9B4]'
              }`}
            >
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
                  hasCustomImage
                    ? isDragging
                      ? 'cursor-grabbing'
                      : 'cursor-grab'
                    : 'cursor-default'
                }`}
              />

              {/* Subtle dropzone prompt while dragging a file over canvas */}
              {isDropActive && (
                <div className="absolute inset-0 bg-[#4A3222]/55 backdrop-blur-[2px] flex flex-col items-center justify-center text-[#F9F5F0] pointer-events-none">
                  <ImagePlus className="w-10 h-10 mb-2" />
                  <p className="text-base font-medium">{t.customizer.dropOverlay}</p>
                </div>
              )}

              {/* Subtle interactive drag hint bar beneath canvas */}
              <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 bg-[#F9F5F0] border-t border-[#D9C9B4] text-xs text-[#6E5544]">
                <div className="flex items-center gap-2">
                  <Move className="w-3.5 h-3.5 text-[#5C735B]" />
                  <span>
                    {hasCustomImage
                      ? t.customizer.dragHintWithImage
                      : t.customizer.dragHintEmpty}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setShowGuide((g) => !g)}
                  className="font-medium text-[#4A3222] hover:text-[#5C735B] transition-colors whitespace-nowrap cursor-pointer"
                >
                  {showGuide ? t.customizer.hideGuide : t.customizer.showGuide}
                </button>
              </div>
            </div>
          </div>

          {/* Right: Controls & Live Order Summary */}
          <div className="lg:col-span-5 flex flex-col gap-6">
            {/* Step 1: Bowl Size & Radius */}
            <div className="bg-[#F9F5F0] border border-[#D9C9B4] rounded-2xl p-5 sm:p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xl font-semibold text-[#2E1E14]">{t.customizer.step1Title}</h3>
                <span className="text-xs font-medium text-[#5C735B] tabular-nums">
                  Ø {selectedSize.diameterCm} cm / {t.customizer.radiusShort} {selectedSize.radiusCm} cm
                </span>
              </div>

              <div className="grid grid-cols-3 gap-2.5">
                {BOWL_SIZE_OPTIONS.map((opt) => {
                  const active = opt.id === sizeId;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setSizeId(opt.id)}
                      className={`text-left rounded-xl p-3 border transition-all cursor-pointer ${
                        active
                          ? 'bg-[#4A3222] text-[#F9F5F0] border-[#4A3222] shadow-sm'
                          : 'bg-[#F9F5F0] text-[#4A3222] border-[#D9C9B4] hover:border-[#4A3222]/60'
                      }`}
                    >
                      <div className="text-sm font-semibold">{t.customizer.sizeLabels[opt.id]}</div>
                      <div
                        className={`text-[11px] tabular-nums mt-0.5 ${
                          active ? 'text-[#E6D7C3]' : 'text-[#705A4A]'
                        }`}
                      >
                        {opt.diameterCm}cm · r {opt.radiusCm}cm
                      </div>
                      <div
                        className={`text-xs font-semibold tabular-nums mt-2 ${
                          active ? 'text-[#F9F5F0]' : 'text-[#4A3222]'
                        }`}
                      >
                        ${opt.basePrice}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Step 2: Custom Image Upload (Inside Bowl) */}
            <div className="bg-[#F9F5F0] border border-[#D9C9B4] rounded-2xl p-5 sm:p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xl font-semibold text-[#2E1E14]">{t.customizer.step2Title}</h3>
                <span className="text-xs font-medium text-[#705A4A] tabular-nums">
                  +${IMAGE_INLAY_FEE}
                </span>
              </div>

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
                    className="w-full rounded-xl border-2 border-dashed border-[#CBB69D] bg-[#F2EBE1]/60 hover:bg-[#E6D7C3]/55 hover:border-[#5C735B] transition-colors py-6 px-4 flex flex-col items-center justify-center text-center cursor-pointer"
                  >
                    <ImagePlus className="w-6 h-6 text-[#5C735B] mb-2" />
                    <span className="text-sm font-semibold text-[#4A3222]">
                      {t.customizer.uploadButtonTitle}
                    </span>
                    <span className="text-xs text-[#705A4A] mt-1">
                      {t.customizer.uploadButtonHint(selectedSize.radiusCm)}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={handleSampleArt}
                    className="self-start inline-flex items-center gap-1.5 text-xs font-semibold text-[#5C735B] hover:text-[#475B46] transition-colors cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    {t.customizer.sampleArtBtn}
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  {/* Active file strip */}
                  <div className="flex items-center justify-between gap-3 rounded-lg bg-[#F2EBE1] border border-[#D9C9B4] px-3 py-2">
                    <span className="text-xs font-medium text-[#4A3222] truncate">
                      {uploadedImageName}
                    </span>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="text-xs font-semibold text-[#5C735B] hover:text-[#475B46] cursor-pointer"
                      >
                        {t.customizer.replaceImage}
                      </button>
                      <button
                        type="button"
                        onClick={handleRemoveImage}
                        aria-label={t.customizer.removeImageAria}
                        className="p-1 text-[#705A4A] hover:text-[#8C3B2B] transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Zoom Slider */}
                  <div>
                    <div className="flex items-center justify-between text-xs mb-1.5">
                      <span className="font-medium text-[#4A3222]">{t.customizer.zoomLabel}</span>
                      <span className="text-[#705A4A] tabular-nums">
                        {Math.round(imgScale * 100)}%
                      </span>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <button
                        type="button"
                        aria-label={t.customizer.zoomOutAria}
                        onClick={() => setImgScale((v) => Math.max(0.4, +(v - 0.1).toFixed(2)))}
                        className="p-1.5 rounded-md border border-[#D9C9B4] hover:bg-[#E6D7C3] text-[#4A3222] cursor-pointer"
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
                        className="p-1.5 rounded-md border border-[#D9C9B4] hover:bg-[#E6D7C3] text-[#4A3222] cursor-pointer"
                      >
                        <ZoomIn className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Rotation Slider */}
                  <div>
                    <div className="flex items-center justify-between text-xs mb-1.5">
                      <span className="font-medium text-[#4A3222]">{t.customizer.rotateLabel}</span>
                      <span className="text-[#705A4A] tabular-nums">{imgRotation}°</span>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <button
                        type="button"
                        aria-label={t.customizer.rotateLeftAria}
                        onClick={() => setImgRotation((r) => Math.max(-180, r - 15))}
                        className="p-1.5 rounded-md border border-[#D9C9B4] hover:bg-[#E6D7C3] text-[#4A3222] cursor-pointer"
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
                        className="p-1.5 rounded-md border border-[#D9C9B4] hover:bg-[#E6D7C3] text-[#4A3222] cursor-pointer"
                      >
                        <RotateCw className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Blend Mode & Opacity */}
                  <div className="grid grid-cols-2 gap-3 pt-1">
                    <div>
                      <span className="block text-xs font-medium text-[#4A3222] mb-1.5">
                        {t.customizer.blendLabel}
                      </span>
                      <div className="grid grid-cols-3 gap-1 p-0.5 rounded-lg bg-[#E6D7C3]/70">
                        {(['multiply', 'overlay', 'source-over'] as const).map((modeId) => (
                          <button
                            key={modeId}
                            type="button"
                            onClick={() => setBlendMode(modeId)}
                            className={`py-1.5 text-[11px] font-semibold rounded-md transition-colors cursor-pointer ${
                              blendMode === modeId
                                ? 'bg-[#F9F5F0] text-[#4A3222] shadow-sm'
                                : 'text-[#6E5544] hover:text-[#4A3222]'
                            }`}
                          >
                            {t.customizer.blendModes[modeId]}
                          </button>
                        ))}
                      </div>
                    </div>
                    <div>
                      <div className="flex items-center justify-between text-xs mb-1.5">
                        <span className="font-medium text-[#4A3222]">
                          {t.customizer.opacityLabel}
                        </span>
                        <span className="text-[#705A4A] tabular-nums">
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
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5C735B] hover:text-[#475B46] cursor-pointer"
                  >
                    <AlignCenter className="w-3.5 h-3.5" />
                    {t.customizer.recenterBtn}
                  </button>
                </div>
              )}

              {uploadError && (
                <p className="mt-2.5 text-xs font-medium text-[#8C3B2B]">{uploadError}</p>
              )}
            </div>

            {/* Step 3: Custom Laser Engraving */}
            <div className="bg-[#F9F5F0] border border-[#D9C9B4] rounded-2xl p-5 sm:p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xl font-semibold text-[#2E1E14]">{t.customizer.step3Title}</h3>
                <span className="text-xs font-medium text-[#705A4A] tabular-nums">
                  +${ENGRAVING_FEE}
                </span>
              </div>

              <div className="space-y-4">
                <div>
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <label htmlFor="engraving-input" className="font-medium text-[#4A3222]">
                      {t.customizer.engravingInputLabel}
                    </label>
                    <span className="text-[#705A4A] tabular-nums">
                      {engravingText.length}/{MAX_ENGRAVING_CHARS}
                    </span>
                  </div>
                  <div className="relative">
                    <Type className="w-4 h-4 text-[#705A4A] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="engraving-input"
                      type="text"
                      maxLength={MAX_ENGRAVING_CHARS}
                      value={engravingText}
                      onChange={(e) => setEngravingText(e.target.value)}
                      placeholder={t.customizer.engravingPlaceholder}
                      className="w-full pl-9 pr-3 py-2.5 rounded-lg bg-[#FFFFFF] border border-[#D9C9B4] text-sm text-[#2E1E14] placeholder:text-[#A4907E] focus:border-[#5C735B] focus:outline-none"
                    />
                  </div>
                </div>

                {/* Font selector */}
                <div>
                  <span className="block text-xs font-medium text-[#4A3222] mb-1.5">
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
                              ? 'bg-[#4A3222] text-[#F9F5F0] border-[#4A3222]'
                              : 'bg-[#FFFFFF] text-[#4A3222] border-[#D9C9B4] hover:border-[#4A3222]/60'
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

                {/* Position + Font Size */}
                <div className="space-y-3">
                  <div>
                    <span className="block text-xs font-medium text-[#4A3222] mb-1.5">
                      {t.customizer.placementLabel}
                    </span>
                    <div className="grid grid-cols-3 gap-1 p-0.5 rounded-lg bg-[#E6D7C3]/70">
                      {ENGRAVING_POSITIONS.map((pos) => (
                        <button
                          key={pos.id}
                          type="button"
                          onClick={() => setEngravingPosition(pos.id)}
                          className={`py-1.5 px-1 text-[11px] font-semibold rounded-md transition-colors whitespace-nowrap truncate cursor-pointer ${
                            engravingPosition === pos.id
                              ? 'bg-[#F9F5F0] text-[#4A3222] shadow-sm'
                              : 'text-[#6E5544] hover:text-[#4A3222]'
                          }`}
                        >
                          {t.customizer.placementShort[pos.id]}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between text-xs mb-1.5">
                      <span className="font-medium text-[#4A3222]">
                        {t.customizer.letterSizeLabel}
                      </span>
                      <span className="text-[#705A4A] tabular-nums">{engravingFontSize}px</span>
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

            {/* Live Pricing Summary & Primary Actions */}
            <div className="bg-[#4A3222] text-[#F9F5F0] rounded-2xl p-5 sm:p-6">
              <div className="space-y-2 text-sm pb-4 border-b border-[#F9F5F0]/15">
                <div className="flex items-center justify-between text-[#E6D7C3]">
                  <span>
                    {t.customizer.summaryBowlLine(
                      t.customizer.sizeLabels[selectedSize.id],
                      selectedSize.diameterCm,
                      selectedSize.radiusCm
                    )}
                  </span>
                  <span className="tabular-nums font-medium">${selectedSize.basePrice}.00</span>
                </div>
                <div className="flex items-center justify-between text-[#E6D7C3]">
                  <span>{t.customizer.summaryInlayLine}</span>
                  <span className="tabular-nums font-medium">
                    {inlayFee > 0 ? `+$${inlayFee}.00` : '—'}
                  </span>
                </div>
                <div className="flex items-center justify-between text-[#E6D7C3]">
                  <span>{t.customizer.summaryEngravingLine}</span>
                  <span className="tabular-nums font-medium">
                    {engravingFee > 0 ? `+$${engravingFee}.00` : '—'}
                  </span>
                </div>
              </div>

              <div className="flex items-baseline justify-between my-4">
                <span className="text-xs uppercase tracking-[0.14em] text-[#E6D7C3]">
                  {t.customizer.customTotal}
                </span>
                <span className="text-3xl font-serif-display font-semibold tabular-nums">
                  ${totalPrice}.00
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
    </section>
  );
}
