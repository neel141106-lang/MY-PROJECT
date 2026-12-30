import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Pause, Play, Upload } from 'lucide-react';
import { getSongBlob } from '../db/storage';
import { SongMeta } from '../types';

interface VinylMusicSectionProps {
  song: SongMeta;
  onUploadSong: (file: File) => Promise<void>;
  onUpdateSongMeta: (patch: Partial<SongMeta>) => void;
}

export const VinylMusicSection: React.FC<VinylMusicSectionProps> = ({
  song,
  onUploadSong,
  onUpdateSongMeta,
}) => {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    if (!song.hasAudio) {
      setAudioUrl(null);
      setIsPlaying(false);
      return;
    }

    let cancelled = false;
    let url: string | null = null;
    getSongBlob().then((blob) => {
      if (cancelled || !blob) return;
      url = URL.createObjectURL(blob);
      setAudioUrl(url);
    });

    return () => {
      cancelled = true;
      if (url) URL.revokeObjectURL(url);
    };
  }, [song.hasAudio, song.updatedAt]);

  const togglePlay = () => {
    const el = audioRef.current;
    if (!el || !audioUrl) return;
    if (isPlaying) {
      el.pause();
      setIsPlaying(false);
    } else {
      el.play()
        .then(() => setIsPlaying(true))
        .catch(() => setIsPlaying(false));
    }
  };

  return (
    <motion.section
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ duration: 0.8 }}
      className="mx-auto max-w-4xl px-6 py-20 sm:py-28"
    >
      {audioUrl && (
        <audio ref={audioRef} src={audioUrl} loop onEnded={() => setIsPlaying(false)} />
      )}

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
            className="relative flex h-full w-full items-center justify-center rounded-full shadow-[0_20px_50px_rgba(45,30,23,0.35)]"
            style={{
              background:
                'repeating-radial-gradient(circle at center, #1E1715 0px, #1E1715 2px, #2B211E 3px, #171110 5px)',
            }}
          >
            {/* Subtle sheen */}
            <div
              className="pointer-events-none absolute inset-0 rounded-full opacity-25"
              style={{
                background:
                  'conic-gradient(from 40deg, transparent 0deg, rgba(244,235,221,0.5) 35deg, transparent 70deg, transparent 180deg, rgba(244,235,221,0.4) 215deg, transparent 250deg)',
              }}
            />

            {/* Center label */}
            <div className="relative flex h-24 w-24 flex-col items-center justify-center rounded-full border-2 border-gold/60 bg-gradient-to-br from-rose to-[#8B5A56] text-center shadow-inner">
              <span className="font-serif text-[10px] uppercase tracking-[0.22em] text-cream/90">
                Our Song
              </span>
              <span className="mt-1 h-2.5 w-2.5 rounded-full bg-[#1C1513]" />
            </div>
          </motion.div>
        </div>

        {/* Controls & Song Info */}
        <div className="flex max-w-sm flex-col items-center md:items-start text-center md:text-left">
          <p className="text-[11px] uppercase tracking-[0.35em] text-kraft">
            Press Play As You Scroll
          </p>

          <input
            type="text"
            value={song.title}
            onChange={(e) => onUpdateSongMeta({ title: e.target.value })}
            placeholder="Song title..."
            className="mt-3 w-full border-b border-kraft/25 bg-transparent pb-1 font-serif text-2xl sm:text-3xl font-medium text-brown placeholder:text-brown/35 focus:border-gold focus:outline-none text-center md:text-left"
          />

          <input
            type="text"
            value={song.artist}
            onChange={(e) => onUpdateSongMeta({ artist: e.target.value })}
            placeholder="Artist name (optional)"
            className="mt-2 w-full border-b border-transparent bg-transparent font-hand text-2xl text-brown/75 placeholder:text-brown/35 focus:border-kraft/30 focus:outline-none text-center md:text-left"
          />

          <div className="mt-6 flex flex-wrap items-center justify-center md:justify-start gap-3">
            <button
              type="button"
              onClick={audioUrl ? togglePlay : () => fileRef.current?.click()}
              className="inline-flex items-center gap-2 rounded-full bg-brown px-6 py-2.5 text-xs uppercase tracking-[0.2em] text-cream shadow-paper transition hover:bg-rose"
            >
              {isPlaying ? (
                <>
                  <Pause className="h-3.5 w-3.5" />
                  <span>Pause</span>
                </>
              ) : (
                <>
                  <Play className="h-3.5 w-3.5 ml-0.5" />
                  <span>{audioUrl ? 'Play Song' : 'Choose Song'}</span>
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

            {audioUrl && (
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="inline-flex items-center gap-1.5 rounded-full border border-kraft/40 px-4 py-2 text-xs text-brown/75 transition hover:border-brown hover:text-brown"
              >
                <Upload className="h-3.5 w-3.5" />
                <span>Change Audio</span>
              </button>
            )}
          </div>

          {!audioUrl && (
            <p className="mt-3 text-xs italic text-brown/50">
              Upload an MP3/audio file from your laptop. Music never autoplays.
            </p>
          )}
        </div>
      </div>
    </motion.section>
  );
};
