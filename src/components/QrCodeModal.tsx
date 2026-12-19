import { useEffect, useRef, useState } from 'react';
import QRCode from 'qrcode';
import { Check, Copy, Download, Link2, X } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

export const GAO_XANH_FALLBACK_URL =
  'https://ais-pre-lt7ecbqgwn5swc3fxkqsjc-1025428724943.asia-northeast1.run.app';

const QR_URL_STORAGE_KEY = 'gao_xanh_custom_qr_url_v1';

export function getDefaultQrUrl(): string {
  if (typeof window === 'undefined') return GAO_XANH_FALLBACK_URL;
  try {
    const saved = window.localStorage.getItem(QR_URL_STORAGE_KEY);
    if (saved && saved.trim()) return saved.trim();
  } catch {
    // ignore storage errors
  }
  const host = window.location.hostname;
  const isAiStudioPreview =
    host.includes('ais-dev-') || host.includes('ais-pre-') || host === 'localhost' || host === '127.0.0.1';
  if (!isAiStudioPreview) {
    return window.location.origin;
  }
  return GAO_XANH_FALLBACK_URL;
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

  const activeUrl = (customUrl || url || GAO_XANH_FALLBACK_URL).trim();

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

      // Generate maximum-contrast pure black/white QR for effortless phone scanning
      const qrCanvas = document.createElement('canvas');
      await QRCode.toCanvas(qrCanvas, activeUrl, {
        width: 440,
        margin: 3,
        errorCorrectionLevel: 'M',
        color: {
          dark: '#000000',
          light: '#FFFFFF',
        },
      });
      if (cancelled) return;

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

      ctx.drawImage(qrCanvas, qrX, qrY, qrSize, qrSize);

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
      ctx.font = '500 15px "Plus Jakarta Sans", sans-serif';
      const displayHost = activeUrl.replace(/^https?:\/\//, '');
      const trimmedHost =
        displayHost.length > 52 ? `${displayHost.slice(0, 49)}...` : displayHost;
      ctx.fillText(trimmedHost, POSTER_W / 2, 758);
    };

    drawPoster().catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [isOpen, activeUrl, t.qr.scanHint]);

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
        className="relative w-full max-w-md max-h-[92vh] overflow-y-auto bg-[#F9F5F0] border border-[#D9C9B4] rounded-2xl shadow-2xl p-6 text-center"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label={t.qr.closeAria}
          className="absolute top-3.5 right-3.5 p-2 rounded-full text-[#4A3222] hover:bg-[#E6D7C3]/70 transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        <h3 id="qr-modal-title" className="text-3xl font-semibold text-[#2E1E14] leading-tight">
          {t.qr.modalTitle}
        </h3>
        <p className="mt-1.5 text-xs text-[#6E5544] leading-relaxed max-w-xs mx-auto">
          {t.qr.modalSubtitle}
        </p>

        {/* Editable URL field so user can paste their Netlify URL to regenerate instantly */}
        <div className="mt-4 text-left">
          <label
            htmlFor="qr-url-input"
            className="block text-[11px] font-semibold uppercase tracking-[0.1em] text-[#5C735B] mb-1"
          >
            {lang === 'vi' ? 'Đường dẫn mã QR (dán link Netlify vào đây)' : 'QR Target URL (paste Netlify URL)'}
          </label>
          <div className="relative">
            <Link2 className="w-3.5 h-3.5 text-[#705A4A] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id="qr-url-input"
              type="url"
              value={customUrl}
              onChange={(e) => setCustomUrl(e.target.value)}
              placeholder="https://gao-xanh.netlify.app"
              className="w-full pl-8 pr-3 py-2 rounded-lg bg-[#FFFFFF] border border-[#D9C9B4] text-xs text-[#2E1E14] focus:border-[#5C735B] focus:outline-none"
            />
          </div>
        </div>

        {/* High-res canvas poster card showing QR + "Web Gáo Xanh" */}
        <div className="mt-4 mx-auto w-full max-w-[290px] rounded-xl overflow-hidden border border-[#E6D7C3] shadow-sm bg-[#F9F5F0]">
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
            className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-[#4A3222] hover:bg-[#5C735B] text-[#F9F5F0] text-sm font-semibold py-3 px-4 transition-colors cursor-pointer"
          >
            <Download className="w-4 h-4" />
            {t.qr.downloadPng}
          </button>
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#D9C9B4] bg-[#FFFFFF] hover:bg-[#E6D7C3]/50 text-[#4A3222] text-sm font-semibold py-3 px-4 transition-colors cursor-pointer whitespace-nowrap"
          >
            {copied ? (
              <>
                <Check className="w-4 h-4 text-[#5C735B]" />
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

/** Compact high-contrast scannable QR card rendered directly in the footer */
export function FooterQrBadge({
  onOpenModal,
  url,
}: {
  onOpenModal: () => void;
  url?: string;
}) {
  const { t } = useLanguage();
  const miniCanvasRef = useRef<HTMLCanvasElement>(null);
  const resolvedUrl = url || getDefaultQrUrl();

  useEffect(() => {
    if (!miniCanvasRef.current) return;
    QRCode.toCanvas(miniCanvasRef.current, resolvedUrl, {
      width: 128,
      margin: 2,
      errorCorrectionLevel: 'M',
      color: {
        dark: '#000000',
        light: '#FFFFFF',
      },
    }).catch(() => {});
  }, [resolvedUrl]);

  return (
    <button
      type="button"
      onClick={onOpenModal}
      aria-label={t.qr.openAria}
      className="group inline-flex flex-col items-center bg-[#F9F5F0] border border-[#E6D7C3] rounded-xl p-2.5 shadow-sm hover:shadow-md transition-all cursor-pointer shrink-0"
    >
      <div className="bg-[#FFFFFF] rounded-lg p-1 overflow-hidden">
        <canvas ref={miniCanvasRef} className="block w-24 h-24" />
      </div>
      <span className="mt-1.5 font-serif-display text-sm font-bold text-[#2E1E14] leading-none group-hover:text-[#5C735B] transition-colors">
        Web Gáo Xanh
      </span>
    </button>
  );
}
