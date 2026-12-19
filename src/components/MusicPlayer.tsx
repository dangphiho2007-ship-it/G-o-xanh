import { useCallback, useEffect, useRef, useState, type ChangeEvent } from 'react';
import { Loader2, Volume2, VolumeX } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

const AUDIO_SRC =
  '/assets/aistudio/DONALD_GOLD_-___I_T__TH__x_ANDREE_RIGHT_HAND_-_OFFICIAL_MUSIC_VIDEO_17e15fcf.mp3';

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
  const ctxRef = useRef<AudioContext | null>(null);
  const gainRef = useRef<GainNode | null>(null);
  const bufferRef = useRef<AudioBuffer | null>(null);
  const sourceRef = useRef<AudioBufferSourceNode | null>(null);
  // Always start paused/OFF on every page load or reload
  const isPlayingWantedRef = useRef(false);
  const offsetRef = useRef(0);
  const startedAtRef = useRef(0);
  const volumeRef = useRef(0.85);
  const unmountedRef = useRef(false);

  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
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
      setIsPlaying(
        ctx.state === 'running' && sourceRef.current !== null && isPlayingWantedRef.current
      );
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

  const startPlayback = useCallback(async () => {
    setLoadError(false);
    isPlayingWantedRef.current = true;
    const ctx = ensureContext();
    if (!ctx) {
      setLoadError(true);
      isPlayingWantedRef.current = false;
      return;
    }

    try {
      if (ctx.state === 'suspended') {
        await ctx.resume();
      }

      if (!bufferRef.current) {
        setIsLoading(true);
        const rawData = await fetchAudioData();
        if (unmountedRef.current || !isPlayingWantedRef.current) {
          setIsLoading(false);
          return;
        }
        const decoded = await ctx.decodeAudioData(rawData.slice(0));
        if (unmountedRef.current || !isPlayingWantedRef.current) {
          setIsLoading(false);
          return;
        }
        bufferRef.current = decoded;
        setIsLoading(false);
      }

      const gain = gainRef.current;
      const buffer = bufferRef.current;
      if (unmountedRef.current || !isPlayingWantedRef.current || !gain || !buffer) return;
      if (sourceRef.current) return;

      const src = ctx.createBufferSource();
      src.buffer = buffer;
      src.loop = true;
      src.connect(gain);

      const safeOffset = offsetRef.current % buffer.duration;
      startedAtRef.current = ctx.currentTime;
      src.start(0, safeOffset);
      sourceRef.current = src;

      setIsPlaying(ctx.state === 'running');
    } catch {
      if (!unmountedRef.current) {
        setLoadError(true);
        setIsLoading(false);
        isPlayingWantedRef.current = false;
      }
    }
  }, [ensureContext]);

  // Keep gain synced to slider volume
  useEffect(() => {
    volumeRef.current = volume;
    const gain = gainRef.current;
    const ctx = ctxRef.current;
    if (gain && ctx) {
      gain.gain.setTargetAtTime(volume, ctx.currentTime, 0.03);
    }
  }, [volume]);

  // Preload raw MP3 bytes quietly in background without auto-playing; always clean up on unmount
  useEffect(() => {
    unmountedRef.current = false;
    isPlayingWantedRef.current = false;

    const handleVisibility = () => {
      if (
        document.visibilityState === 'visible' &&
        isPlayingWantedRef.current &&
        ctxRef.current?.state === 'suspended'
      ) {
        ctxRef.current.resume().catch(() => {});
      }
    };

    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      unmountedRef.current = true;
      isPlayingWantedRef.current = false;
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
  }, [stopSource]);

  const toggleMusic = () => {
    if (isPlaying || isLoading) {
      isPlayingWantedRef.current = false;
      setIsLoading(false);
      stopSource();
    } else {
      startPlayback();
    }
  };

  const handleVolumeChange = (e: ChangeEvent<HTMLInputElement>) => {
    const nextVol = Number(e.target.value);
    setVolume(nextVol);
  };

  const label = loadError
    ? lang === 'vi'
      ? 'Thử tải lại'
      : lang === 'ru'
        ? 'Повторить'
        : lang === 'zh'
          ? '重试'
          : 'Retry'
    : isLoading
      ? lang === 'vi'
        ? 'Đang tải...'
        : lang === 'ru'
          ? 'Загрузка...'
          : lang === 'zh'
            ? '加载中...'
            : 'Loading...'
      : isPlaying
        ? lang === 'vi'
          ? 'Tắt nhạc'
          : lang === 'ru'
            ? 'Пауза'
            : lang === 'zh'
              ? '静音'
              : 'Mute'
        : lang === 'vi'
          ? 'Bật nhạc'
          : lang === 'ru'
            ? 'Музыка'
            : lang === 'zh'
              ? '播放音乐'
              : 'Play music';

  const ariaLabel = isPlaying
    ? lang === 'vi'
      ? 'Tắt nhạc nền'
      : lang === 'ru'
        ? 'Выключить фоновую музыку'
        : lang === 'zh'
          ? '关闭背景音乐'
          : 'Mute background music'
    : lang === 'vi'
      ? 'Bật nhạc nền'
      : lang === 'ru'
        ? 'Включить фоновую музыку'
        : lang === 'zh'
          ? '播放背景音乐'
          : 'Play background music';

  return (
    <div className="fixed bottom-5 right-5 z-40 flex items-center gap-2 rounded-full bg-[#2E1E14]/95 text-[#F9F5F0] border border-[#E6D7C3]/30 shadow-xl shadow-[#2E1E14]/30 backdrop-blur-md p-1.5 pr-3 transition-all">
      <button
        type="button"
        onClick={toggleMusic}
        aria-label={ariaLabel}
        aria-pressed={isPlaying}
        title={ariaLabel}
        className="relative inline-flex items-center gap-2 rounded-full bg-[#4A3222] hover:bg-[#5C735B] px-3 py-2 text-xs font-semibold transition-colors cursor-pointer select-none whitespace-nowrap"
      >
        {isLoading ? (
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
