import { useCallback, useEffect, useRef, useState, type ChangeEvent } from 'react';
import { Loader2, Volume2, VolumeX } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

const AUDIO_SRC =
  '/assets/aistudio/_VIETSUB__Sienna_Spiro_-_The_End_Of_The_World__From_Avengers__l_Lyrics_Video_cacfbebf.mp3';

// Cache the raw MP3 bytes across mounts so StrictMode or remounts never re-download
let cachedAudioDataPromise: Promise<ArrayBuffer> | null = null;

function fetchAudioData(): Promise<ArrayBuffer> {
  if (!cachedAudioDataPromise) {
    cachedAudioDataPromise = fetch(AUDIO_SRC).then((res) => {
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }
      return res.arrayBuffer();
    });
    cachedAudioDataPromise.catch(() => {
      cachedAudioDataPromise = null;
    });
  }
  return cachedAudioDataPromise;
}

type AudioContextCtor = typeof AudioContext;

function createAudioContext(): AudioContext | null {
  const Ctor: AudioContextCtor | undefined =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: AudioContextCtor }).webkitAudioContext;
  if (!Ctor) return null;
  return new Ctor();
}

export function MusicPlayer() {
  const { lang } = useLanguage();
  const panelRef = useRef<HTMLDivElement>(null);
  const ctxRef = useRef<AudioContext | null>(null);
  const gainRef = useRef<GainNode | null>(null);
  const bufferRef = useRef<AudioBuffer | null>(null);
  const sourceRef = useRef<AudioBufferSourceNode | null>(null);
  const userPausedRef = useRef(false);
  const offsetRef = useRef(0);
  const startedAtRef = useRef(0);
  const volumeRef = useRef(0.85);
  const unmountedRef = useRef(false);

  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [needsInteraction, setNeedsInteraction] = useState(false);
  const [loadError, setLoadError] = useState(false);
  const [volume, setVolume] = useState(0.85);

  const ensureContext = useCallback((): AudioContext | null => {
    if (ctxRef.current) return ctxRef.current;
    const ctx = createAudioContext();
    if (!ctx) return null;

    const gain = ctx.createGain();
    gain.gain.value = volumeRef.current;
    gain.connect(ctx.destination);

    ctx.onstatechange = () => {
      if (unmountedRef.current) return;
      const running = ctx.state === 'running';
      setIsPlaying(running && sourceRef.current !== null && !userPausedRef.current);
      if (running) {
        setNeedsInteraction(false);
      }
    };

    ctxRef.current = ctx;
    gainRef.current = gain;
    return ctx;
  }, []);

  const stopSource = useCallback(() => {
    const src = sourceRef.current;
    const ctx = ctxRef.current;
    if (src && ctx && bufferRef.current) {
      const elapsed = Math.max(0, ctx.currentTime - startedAtRef.current);
      offsetRef.current = (offsetRef.current + elapsed) % bufferRef.current.duration;
    }
    if (src) {
      try {
        src.onended = null;
        src.stop();
      } catch {
        // Ignore if already stopped
      }
      src.disconnect();
      sourceRef.current = null;
    }
    setIsPlaying(false);
  }, []);

  const startSourceIfReady = useCallback(() => {
    const ctx = ctxRef.current;
    const gain = gainRef.current;
    const buffer = bufferRef.current;
    if (
      unmountedRef.current ||
      userPausedRef.current ||
      !ctx ||
      !gain ||
      !buffer ||
      sourceRef.current
    ) {
      return;
    }

    const src = ctx.createBufferSource();
    src.buffer = buffer;
    src.loop = true;
    src.connect(gain);

    const safeOffset = offsetRef.current % buffer.duration;
    startedAtRef.current = ctx.currentTime;
    src.start(0, safeOffset);
    sourceRef.current = src;

    if (ctx.state === 'running') {
      setIsPlaying(true);
      setNeedsInteraction(false);
    } else {
      setIsPlaying(false);
      setNeedsInteraction(true);
    }
  }, []);

  const resumeAndStart = useCallback(() => {
    if (userPausedRef.current) return;
    const ctx = ensureContext();
    if (!ctx) return;

    if (ctx.state === 'suspended') {
      ctx
        .resume()
        .then(() => {
          if (unmountedRef.current || userPausedRef.current) return;
          if (ctx.state === 'running') {
            setNeedsInteraction(false);
            startSourceIfReady();
          }
        })
        .catch(() => {
          setNeedsInteraction(true);
        });
    } else if (ctx.state === 'running') {
      setNeedsInteraction(false);
      startSourceIfReady();
    }
  }, [ensureContext, startSourceIfReady]);

  const loadAndDecode = useCallback(async () => {
    setLoadError(false);
    setIsLoading(true);
    try {
      const ctx = ensureContext();
      if (!ctx) {
        setLoadError(true);
        setIsLoading(false);
        return;
      }
      const rawData = await fetchAudioData();
      if (unmountedRef.current) return;

      // Always pass a copy so decodeAudioData can safely detach its buffer
      const decoded = await ctx.decodeAudioData(rawData.slice(0));
      if (unmountedRef.current) return;

      bufferRef.current = decoded;
      setIsLoading(false);

      if (!userPausedRef.current) {
        startSourceIfReady();
        if (ctx.state === 'suspended') {
          ctx
            .resume()
            .then(() => {
              if (!unmountedRef.current && !userPausedRef.current && ctx.state === 'running') {
                setNeedsInteraction(false);
                setIsPlaying(sourceRef.current !== null);
              }
            })
            .catch(() => {
              if (!unmountedRef.current) setNeedsInteraction(true);
            });
        }
      }
    } catch {
      if (!unmountedRef.current) {
        setLoadError(true);
        setIsLoading(false);
      }
    }
  }, [ensureContext, startSourceIfReady]);

  // Keep gain synced to slider volume
  useEffect(() => {
    volumeRef.current = volume;
    const gain = gainRef.current;
    const ctx = ctxRef.current;
    if (gain && ctx) {
      gain.gain.setTargetAtTime(volume, ctx.currentTime, 0.03);
    }
  }, [volume]);

  // Main lifecycle: decode MP3 + register reliable user-activation unlock
  useEffect(() => {
    unmountedRef.current = false;
    loadAndDecode();

    const unlockOnGesture = (e: Event) => {
      if (userPausedRef.current) return;
      const target = e.target as Node | null;
      if (target && panelRef.current?.contains(target)) return;
      resumeAndStart();
    };

    const handleVisibility = () => {
      if (
        document.visibilityState === 'visible' &&
        !userPausedRef.current &&
        ctxRef.current?.state === 'suspended'
      ) {
        ctxRef.current.resume().catch(() => {});
      }
    };

    window.addEventListener('click', unlockOnGesture, { capture: true, passive: true });
    window.addEventListener('touchend', unlockOnGesture, { capture: true, passive: true });
    window.addEventListener('keydown', unlockOnGesture, { capture: true, passive: true });
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      unmountedRef.current = true;
      window.removeEventListener('click', unlockOnGesture, true);
      window.removeEventListener('touchend', unlockOnGesture, true);
      window.removeEventListener('keydown', unlockOnGesture, true);
      document.removeEventListener('visibilitychange', handleVisibility);
      stopSource();
      const ctx = ctxRef.current;
      ctxRef.current = null;
      gainRef.current = null;
      if (ctx) {
        ctx.onstatechange = null;
        ctx.close().catch(() => {});
      }
    };
  }, [loadAndDecode, resumeAndStart, stopSource]);

  const toggleMusic = () => {
    if (loadError) {
      userPausedRef.current = false;
      loadAndDecode().then(() => resumeAndStart());
      return;
    }

    if (isPlaying) {
      userPausedRef.current = true;
      stopSource();
      setNeedsInteraction(false);
    } else {
      userPausedRef.current = false;
      resumeAndStart();
    }
  };

  const handleVolumeChange = (e: ChangeEvent<HTMLInputElement>) => {
    const nextVol = Number(e.target.value);
    setVolume(nextVol);
    if (nextVol > 0 && !userPausedRef.current && !isPlaying) {
      resumeAndStart();
    }
  };

  const label = loadError
    ? lang === 'vi'
      ? 'Thử tải lại'
      : 'Retry'
    : isPlaying
      ? lang === 'vi'
        ? 'Tắt nhạc'
        : 'Mute'
      : isLoading
        ? lang === 'vi'
          ? 'Đang tải...'
          : 'Loading...'
        : lang === 'vi'
          ? 'Bật nhạc'
          : 'Play music';

  const ariaLabel = isPlaying
    ? lang === 'vi'
      ? 'Tắt nhạc nền'
      : 'Mute background music'
    : lang === 'vi'
      ? 'Bật nhạc nền'
      : 'Play background music';

  return (
    <div
      ref={panelRef}
      className={`fixed bottom-5 right-5 z-40 flex items-center gap-2 rounded-full bg-[#2E1E14]/95 text-[#F9F5F0] border shadow-xl shadow-[#2E1E14]/30 backdrop-blur-md p-1.5 pr-3 transition-all ${
        needsInteraction && !isPlaying
          ? 'border-[#E6D7C3] ring-2 ring-[#E6D7C3]/40'
          : 'border-[#E6D7C3]/30'
      }`}
    >
      <button
        type="button"
        onClick={toggleMusic}
        aria-label={ariaLabel}
        aria-pressed={isPlaying}
        title={ariaLabel}
        className="relative inline-flex items-center gap-2 rounded-full bg-[#4A3222] hover:bg-[#5C735B] px-3 py-2 text-xs font-semibold transition-colors cursor-pointer select-none whitespace-nowrap"
      >
        {needsInteraction && !isPlaying && !isLoading && (
          <>
            <span
              aria-hidden="true"
              className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-[#8AB089] animate-ping"
            />
            <span
              aria-hidden="true"
              className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-[#8AB089]"
            />
          </>
        )}

        {isLoading && !isPlaying ? (
          <Loader2 className="w-4 h-4 text-[#E6D7C3] animate-spin shrink-0" />
        ) : isPlaying ? (
          <>
            <span
              className="flex items-end gap-[2px] h-3.5 w-3.5 justify-center shrink-0"
              aria-hidden="true"
            >
              <span className="w-[2px] h-full rounded-full bg-[#E6D7C3] origin-bottom animate-eq-1" />
              <span className="w-[2px] h-full rounded-full bg-[#8AB089] origin-bottom animate-eq-2" />
              <span className="w-[2px] h-full rounded-full bg-[#E6D7C3] origin-bottom animate-eq-3" />
            </span>
            <Volume2 className="w-4 h-4 text-[#E6D7C3] shrink-0" />
          </>
        ) : (
          <VolumeX className="w-4 h-4 text-[#E6D7C3] shrink-0" />
        )}
        <span>{label}</span>
      </button>

      <input
        type="range"
        min={0}
        max={1}
        step={0.05}
        value={volume}
        onChange={handleVolumeChange}
        aria-label={lang === 'vi' ? 'Âm lượng nhạc nền' : 'Background music volume'}
        className="hidden sm:block w-16 h-1 accent-[#8AB089] cursor-pointer"
      />
    </div>
  );
}
