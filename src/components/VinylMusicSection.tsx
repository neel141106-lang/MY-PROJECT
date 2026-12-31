import React, { useRef } from 'react';
import { motion } from 'framer-motion';
import { Pause, Play, Upload } from 'lucide-react';
import { SongMeta } from '../types';

interface VinylMusicSectionProps {
  song: SongMeta;
  hasAudio: boolean;
  isPlaying: boolean;
  onTogglePlay: () => void;
  onUploadSong: (file: File) => Promise<void>;
  onUpdateSongMeta: (patch: Partial<SongMeta>) => void;
}

export const VinylMusicSection: React.FC<VinylMusicSectionProps> = ({
  song,
  hasAudio,
  isPlaying,
  onTogglePlay,
  onUploadSong,
  onUpdateSongMeta,
}) => {
  const fileRef = useRef<HTMLInputElement>(null);

  return (
    <motion.section
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ duration: 0.8 }}
      className="mx-auto max-w-4xl px-6 py-20 sm:py-28"
    >
      <div className="flex flex-col md:flex-row items-center justify-center gap-10 md:gap-16">
        {/* Vinyl Record */}
        <div className="relative flex h-56 w-56 sm:h-64 sm:w-64 shrink-0 items-center justify-center">
          <motion.div
            animate={isPlaying ? { rotate: 360 } : { rotate: 0 }}
            transition={
              isPlaying
                ? { duration: 6, repeat: Infinity, ease: 'linear' }
                : { duration: 0.6 }
            }
            className="relative flex h-full w-full items-center justify-center rounded-full shadow-[0_20px_50px_rgba(100,28,54,0.28)]"
            style={{
              background:
                'repeating-radial-gradient(circle at center, #2D1420 0px, #2D1420 2px, #422030 3px, #210E17 5px)',
            }}
          >
            {/* Subtle sheen */}
            <div
              className="pointer-events-none absolute inset-0 rounded-full opacity-25"
              style={{
                background:
                  'conic-gradient(from 40deg, transparent 0deg, rgba(255,247,248,0.55) 35deg, transparent 70deg, transparent 180deg, rgba(248,221,227,0.45) 215deg, transparent 250deg)',
              }}
            />

            {/* Dusty-pink center label */}
            <div className="relative flex h-24 w-24 flex-col items-center justify-center rounded-full border-2 border-white/60 bg-gradient-to-br from-[#E69EB3] to-rose text-center shadow-inner">
              <span className="font-serif text-[10px] uppercase tracking-[0.22em] text-white">
                Our Song
              </span>
              <span className="mt-1 h-2.5 w-2.5 rounded-full bg-[#2D1420]" />
            </div>
          </motion.div>
        </div>

        {/* Controls & Song Info */}
        <div className="flex max-w-sm flex-col items-center md:items-start text-center md:text-left">
          <p className="text-[11px] uppercase tracking-[0.35em] text-rose">
            Our Continuous Soundtrack
          </p>

          <input
            type="text"
            value={song.title}
            onChange={(e) => onUpdateSongMeta({ title: e.target.value })}
            placeholder="Song title..."
            className="mt-3 w-full border-b border-rose/30 bg-transparent pb-1 font-serif text-2xl sm:text-3xl font-medium text-burgundy placeholder:text-burgundy/35 focus:border-rose focus:outline-none text-center md:text-left"
          />

          <input
            type="text"
            value={song.artist}
            onChange={(e) => onUpdateSongMeta({ artist: e.target.value })}
            placeholder="Artist name (optional)"
            className="mt-2 w-full border-b border-transparent bg-transparent font-hand text-2xl text-burgundy/75 placeholder:text-burgundy/35 focus:border-rose/30 focus:outline-none text-center md:text-left"
          />

          <div className="mt-6 flex flex-wrap items-center justify-center md:justify-start gap-3">
            <button
              type="button"
              onClick={hasAudio ? onTogglePlay : () => fileRef.current?.click()}
              className="inline-flex items-center gap-2 rounded-full bg-rose px-6 py-2.5 text-xs uppercase tracking-[0.2em] text-white shadow-paper transition hover:bg-burgundy"
            >
              {isPlaying ? (
                <>
                  <Pause className="h-3.5 w-3.5" />
                  <span>Pause</span>
                </>
              ) : (
                <>
                  <Play className="h-3.5 w-3.5 ml-0.5" />
                  <span>{hasAudio ? 'Play Song' : 'Choose Song'}</span>
                </>
              )}
            </button>

            <input
              ref={fileRef}
              type="file"
              accept="audio/*"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) onUploadSong(f);
              }}
            />

            {hasAudio && (
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="inline-flex items-center gap-1.5 rounded-full border border-rose/40 px-4 py-2 text-xs text-burgundy/80 transition hover:border-burgundy hover:text-burgundy"
              >
                <Upload className="h-3.5 w-3.5" />
                <span>Change Audio</span>
              </button>
            )}
          </div>

          {!hasAudio && (
            <p className="mt-3 text-xs italic text-burgundy/55">
              Upload an MP3/audio file from your laptop. Music never autoplays.
            </p>
          )}
        </div>
      </div>
    </motion.section>
  );
};
