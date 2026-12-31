import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Pause, Play, Volume2, VolumeX } from 'lucide-react';

interface FloatingMusicControlProps {
  hasAudio: boolean;
  isPlaying: boolean;
  isMuted: boolean;
  volume: number;
  songTitle?: string;
  onTogglePlay: () => void;
  onToggleMute: () => void;
  onChangeVolume: (v: number) => void;
}

export const FloatingMusicControl: React.FC<FloatingMusicControlProps> = ({
  hasAudio,
  isPlaying,
  isMuted,
  volume,
  songTitle,
  onTogglePlay,
  onToggleMute,
  onChangeVolume,
}) => {
  const [expanded, setExpanded] = useState(false);

  if (!hasAudio) return null;

  return (
    <div
      className="fixed bottom-5 right-5 z-[60] flex items-center gap-2"
      onMouseEnter={() => setExpanded(true)}
      onMouseLeave={() => setExpanded(false)}
    >
      {expanded && (
        <motion.div
          initial={{ opacity: 0, x: 8 }}
          animate={{ opacity: 1, x: 0 }}
          className="flex items-center gap-2 rounded-full border border-rose/35 bg-white/95 px-3.5 py-2 shadow-paper backdrop-blur-md"
        >
          <span className="max-w-[110px] truncate text-[11px] font-medium text-burgundy">
            {songTitle || 'Our Song'}
          </span>
          <button
            type="button"
            onClick={onToggleMute}
            className="text-burgundy/75 hover:text-burgundy"
            aria-label={isMuted ? 'Unmute music' : 'Mute music'}
          >
            {isMuted || volume === 0 ? (
              <VolumeX className="h-3.5 w-3.5" />
            ) : (
              <Volume2 className="h-3.5 w-3.5" />
            )}
          </button>
          <input
            type="range"
            min={0}
            max={1}
            step={0.05}
            value={isMuted ? 0 : volume}
            onChange={(e) => onChangeVolume(Number(e.target.value))}
            className="w-16 accent-[#D989A0]"
            aria-label="Music volume"
          />
        </motion.div>
      )}

      <button
        type="button"
        onClick={onTogglePlay}
        className="relative flex h-12 w-12 items-center justify-center rounded-full border border-rose/40 bg-white/95 shadow-[0_6px_22px_rgba(217,137,160,0.45)] backdrop-blur-sm transition hover:scale-105"
        aria-label={isPlaying ? 'Pause background music' : 'Play background music'}
      >
        <motion.div
          animate={isPlaying ? { rotate: 360 } : { rotate: 0 }}
          transition={
            isPlaying ? { duration: 4, repeat: Infinity, ease: 'linear' } : { duration: 0.4 }
          }
          className="absolute inset-1 rounded-full"
          style={{
            background:
              'repeating-radial-gradient(circle at center, #3A1424 0px, #3A1424 1.5px, #5A223A 2.5px, #2B0E1B 4px)',
          }}
        />
        <span className="relative z-10 flex h-5 w-5 items-center justify-center rounded-full bg-rose text-white shadow">
          {isPlaying ? <Pause className="h-2.5 w-2.5" /> : <Play className="h-2.5 w-2.5 ml-0.5" />}
        </span>
      </button>
    </div>
  );
};
