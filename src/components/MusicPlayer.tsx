import { useCallback, useEffect, useRef, useState, type ChangeEvent } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

const AUDIO_SRC =
  '/assets/aistudio/_VIETSUB__Sienna_Spiro_-_The_End_Of_The_World__From_Avengers__l_Lyrics_Video_cacfbebf.mp3';

export function MusicPlayer() {
  const { lang } = useLanguage();
  const audioRef = useRef<HTMLAudioElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const userPausedRef = useRef(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [needsInteraction, setNeedsInteraction] = useState(false);
  const [loadError, setLoadError] = useState(false);
  const [volume, setVolume] = useState(0.85);

  const attemptPlay = useCallback(() => {
    const audio = audioRef.current;
    if (!audio || userPausedRef.current) return;

    audio.muted = false;
    audio.volume = volume;
    const playPromise = audio.play();
    if (playPromise && typeof playPromise.then === 'function') {
      playPromise
        .then(() => {
          setIsPlaying(true);
          setNeedsInteraction(false);
          setLoadError(false);
        })
        .catch(() => {
          setIsPlaying(false);
          setNeedsInteraction(true);
        });
    }
  }, [volume]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    audio.muted = false;
    audio.volume = volume;
  }, [volume]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const handlePlay = () => {
      setIsPlaying(true);
      setNeedsInteraction(false);
      setLoadError(false);
    };
    const handlePause = () => setIsPlaying(false);
    const handleError = () => {
      setLoadError(true);
      setIsPlaying(false);
    };

    audio.addEventListener('play', handlePlay);
    audio.addEventListener('playing', handlePlay);
    audio.addEventListener('pause', handlePause);
    audio.addEventListener('error', handleError);

    // Attempt autoplay right on mount
    audio.muted = false;
    audio.volume = 0.85;
    const initialPlay = audio.play();
    if (initialPlay && typeof initialPlay.then === 'function') {
      initialPlay
        .then(() => {
          setIsPlaying(true);
          setNeedsInteraction(false);
        })
        .catch(() => {
          setIsPlaying(false);
          setNeedsInteraction(true);
        });
    }

    // Unlock audio reliably on first real user activation (click / touchend / keydown)
    const unlock = (e: Event) => {
      if (userPausedRef.current || !audio.paused) return;
      const target = e.target as Node | null;
      if (target && panelRef.current?.contains(target)) return;

      audio.muted = false;
      const p = audio.play();
      if (p && typeof p.then === 'function') {
        p.then(() => {
          setIsPlaying(true);
          setNeedsInteraction(false);
          setLoadError(false);
          cleanupUnlockListeners();
        }).catch(() => {
          setNeedsInteraction(true);
        });
      }
    };

    const cleanupUnlockListeners = () => {
      window.removeEventListener('click', unlock, true);
      window.removeEventListener('touchend', unlock, true);
      window.removeEventListener('keydown', unlock, true);
    };

    window.addEventListener('click', unlock, { capture: true, passive: true });
    window.addEventListener('touchend', unlock, { capture: true, passive: true });
    window.addEventListener('keydown', unlock, { capture: true, passive: true });

    return () => {
      audio.removeEventListener('play', handlePlay);
      audio.removeEventListener('playing', handlePlay);
      audio.removeEventListener('pause', handlePause);
      audio.removeEventListener('error', handleError);
      cleanupUnlockListeners();
    };
  }, []);

  const toggleMusic = () => {
    const audio = audioRef.current;
    if (!audio) return;

    if (audio.paused) {
      userPausedRef.current = false;
      if (loadError) {
        audio.load();
        setLoadError(false);
      }
      attemptPlay();
    } else {
      userPausedRef.current = true;
      audio.pause();
      setNeedsInteraction(false);
    }
  };

  const handleVolumeChange = (e: ChangeEvent<HTMLInputElement>) => {
    const nextVol = Number(e.target.value);
    setVolume(nextVol);
    const audio = audioRef.current;
    if (audio) {
      audio.volume = nextVol;
      if (nextVol > 0) {
        audio.muted = false;
      }
      if (nextVol > 0 && audio.paused && !userPausedRef.current) {
        attemptPlay();
      }
    }
  };

  const label = loadError
    ? lang === 'vi'
      ? 'Thử phát lại'
      : 'Retry audio'
    : isPlaying
      ? lang === 'vi'
        ? 'Tắt nhạc'
        : 'Mute'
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
    <>
      <audio
        ref={audioRef}
        src={AUDIO_SRC}
        autoPlay
        loop
        preload="auto"
        playsInline
      />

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
          {needsInteraction && !isPlaying && (
            <span
              aria-hidden="true"
              className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-[#8AB089] animate-ping"
            />
          )}
          {needsInteraction && !isPlaying && (
            <span
              aria-hidden="true"
              className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-[#8AB089]"
            />
          )}

          {isPlaying ? (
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
    </>
  );
}
