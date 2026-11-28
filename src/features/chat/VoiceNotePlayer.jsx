import { useState, useRef, useEffect } from 'react';
import { Play, Pause } from 'lucide-react';

const WAVE_HEIGHTS = [35, 65, 45, 90, 60, 80, 40, 75, 95, 50, 70, 85, 45, 65, 55, 80, 40, 60];

/**
 * VoiceNotePlayer — Waveform audio player inside a chat message bubble.
 */
export default function VoiceNotePlayer({ src, isOwn = false }) {
  const audioRef = useRef(null);
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const onLoaded = () => setDuration(audio.duration || 0);
    const onTime = () => {
      if (audio.duration) setProgress(audio.currentTime / audio.duration);
    };
    const onEnded = () => {
      setPlaying(false);
      setProgress(0);
    };

    audio.addEventListener('loadedmetadata', onLoaded);
    audio.addEventListener('timeupdate', onTime);
    audio.addEventListener('ended', onEnded);
    return () => {
      audio.removeEventListener('loadedmetadata', onLoaded);
      audio.removeEventListener('timeupdate', onTime);
      audio.removeEventListener('ended', onEnded);
    };
  }, []);

  const togglePlay = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (playing) {
      audio.pause();
      setPlaying(false);
    } else {
      audio.play().catch(() => {});
      setPlaying(true);
    }
  };

  const formatSec = (s) => {
    if (!s || !isFinite(s)) return '0:00';
    const m = Math.floor(s / 60);
    const sec = String(Math.floor(s % 60)).padStart(2, '0');
    return `${m}:${sec}`;
  };

  return (
    <div className="flex items-center gap-2.5 py-0.5">
      <audio ref={audioRef} src={src} preload="metadata" />
      <button
        type="button"
        onClick={togglePlay}
        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition-colors ${
          isOwn
            ? 'bg-surface text-sage-700 hover:bg-sage-50'
            : 'bg-sage-500 text-white hover:bg-sage-600'
        }`}
      >
        {playing ? (
          <Pause className="h-3.5 w-3.5 fill-current" />
        ) : (
          <Play className="ml-0.5 h-3.5 w-3.5 fill-current" />
        )}
      </button>

      {/* Waveform Bars */}
      <div className="flex h-6 items-center gap-[3px]">
        {WAVE_HEIGHTS.map((h, i) => {
          const filled = i / WAVE_HEIGHTS.length <= progress;
          return (
            <span
              key={i}
              className={`w-[2.5px] rounded-full transition-colors ${
                isOwn
                  ? filled
                    ? 'bg-surface'
                    : 'bg-surface/40'
                  : filled
                    ? 'bg-sage-600'
                    : 'bg-sage-300'
              }`}
              style={{ height: `${Math.round((h / 100) * 22)}px` }}
            />
          );
        })}
      </div>

      <span
        className={`ml-1 text-[11px] tabular-nums ${
          isOwn ? 'text-white/90' : 'text-neutral-500'
        }`}
      >
        {formatSec(duration)}
      </span>
    </div>
  );
}
