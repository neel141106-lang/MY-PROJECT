import React, { useEffect, useRef, useState } from 'react';
import { Music, Pause, Play } from 'lucide-react';
import { getSongBlob } from '../db/storage';
import { SongMeta } from '../types';

interface AudioPlayerBarProps {
  song: SongMeta;
}

export const AudioPlayerBar: React.FC<AudioPlayerBarProps> = ({ song }) => {
  const audioRef = useRef<HTMLAudioElement | null>(null);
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

  if (!song.hasAudio || !audioUrl) return null;

  const togglePlay = () => {
    const el = audioRef.current;
    if (!el) return;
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
    <div className="fixed bottom-4 right-4 z-40 flex items-center gap-3 rounded-full border border-kraft/40 bg-[#FBF6EE]/95 px-4 py-2 shadow-paper backdrop-blur-sm">
      <audio
        ref={audioRef}
        src={audioUrl}
        loop
        onEnded={() => setIsPlaying(false)}
      />
      <Music className="h-3.5 w-3.5 text-rose" />
      <div className="max-w-[140px] truncate text-left">
        <p className="truncate text-xs font-medium text-brown">
          {song.title || song.fileName || 'Our Song'}
        </p>
        {song.artist && (
          <p className="truncate text-[10px] text-kraft">{song.artist}</p>
        )}
      </div>
      <button
        type="button"
        onClick={togglePlay}
        className="flex h-7 w-7 items-center justify-center rounded-full bg-brown text-cream transition hover:bg-rose"
        aria-label={isPlaying ? 'Pause song' : 'Play song'}
      >
        {isPlaying ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3 ml-0.5" />}
      </button>
    </div>
  );
};
