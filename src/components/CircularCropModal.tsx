import { useCallback, useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import {
  AlignCenter,
  Check,
  Move,
  RotateCcw,
  RotateCw,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

export const BASE_INNER_R = Math.round(252 * 0.825); // 208px in BowlCustomizer logical space

interface CircularCropModalProps {
  isOpen: boolean;
  image: HTMLImageElement | null;
  imageName: string;
  initialOffset: { x: number; y: number };
  initialScale: number;
  initialRotation: number;
  onCancel: () => void;
  onConfirm: (result: {
    offset: { x: number; y: number };
    scale: number;
    rotation: number;
  }) => void;
}

const MODAL_CANVAS_SIZE = 420;
const CROP_R = 164;

export function CircularCropModal({
  isOpen,
  image,
  imageName,
  initialOffset,
  initialScale,
  initialRotation,
  onCancel,
  onConfirm,
}: CircularCropModalProps) {
  const { lang } = useLanguage();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const dragRef = useRef({
    active: false,
    pointerId: -1,
    startX: 0,
    startY: 0,
    origX: 0,
    origY: 0,
  });

  const [offset, setOffset] = useState(initialOffset);
  const [scale, setScale] = useState(initialScale);
  const [rotation, setRotation] = useState(initialRotation);
  const [isDragging, setIsDragging] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setOffset(initialOffset);
    setScale(initialScale);
    setRotation(initialRotation);
  }, [isOpen, initialOffset, initialScale, initialRotation]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCancel();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onCancel]);

  const drawCropper = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas || !image) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const target = MODAL_CANVAS_SIZE * dpr;
    if (canvas.width !== target || canvas.height !== target) {
      canvas.width = target;
      canvas.height = target;
    }

    ctx.save();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const cx = MODAL_CANVAS_SIZE / 2;
    const cy = MODAL_CANVAS_SIZE / 2;
    const ratio = CROP_R / BASE_INNER_R;

    // 1. Neutral dark studio background
    ctx.fillStyle = '#18130F';
    ctx.fillRect(0, 0, MODAL_CANVAS_SIZE, MODAL_CANVAS_SIZE);

    // Compute exact cover dimensions matching BowlCustomizer
    const minFit = Math.max(
      (CROP_R * 2) / image.naturalWidth,
      (CROP_R * 2) / image.naturalHeight
    );
    const drawW = image.naturalWidth * minFit * scale;
    const drawH = image.naturalHeight * minFit * scale;
    const tx = cx + offset.x * ratio;
    const ty = cy + offset.y * ratio;

    // 2. Draw full image dimmed slightly outside the crop circle so user sees the entire picture
    ctx.save();
    ctx.globalAlpha = 0.42;
    ctx.translate(tx, ty);
    ctx.rotate((rotation * Math.PI) / 180);
    ctx.drawImage(image, -drawW / 2, -drawH / 2, drawW, drawH);
    ctx.restore();

    // 3. Dark vignette mask outside circular aperture
    ctx.save();
    ctx.fillStyle = 'rgba(18, 13, 10, 0.55)';
    ctx.beginPath();
    ctx.rect(0, 0, MODAL_CANVAS_SIZE, MODAL_CANVAS_SIZE);
    ctx.arc(cx, cy, CROP_R, 0, Math.PI * 2, true);
    ctx.fill();
    ctx.restore();

    // 4. Crisp full-brightness circular image preview inside crop lens
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, CROP_R, 0, Math.PI * 2);
    ctx.clip();

    ctx.translate(tx, ty);
    ctx.rotate((rotation * Math.PI) / 180);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(image, -drawW / 2, -drawH / 2, drawW, drawH);
    ctx.restore();

    // 5. Circular Grid Overlay (concentric circles + crosshair + diagonals)
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, CROP_R, 0, Math.PI * 2);
    ctx.clip();

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.42)';
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 4]);

    // Concentric rings
    ctx.beginPath();
    ctx.arc(cx, cy, CROP_R * 0.66, 0, Math.PI * 2);
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(cx, cy, CROP_R * 0.33, 0, Math.PI * 2);
    ctx.stroke();

    // Crosshair lines
    ctx.beginPath();
    ctx.moveTo(cx - CROP_R, cy);
    ctx.lineTo(cx + CROP_R, cy);
    ctx.moveTo(cx, cy - CROP_R);
    ctx.lineTo(cx, cy + CROP_R);
    ctx.stroke();

    // Subtle 45° diagonal lines
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
    const diag = CROP_R * Math.SQRT1_2;
    ctx.beginPath();
    ctx.moveTo(cx - diag, cy - diag);
    ctx.lineTo(cx + diag, cy + diag);
    ctx.moveTo(cx + diag, cy - diag);
    ctx.lineTo(cx - diag, cy + diag);
    ctx.stroke();

    ctx.setLineDash([]);

    // Center focus dot
    ctx.beginPath();
    ctx.arc(cx, cy, 3.5, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
    ctx.fill();
    ctx.strokeStyle = '#2E1E14';
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.restore();

    // 6. Crisp outer golden-cream circular frame with degree tick marks
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, CROP_R, 0, Math.PI * 2);
    ctx.strokeStyle = '#F9F5F0';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(cx, cy, CROP_R + 4, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(230, 215, 195, 0.5)';
    ctx.lineWidth = 1;
    ctx.stroke();

    // 12 compass tick marks along outer rim
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6;
      const len = i % 3 === 0 ? 10 : 5;
      ctx.beginPath();
      ctx.moveTo(cx + (CROP_R + 2) * Math.cos(a), cy + (CROP_R + 2) * Math.sin(a));
      ctx.lineTo(cx + (CROP_R + 2 + len) * Math.cos(a), cy + (CROP_R + 2 + len) * Math.sin(a));
      ctx.strokeStyle = i % 3 === 0 ? '#E6D7C3' : 'rgba(230, 215, 195, 0.45)';
      ctx.lineWidth = i % 3 === 0 ? 2 : 1;
      ctx.stroke();
    }
    ctx.restore();

    ctx.restore();
  }, [image, offset.x, offset.y, rotation, scale]);

  useEffect(() => {
    if (isOpen) drawCropper();
  }, [isOpen, drawCropper]);

  if (!isOpen || !image) return null;

  const handlePointerDown = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.setPointerCapture(e.pointerId);
    dragRef.current = {
      active: true,
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      origX: offset.x,
      origY: offset.y,
    };
    setIsDragging(true);
  };

  const handlePointerMove = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    if (!dragRef.current.active || dragRef.current.pointerId !== e.pointerId) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const cssToLogical = MODAL_CANVAS_SIZE / Math.max(rect.width, 1);
    const ratioToBase = BASE_INNER_R / CROP_R;
    const dx = (e.clientX - dragRef.current.startX) * cssToLogical * ratioToBase;
    const dy = (e.clientY - dragRef.current.startY) * cssToLogical * ratioToBase;
    const maxOffset = BASE_INNER_R * 1.45;
    setOffset({
      x: Math.max(-maxOffset, Math.min(maxOffset, dragRef.current.origX + dx)),
      y: Math.max(-maxOffset, Math.min(maxOffset, dragRef.current.origY + dy)),
    });
  };

  const handlePointerEnd = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    if (dragRef.current.pointerId === e.pointerId) {
      dragRef.current.active = false;
      setIsDragging(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="circle-crop-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#18120E]/75 backdrop-blur-sm"
      onClick={onCancel}
    >
      <div
        className="w-full max-w-lg max-h-[94vh] overflow-y-auto rounded-2xl bg-[#F9F5F0] dark:bg-[#231B15] border border-[#D9C9B4] dark:border-[#4A3A2E] shadow-2xl p-5 sm:p-6"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3 mb-4">
          <div>
            <h3
              id="circle-crop-title"
              className="text-2xl sm:text-3xl font-semibold text-[#2E1E14] dark:text-[#F9F5F0] leading-tight"
            >
              {lang === 'vi' ? 'Chọn vùng hình tròn' : 'Select Circular Area'}
            </h3>
            <p className="mt-1 text-xs text-[#6E5544] dark:text-[#D1BFA9]">
              {lang === 'vi'
                ? 'Kéo ảnh, phóng to hoặc xoay để lấy đúng phần bạn muốn in lên lòng chén.'
                : 'Drag, zoom, or rotate your photo to frame the exact circle inside the bowl.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onCancel}
            aria-label={lang === 'vi' ? 'Đóng' : 'Close'}
            className="p-2 rounded-full text-[#4A3222] dark:text-[#EFE4D6] hover:bg-[#E6D7C3]/70 dark:hover:bg-[#33271F] cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Interactive Circular Grid Canvas */}
        <div className="relative mx-auto w-full max-w-[380px] rounded-2xl overflow-hidden border border-[#D9C9B4] dark:border-[#4A3A2E] bg-[#18130F] shadow-inner">
          <canvas
            ref={canvasRef}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerEnd}
            onPointerCancel={handlePointerEnd}
            className={`block w-full aspect-square touch-none select-none ${
              isDragging ? 'cursor-grabbing' : 'cursor-grab'
            }`}
          />
          <div className="flex items-center justify-between gap-2 px-3 py-2 bg-[#231B15]/95 text-[#E6D7C3] text-[11px]">
            <span className="inline-flex items-center gap-1.5 truncate">
              <Move className="w-3 h-3 text-[#8AB089] shrink-0" />
              <span className="truncate">{imageName}</span>
            </span>
            <button
              type="button"
              onClick={() => {
                setOffset({ x: 0, y: 0 });
                setScale(1.0);
                setRotation(0);
              }}
              className="inline-flex items-center gap-1 text-[#9FC29D] hover:text-[#FFFFFF] font-semibold shrink-0 cursor-pointer"
            >
              <AlignCenter className="w-3 h-3" />
              {lang === 'vi' ? 'Căn giữa' : 'Center'}
            </button>
          </div>
        </div>

        {/* Zoom & Rotate Controls */}
        <div className="mt-4 space-y-3">
          <div>
            <div className="flex items-center justify-between text-xs mb-1">
              <span className="font-semibold text-[#4A3222] dark:text-[#EFE4D6]">
                {lang === 'vi' ? 'Phóng to / thu nhỏ' : 'Zoom'}
              </span>
              <span className="text-[#705A4A] dark:text-[#BCA68E] tabular-nums">
                {Math.round(scale * 100)}%
              </span>
            </div>
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                aria-label={lang === 'vi' ? 'Thu nhỏ' : 'Zoom out'}
                onClick={() => setScale((v) => Math.max(0.6, +(v - 0.1).toFixed(2)))}
                className="p-1.5 rounded-lg border border-[#D9C9B4] dark:border-[#4A3A2E] text-[#4A3222] dark:text-[#EFE4D6] hover:bg-[#E6D7C3]/70 dark:hover:bg-[#33271F] cursor-pointer"
              >
                <ZoomOut className="w-3.5 h-3.5" />
              </button>
              <input
                type="range"
                min={0.6}
                max={3.0}
                step={0.02}
                value={scale}
                onChange={(e) => setScale(parseFloat(e.target.value))}
                className="studio-range"
              />
              <button
                type="button"
                aria-label={lang === 'vi' ? 'Phóng to' : 'Zoom in'}
                onClick={() => setScale((v) => Math.min(3.0, +(v + 0.1).toFixed(2)))}
                className="p-1.5 rounded-lg border border-[#D9C9B4] dark:border-[#4A3A2E] text-[#4A3222] dark:text-[#EFE4D6] hover:bg-[#E6D7C3]/70 dark:hover:bg-[#33271F] cursor-pointer"
              >
                <ZoomIn className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between text-xs mb-1">
              <span className="font-semibold text-[#4A3222] dark:text-[#EFE4D6]">
                {lang === 'vi' ? 'Xoay ảnh' : 'Rotate'}
              </span>
              <span className="text-[#705A4A] dark:text-[#BCA68E] tabular-nums">{rotation}°</span>
            </div>
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                aria-label={lang === 'vi' ? 'Xoay trái' : 'Rotate left'}
                onClick={() => setRotation((r) => Math.max(-180, r - 15))}
                className="p-1.5 rounded-lg border border-[#D9C9B4] dark:border-[#4A3A2E] text-[#4A3222] dark:text-[#EFE4D6] hover:bg-[#E6D7C3]/70 dark:hover:bg-[#33271F] cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
              <input
                type="range"
                min={-180}
                max={180}
                step={1}
                value={rotation}
                onChange={(e) => setRotation(parseInt(e.target.value, 10))}
                className="studio-range"
              />
              <button
                type="button"
                aria-label={lang === 'vi' ? 'Xoay phải' : 'Rotate right'}
                onClick={() => setRotation((r) => Math.min(180, r + 15))}
                className="p-1.5 rounded-lg border border-[#D9C9B4] dark:border-[#4A3A2E] text-[#4A3222] dark:text-[#EFE4D6] hover:bg-[#E6D7C3]/70 dark:hover:bg-[#33271F] cursor-pointer"
              >
                <RotateCw className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="mt-5 flex gap-2.5">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-xl border border-[#D9C9B4] dark:border-[#4A3A2E] bg-[#FFFFFF] dark:bg-[#18120E] hover:bg-[#E6D7C3]/60 dark:hover:bg-[#33271F] text-[#4A3222] dark:text-[#EFE4D6] text-sm font-semibold px-4 py-3 transition-colors cursor-pointer"
          >
            {lang === 'vi' ? 'Hủy' : 'Cancel'}
          </button>
          <button
            type="button"
            onClick={() => onConfirm({ offset, scale, rotation })}
            className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-[#4A3222] dark:bg-[#6E4B33] hover:bg-[#5C735B] dark:hover:bg-[#5C735B] text-[#F9F5F0] text-sm font-semibold py-3 px-4 transition-colors cursor-pointer"
          >
            <Check className="w-4 h-4" />
            {lang === 'vi' ? 'Áp dụng hình tròn này' : 'Apply Circular Crop'}
          </button>
        </div>
      </div>
    </div>
  );
}
