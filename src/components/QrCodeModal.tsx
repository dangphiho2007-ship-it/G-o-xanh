import { useEffect, useRef, useState } from 'react';
import QRCode from 'qrcode';
import { Check, Copy, Download, Link2, X } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

export const GAO_XANH_PUBLIC_URL =
  'https://agent-6b26ae9df8f4fe9288--web-application-144616.netlify.app/qr-gao-xanh.svg';

const ATTACHED_QR_IMAGE = '/assets/aistudio/image_f753b788.png';
const QR_URL_STORAGE_KEY = 'gao_xanh_custom_qr_url_v3';

export function getDefaultQrUrl(): string {
  if (typeof window === 'undefined') return GAO_XANH_PUBLIC_URL;
  try {
    const saved = window.localStorage.getItem(QR_URL_STORAGE_KEY);
    if (saved && saved.trim()) return saved.trim();
  } catch {
    // ignore storage errors
  }
  return GAO_XANH_PUBLIC_URL;
}

interface QrCodeModalProps {
  isOpen: boolean;
  onClose: () => void;
  url?: string;
}

const POSTER_W = 640;
const POSTER_H = 820;

export function QrCodeModal({ isOpen, onClose, url }: QrCodeModalProps) {
  const { lang, t } = useLanguage();
  const posterCanvasRef = useRef<HTMLCanvasElement>(null);
  const [customUrl, setCustomUrl] = useState<string>(() => url || getDefaultQrUrl());
  const [copied, setCopied] = useState(false);

  const activeUrl = (customUrl || url || GAO_XANH_PUBLIC_URL).trim();
  const useProvidedImage = activeUrl === GAO_XANH_PUBLIC_URL;

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  useEffect(() => {
    try {
      if (customUrl.trim()) {
        window.localStorage.setItem(QR_URL_STORAGE_KEY, customUrl.trim());
      }
    } catch {
      // ignore storage errors
    }
  }, [customUrl]);

  useEffect(() => {
    if (!isOpen) return;
    let cancelled = false;

    const loadImage = (src: string) =>
      new Promise<HTMLImageElement>((resolve, reject) => {
        const img = new Image();
        img.onload = () => resolve(img);
        img.onerror = reject;
        img.src = src;
      });

    const drawPoster = async () => {
      const canvas = posterCanvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      canvas.width = POSTER_W;
      canvas.height = POSTER_H;

      if ('fonts' in document) {
        try {
          await Promise.all([
            document.fonts.load('700 62px "Cormorant Garamond"'),
            document.fonts.load('600 20px "Plus Jakarta Sans"'),
          ]);
        } catch {
          // ignore
        }
      }
      if (cancelled) return;

      // Soft cream card backdrop
      ctx.fillStyle = '#F9F5F0';
      ctx.fillRect(0, 0, POSTER_W, POSTER_H);

      // Subtle bamboo inner frame
      ctx.strokeStyle = '#D9C9B4';
      ctx.lineWidth = 4;
      ctx.strokeRect(24, 24, POSTER_W - 48, POSTER_H - 48);

      const qrSize = 440;
      const qrX = (POSTER_W - qrSize) / 2;
      const qrY = 86;

      ctx.fillStyle = '#FFFFFF';
      ctx.strokeStyle = '#E6D7C3';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(qrX - 18, qrY - 18, qrSize + 36, qrSize + 36, 20);
      ctx.fill();
      ctx.stroke();

      let drewProvided = false;
      if (useProvidedImage) {
        try {
          const qrImg = await loadImage(ATTACHED_QR_IMAGE);
          if (cancelled) return;
          ctx.drawImage(qrImg, qrX, qrY, qrSize, qrSize);
          drewProvided = true;
        } catch {
          drewProvided = false;
        }
      }

      if (!drewProvided) {
        const qrCanvas = document.createElement('canvas');
        await QRCode.toCanvas(qrCanvas, activeUrl, {
          width: qrSize,
          margin: 3,
          errorCorrectionLevel: 'M',
          color: {
            dark: '#000000',
            light: '#FFFFFF',
          },
        });
        if (cancelled) return;
        ctx.drawImage(qrCanvas, qrX, qrY, qrSize, qrSize);
      }

      // Sage accent rule
      ctx.fillStyle = '#5C735B';
      ctx.fillRect(POSTER_W / 2 - 44, 594, 88, 3);

      // Bold serif caption: "Web Gáo Xanh"
      ctx.fillStyle = '#2E1E14';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = '700 60px "Cormorant Garamond", Georgia, serif';
      ctx.fillText('Web Gáo Xanh', POSTER_W / 2, 656);

      // Subtitle
      ctx.fillStyle = '#5C735B';
      ctx.font = '600 20px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(t.qr.scanHint, POSTER_W / 2, 718);

      // Domain label
      ctx.fillStyle = '#705A4A';
      ctx.font = '500 14px "Plus Jakarta Sans", sans-serif';
      const displayHost = activeUrl.replace(/^https?:\/\//, '');
      const trimmedHost =
        displayHost.length > 56 ? `${displayHost.slice(0, 53)}...` : displayHost;
      ctx.fillText(trimmedHost, POSTER_W / 2, 758);
    };

    drawPoster().catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [isOpen, activeUrl, useProvidedImage, t.qr.scanHint]);

  if (!isOpen) return null;

  const handleDownload = () => {
    const canvas = posterCanvasRef.current;
    if (!canvas) return;
    const link = document.createElement('a');
    link.download = 'qr-web-gao-xanh.png';
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(activeUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="qr-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#2E1E14]/60 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-md max-h-[92vh] overflow-y-auto bg-[#F9F5F0] dark:bg-[#231B15] border border-[#D9C9B4] dark:border-[#4A3A2E] rounded-2xl shadow-2xl p-6 text-center"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label={t.qr.closeAria}
          className="absolute top-3.5 right-3.5 p-2 rounded-full text-[#4A3222] dark:text-[#EFE4D6] hover:bg-[#E6D7C3]/70 dark:hover:bg-[#33271F] transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        <h3
          id="qr-modal-title"
          className="text-3xl font-semibold text-[#2E1E14] dark:text-[#F9F5F0] leading-tight"
        >
          {t.qr.modalTitle}
        </h3>
        <p className="mt-1.5 text-xs text-[#6E5544] dark:text-[#D1BFA9] leading-relaxed max-w-xs mx-auto">
          {t.qr.modalSubtitle}
        </p>

        {/* Editable URL field */}
        <div className="mt-4 text-left">
          <label
            htmlFor="qr-url-input"
            className="block text-[11px] font-semibold uppercase tracking-[0.1em] text-[#5C735B] dark:text-[#9FC29D] mb-1"
          >
            {lang === 'vi' ? 'Đường dẫn mã QR' : 'QR Target URL'}
          </label>
          <div className="relative">
            <Link2 className="w-3.5 h-3.5 text-[#705A4A] dark:text-[#BCA68E] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id="qr-url-input"
              type="url"
              value={customUrl}
              onChange={(e) => setCustomUrl(e.target.value)}
              placeholder={GAO_XANH_PUBLIC_URL}
              className="w-full pl-8 pr-3 py-2 rounded-lg bg-[#FFFFFF] dark:bg-[#18120E] border border-[#D9C9B4] dark:border-[#4A3A2E] text-xs text-[#2E1E14] dark:text-[#F9F5F0] focus:border-[#5C735B] dark:focus:border-[#9FC29D] focus:outline-none"
            />
          </div>
        </div>

        {/* High-res canvas poster card showing the updated QR + "Web Gáo Xanh" */}
        <div className="mt-4 mx-auto w-full max-w-[290px] rounded-xl overflow-hidden border border-[#E6D7C3] dark:border-[#4A3A2E] shadow-sm bg-[#F9F5F0]">
          <canvas
            ref={posterCanvasRef}
            aria-label="QR code Web Gáo Xanh"
            className="block w-full h-auto"
          />
        </div>

        <div className="mt-4 flex flex-col sm:flex-row gap-2.5">
          <button
            type="button"
            onClick={handleDownload}
            className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-[#4A3222] dark:bg-[#6E4B33] hover:bg-[#5C735B] dark:hover:bg-[#5C735B] text-[#F9F5F0] text-sm font-semibold py-3 px-4 transition-colors cursor-pointer"
          >
            <Download className="w-4 h-4" />
            {t.qr.downloadPng}
          </button>
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#D9C9B4] dark:border-[#4A3A2E] bg-[#FFFFFF] dark:bg-[#18120E] hover:bg-[#E6D7C3]/50 dark:hover:bg-[#33271F] text-[#4A3222] dark:text-[#EFE4D6] text-sm font-semibold py-3 px-4 transition-colors cursor-pointer whitespace-nowrap"
          >
            {copied ? (
              <>
                <Check className="w-4 h-4 text-[#5C735B] dark:text-[#9FC29D]" />
                {t.qr.copied}
              </>
            ) : (
              <>
                <Copy className="w-4 h-4" />
                {t.qr.copyLink}
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
