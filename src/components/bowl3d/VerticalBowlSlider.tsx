import { useRef, type PointerEvent as ReactPointerEvent } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';

export interface VerticalSliderModeOption {
  id: string;
  label: string;
}

interface VerticalBowlSliderProps {
  label: string;
  topLabel: string;
  bottomLabel: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  displayValue: string;
  onChange: (next: number) => void;
  modes?: VerticalSliderModeOption[];
  activeMode?: string;
  onModeChange?: (id: string) => void;
  ariaLabel: string;
}

/**
 * Cross-browser tactile vertical drag rail placed directly beside the bowl preview.
 * Uses Pointer Capture so mouse and touch drag smoothly up/down without native CSS rotation quirks.
 */
export function VerticalBowlSlider({
  label,
  topLabel,
  bottomLabel,
  value,
  min,
  max,
  step = 1,
  displayValue,
  onChange,
  modes,
  activeMode,
  onModeChange,
  ariaLabel,
}: VerticalBowlSliderProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const draggingRef = useRef(false);

  const ratio = max > min ? Math.max(0, Math.min(1, (value - min) / (max - min))) : 0.5;
  // High value => top of rail (0% from top); low value => bottom of rail (100% from top)
  const thumbTopPct = (1 - ratio) * 100;

  const updateFromClientY = (clientY: number) => {
    const track = trackRef.current;
    if (!track) return;
    const rect = track.getBoundingClientRect();
    const t = Math.max(0, Math.min(1, 1 - (clientY - rect.top) / Math.max(rect.height, 1)));
    const raw = min + t * (max - min);
    const snapped = Math.round(raw / step) * step;
    onChange(Math.max(min, Math.min(max, Number(snapped.toFixed(4)))));
  };

  const handlePointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    draggingRef.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    updateFromClientY(e.clientY);
  };

  const handlePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    updateFromClientY(e.clientY);
  };

  const handlePointerEnd = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (draggingRef.current) {
      draggingRef.current = false;
      try {
        e.currentTarget.releasePointerCapture(e.pointerId);
      } catch {
        // Ignore if already released
      }
    }
  };

  const nudge = (deltaSteps: number) => {
    const next = Math.max(min, Math.min(max, Number((value + step * deltaSteps).toFixed(4))));
    onChange(next);
  };

  return (
    <div className="w-16 sm:w-[74px] shrink-0 flex flex-col items-center justify-between gap-2 bg-[#F9F5F0] dark:bg-[#231B15] border border-[#D9C9B4] dark:border-[#3E3026] rounded-2xl py-2.5 px-1.5 select-none">
      {/* Compact target switcher (e.g. Góc / Logo / Chữ) */}
      {modes && modes.length > 1 && onModeChange ? (
        <div className="w-full flex flex-col gap-1">
          {modes.map((m) => {
            const active = m.id === activeMode;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => onModeChange(m.id)}
                className={`w-full py-1 px-1 rounded-lg text-[10px] font-semibold leading-tight transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#4A3222] dark:bg-[#E6D7C3] text-[#F9F5F0] dark:text-[#2E1E14] shadow-sm'
                    : 'text-[#6E5544] dark:text-[#CBB69D] hover:bg-[#E6D7C3]/70 dark:hover:bg-[#33271F]'
                }`}
              >
                {m.label}
              </button>
            );
          })}
        </div>
      ) : (
        <span className="text-[10px] font-semibold uppercase tracking-wide text-[#5C735B] dark:text-[#9FC29D] text-center leading-tight">
          {label}
        </span>
      )}

      {/* Up nudge button + label */}
      <div className="flex flex-col items-center gap-0.5">
        <button
          type="button"
          onClick={() => nudge(Math.max(1, Math.round((max - min) / (step * 12))))}
          aria-label={`${ariaLabel} (+)`}
          className="p-1 rounded-lg border border-[#D9C9B4] dark:border-[#4A3A2E] text-[#4A3222] dark:text-[#EFE4D6] hover:bg-[#E6D7C3] dark:hover:bg-[#33271F] transition-colors cursor-pointer"
        >
          <ChevronUp className="w-3.5 h-3.5" />
        </button>
        <span className="text-[9px] font-medium text-[#705A4A] dark:text-[#BCA68E] text-center leading-none">
          {topLabel}
        </span>
      </div>

      {/* Main draggable vertical rail */}
      <div
        ref={trackRef}
        role="slider"
        tabIndex={0}
        aria-label={ariaLabel}
        aria-orientation="vertical"
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={value}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerEnd}
        onPointerCancel={handlePointerEnd}
        onKeyDown={(e) => {
          if (e.key === 'ArrowUp' || e.key === 'ArrowRight') {
            e.preventDefault();
            nudge(1);
          } else if (e.key === 'ArrowDown' || e.key === 'ArrowLeft') {
            e.preventDefault();
            nudge(-1);
          }
        }}
        className="relative flex-1 min-h-[150px] w-full flex items-center justify-center touch-none cursor-ns-resize focus:outline-none focus-visible:ring-2 focus-visible:ring-[#5C735B] rounded-lg"
      >
        {/* Background track groove */}
        <div className="relative h-full w-2 rounded-full bg-[#E6D7C3] dark:bg-[#16110D] border border-[#D9C9B4]/70 dark:border-[#4A3A2E] overflow-hidden">
          {/* Filled active segment from bottom up to thumb */}
          <div
            className="absolute bottom-0 left-0 right-0 bg-[#5C735B] dark:bg-[#8AB089] rounded-full transition-[height] duration-75"
            style={{ height: `${ratio * 100}%` }}
          />
        </div>

        {/* Center notch tick */}
        <div className="pointer-events-none absolute top-1/2 -translate-y-1/2 w-5 h-[1px] bg-[#B8A187] dark:bg-[#5C493A]" />

        {/* Tactile draggable thumb */}
        <div
          className="pointer-events-none absolute left-1/2 -translate-x-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-[#4A3222] dark:bg-[#F9F5F0] border-2 border-[#F9F5F0] dark:border-[#4A3222] shadow-md flex flex-col items-center justify-center gap-[2px]"
          style={{ top: `${thumbTopPct}%` }}
        >
          <span className="w-2.5 h-[1.5px] rounded-full bg-[#F9F5F0]/90 dark:bg-[#4A3222]" />
          <span className="w-2.5 h-[1.5px] rounded-full bg-[#F9F5F0]/90 dark:bg-[#4A3222]" />
        </div>
      </div>

      {/* Bottom label + down nudge button */}
      <div className="flex flex-col items-center gap-0.5">
        <span className="text-[9px] font-medium text-[#705A4A] dark:text-[#BCA68E] text-center leading-none">
          {bottomLabel}
        </span>
        <button
          type="button"
          onClick={() => nudge(-Math.max(1, Math.round((max - min) / (step * 12))))}
          aria-label={`${ariaLabel} (-)`}
          className="p-1 rounded-lg border border-[#D9C9B4] dark:border-[#4A3A2E] text-[#4A3222] dark:text-[#EFE4D6] hover:bg-[#E6D7C3] dark:hover:bg-[#33271F] transition-colors cursor-pointer"
        >
          <ChevronDown className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Live readout */}
      <span className="text-[10px] font-semibold tabular-nums text-[#4A3222] dark:text-[#E6D7C3] bg-[#F2EBE1] dark:bg-[#18120E] rounded-md px-1.5 py-0.5 w-full text-center">
        {displayValue}
      </span>
    </div>
  );
}
