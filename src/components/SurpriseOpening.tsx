import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, ImagePlus, SkipForward, Trash2, Upload, X } from 'lucide-react';
import { PhotoItem } from '../types';
import { FloatingHearts } from './FloatingHearts';
import { usePhotoUrl } from '../hooks/usePhotoUrl';

type Stage = 'ready' | 'countdown' | 'reveal';

interface SurpriseOpeningProps {
  introPhotos: PhotoItem[];
  hasSong: boolean;
  onUploadSong: (file: File) => Promise<void>;
  onStartMusic: () => void;
  onUploadIntroPhotos: (files: FileList) => Promise<void>;
  onDeleteIntroPhoto: (id: string) => void;
  onReorderIntroPhoto: (id: string, direction: -1 | 1) => void;
  onOpen: () => void;
}

const FloatingPhoto: React.FC<{
  photo: PhotoItem | null;
  className: string;
  rotate: number;
  delay: number;
}> = ({ photo, className, rotate, delay }) => {
  const url = usePhotoUrl(photo?.blobKey);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: url ? 0.88 : 0.22, scale: 1, y: [0, -8, 0] }}
      transition={{
        opacity: { duration: 0.9, delay },
        scale: { duration: 0.9, delay },
        y: { duration: 7 + delay * 2, repeat: Infinity, ease: 'easeInOut' },
      }}
      style={{ rotate }}
      className={`pointer-events-none hidden md:block absolute rounded-[2px] border border-gold/25 bg-[#FBF6EE] p-2 pb-6 shadow-[0_18px_45px_rgba(0,0,0,0.55)] ${className}`}
      aria-hidden="true"
    >
      <div className="h-full w-full overflow-hidden bg-[#2C1E17]">
        {url ? (
          <img src={url} alt="" className="h-full w-full object-cover" />
        ) : (
          <div className="flex h-full w-full items-center justify-center border border-dashed border-gold/30 text-[10px] uppercase tracking-widest text-gold/40">
            Memory
          </div>
        )}
      </div>
    </motion.div>
  );
};

const BgCrossfadePhoto: React.FC<{ photo: PhotoItem | undefined }> = ({ photo }) => {
  const url = usePhotoUrl(photo?.blobKey);
  if (!url) return null;
  return (
    <motion.img
      key={photo?.id}
      src={url}
      alt=""
      initial={{ opacity: 0, scale: 1.04 }}
      animate={{ opacity: 0.22, scale: 1.09 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 1.2, ease: 'easeInOut' }}
      className="pointer-events-none absolute inset-0 h-full w-full object-cover blur-[2px]"
      aria-hidden="true"
    />
  );
};

const MiniIntroThumb: React.FC<{
  photo: PhotoItem;
  canLeft: boolean;
  canRight: boolean;
  onLeft: () => void;
  onRight: () => void;
  onDelete: () => void;
}> = ({ photo, canLeft, canRight, onLeft, onRight, onDelete }) => {
  const url = usePhotoUrl(photo.blobKey);
  return (
    <div className="flex flex-col items-center gap-1 rounded-sm border border-gold/25 bg-black/30 p-1.5">
      <div className="h-14 w-16 overflow-hidden rounded-[2px] bg-[#2C1E17]">
        {url && <img src={url} alt="" className="h-full w-full object-cover" />}
      </div>
      <div className="flex items-center gap-1">
        {canLeft && (
          <button type="button" onClick={onLeft} className="text-gold/70 hover:text-gold" aria-label="Move left">
            <ArrowLeft className="h-3 w-3" />
          </button>
        )}
        {canRight && (
          <button type="button" onClick={onRight} className="text-gold/70 hover:text-gold" aria-label="Move right">
            <ArrowRight className="h-3 w-3" />
          </button>
        )}
        <button type="button" onClick={onDelete} className="text-rose/80 hover:text-rose" aria-label="Remove intro photo">
          <Trash2 className="h-3 w-3" />
        </button>
      </div>
    </div>
  );
};

const SPARKLES = Array.from({ length: 34 }, (_, i) => ({
  id: i,
  left: `${(i * 41) % 100}%`,
  top: `${(i * 59) % 100}%`,
  size: (i % 3) + 1.5,
  delay: (i % 7) * 0.4,
  duration: 2.5 + (i % 3),
}));

export const SurpriseOpening: React.FC<SurpriseOpeningProps> = ({
  introPhotos,
  hasSong,
  onUploadSong,
  onStartMusic,
  onUploadIntroPhotos,
  onDeleteIntroPhoto,
  onReorderIntroPhoto,
  onOpen,
}) => {
  const [stage, setStage] = useState<Stage>('ready');
  const [count, setCount] = useState(10);
  const [showPhotoDrawer, setShowPhotoDrawer] = useState(false);
  const [bgIndex, setBgIndex] = useState(0);
  const fileRef = useRef<HTMLInputElement>(null);
  const songFileRef = useRef<HTMLInputElement>(null);
  const timerRef = useRef<number | null>(null);
  const revealTimerRef = useRef<number | null>(null);

  const circumference = 2 * Math.PI * 124;
  const strokeDashoffset = useMemo(() => {
    const progress = (10 - count) / 10;
    return circumference * (1 - progress);
  }, [count, circumference]);

  const clearTimers = () => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    if (revealTimerRef.current !== null) {
      window.clearTimeout(revealTimerRef.current);
      revealTimerRef.current = null;
    }
  };

  useEffect(() => () => clearTimers(), []);

  // Rotate featured background photo during countdown
  useEffect(() => {
    if (introPhotos.length <= 1) return;
    const id = window.setInterval(() => {
      setBgIndex((prev) => (prev + 1) % introPhotos.length);
    }, 2500);
    return () => window.clearInterval(id);
  }, [introPhotos.length]);

  // Countdown: 10 -> 1 (1s per step, paused while editing photos)
  useEffect(() => {
    if (stage !== 'countdown' || showPhotoDrawer) return;
    timerRef.current = window.setTimeout(() => {
      if (count > 1) {
        setCount((prev) => prev - 1);
      } else {
        setStage('reveal');
      }
    }, 1000);
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [stage, count, showPhotoDrawer]);

  // Final reveal: ~4 seconds
  useEffect(() => {
    if (stage !== 'reveal') return;
    revealTimerRef.current = window.setTimeout(() => {
      onOpen();
    }, 4000);
    return () => {
      if (revealTimerRef.current !== null) {
        window.clearTimeout(revealTimerRef.current);
        revealTimerRef.current = null;
      }
    };
  }, [stage, onOpen]);

  const handleSkip = () => {
    clearTimers();
    onOpen();
  };

  const slots = [
    introPhotos[0] ?? null,
    introPhotos[1] ?? null,
    introPhotos[2] ?? null,
    introPhotos[3] ?? null,
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex h-[100svh] w-screen items-center justify-center overflow-hidden"
      style={{
        background: 'radial-gradient(circle at 50% 42%, #FFF7F8 0%, #FCEEF1 52%, #F8DDE3 100%)',
      }}
    >
      <FloatingHearts />
      {/* Featured background photo crossfade */}
      <AnimatePresence mode="wait">
        <BgCrossfadePhoto photo={introPhotos[bgIndex]} />
      </AnimatePresence>

      {/* Soft pink veil */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 50%, rgba(255,247,248,0.45) 0%, rgba(248,221,227,0.68) 100%)',
        }}
        aria-hidden="true"
      />
      <div className="film-grain-intro" aria-hidden="true" />

      {/* Top Controls */}
      <div className="fixed left-5 right-5 top-5 z-40 flex items-center justify-between">
        <button
          type="button"
          onClick={() => setShowPhotoDrawer((v) => !v)}
          className="inline-flex items-center gap-1.5 rounded-full border border-gold/40 bg-black/40 px-4 py-2 text-[11px] uppercase tracking-[0.2em] text-gold backdrop-blur-sm transition hover:border-gold hover:bg-gold hover:text-[#1B0F0B]"
        >
          <ImagePlus className="h-3.5 w-3.5" />
          <span>Intro Photos ({introPhotos.length})</span>
        </button>

        <button
          type="button"
          onClick={handleSkip}
          className="inline-flex items-center gap-1.5 rounded-full border border-gold/40 bg-black/40 px-4 py-2 text-[11px] uppercase tracking-[0.22em] text-cream/90 backdrop-blur-sm transition hover:border-gold hover:bg-gold hover:text-[#1B0F0B]"
        >
          <span>Skip Intro</span>
          <SkipForward className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Simple Intro Photo Drawer */}
      <AnimatePresence>
        {showPhotoDrawer && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="fixed left-5 top-16 z-50 w-72 sm:w-80 rounded-sm border border-gold/40 bg-[#1F120D]/95 p-4 shadow-2xl backdrop-blur-md"
          >
            <div className="flex items-center justify-between">
              <p className="text-xs uppercase tracking-[0.22em] text-gold">Countdown Photos</p>
              <button
                type="button"
                onClick={() => setShowPhotoDrawer(false)}
                className="text-cream/60 hover:text-cream"
                aria-label="Close photo drawer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="mt-1 text-[11px] text-cream/60">
              Countdown pauses while open. Photos are saved locally.
            </p>
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              multiple
              className="hidden"
              onChange={(e) => {
                if (e.target.files && e.target.files.length > 0) {
                  onUploadIntroPhotos(e.target.files);
                  e.target.value = '';
                }
              }}
            />
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="mt-3 flex w-full items-center justify-center gap-2 rounded-sm border border-dashed border-gold/50 py-2.5 text-xs text-gold transition hover:bg-gold/10"
            >
              <Upload className="h-3.5 w-3.5" />
              <span>Upload Intro Photos</span>
            </button>
            <input
              ref={songFileRef}
              type="file"
              accept="audio/*"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) {
                  onUploadSong(f);
                  e.target.value = '';
                }
              }}
            />
            <button
              type="button"
              onClick={() => songFileRef.current?.click()}
              className="mt-2 flex w-full items-center justify-center gap-2 rounded-sm border border-gold/35 py-2 text-xs text-cream/85 transition hover:bg-gold/10"
            >
              <Upload className="h-3 w-3" />
              <span>{hasSong ? 'Change Background Song' : 'Choose Background Song'}</span>
            </button>
            {introPhotos.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-2 max-h-48 overflow-y-auto">
                {introPhotos.map((p, idx) => (
                  <MiniIntroThumb
                    key={p.id}
                    photo={p}
                    canLeft={idx > 0}
                    canRight={idx < introPhotos.length - 1}
                    onLeft={() => onReorderIntroPhoto(p.id, -1)}
                    onRight={() => onReorderIntroPhoto(p.id, 1)}
                    onDelete={() => onDeleteIntroPhoto(p.id)}
                  />
                ))}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Ambient Sparkles */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        {SPARKLES.map((s) => (
          <motion.span
            key={s.id}
            className="absolute rounded-full bg-[#E5C990]"
            style={{
              left: s.left,
              top: s.top,
              width: s.size,
              height: s.size,
              boxShadow: '0 0 8px rgba(229, 201, 144, 0.8)',
            }}
            animate={{ opacity: [0.12, 0.8, 0.12], scale: [0.8, 1.25, 0.8] }}
            transition={{
              duration: s.duration,
              delay: s.delay,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
          />
        ))}
      </div>

      {/* Floating Polaroid Photos framing the center */}
      {stage === 'countdown' && (
        <>
          <FloatingPhoto
            photo={slots[0]}
            className="left-[5%] top-[18%] h-44 w-36 lg:h-52 lg:w-44"
            rotate={-8}
            delay={0.2}
          />
          <FloatingPhoto
            photo={slots[1]}
            className="right-[5%] top-[16%] h-44 w-36 lg:h-52 lg:w-44"
            rotate={7}
            delay={0.4}
          />
          <FloatingPhoto
            photo={slots[2]}
            className="left-[7%] bottom-[13%] h-40 w-48 lg:h-44 lg:w-56"
            rotate={5}
            delay={0.6}
          />
          <FloatingPhoto
            photo={slots[3]}
            className="right-[7%] bottom-[13%] h-40 w-48 lg:h-44 lg:w-56"
            rotate={-6}
            delay={0.8}
          />
        </>
      )}

      {/* Perfectly Centered Countdown / Reveal */}
      <AnimatePresence mode="wait">
        {stage === 'ready' ? (
          <motion.div
            key="stage-ready"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96 }}
            transition={{ duration: 0.55 }}
            className="relative z-10 flex flex-col items-center justify-center px-6 text-center"
          >
            <p className="text-xs uppercase tracking-[0.38em] text-rose">
              Memory Lane · Oct – Dec 2026
            </p>
            <h1 className="mt-4 font-serif text-4xl sm:text-6xl font-semibold text-burgundy">
              Forever, in Little Moments
            </h1>
            <p className="mt-4 font-hand text-2xl sm:text-3xl text-burgundy/80">
              Press start to begin the music and countdown.
            </p>
            <motion.button
              type="button"
              whileHover={{ scale: 1.04, y: -2 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => {
                onStartMusic();
                setStage('countdown');
              }}
              className="mt-9 inline-flex items-center gap-2 rounded-full bg-rose px-9 py-4 text-xs sm:text-sm font-medium uppercase tracking-[0.24em] text-white shadow-[0_10px_30px_rgba(217,137,160,0.45)] transition hover:bg-burgundy"
            >
              <span>START OUR STORY ❤️</span>
            </motion.button>
          </motion.div>
        ) : stage === 'countdown' ? (
          <motion.div
            key="stage-countdown"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, scale: 1.08 }}
            transition={{ duration: 0.6 }}
            className="relative z-10 flex flex-col items-center justify-center px-6 text-center"
          >
            <p className="text-[11px] sm:text-xs uppercase tracking-[0.38em] text-burgundy/75">
              A little surprise is waiting for you
            </p>

            {/* Giant Countdown Ring */}
            <div className="relative mt-8 flex h-72 w-72 sm:h-80 sm:w-80 md:h-[340px] md:w-[340px] items-center justify-center rounded-full bg-white/55 shadow-[0_22px_60px_rgba(217,137,160,0.36)] backdrop-blur-sm">
              <svg className="h-full w-full -rotate-90" viewBox="0 0 280 280" aria-hidden="true">
                <circle
                  cx="140"
                  cy="140"
                  r="124"
                  fill="none"
                  stroke="rgba(217, 137, 160, 0.25)"
                  strokeWidth="3"
                />
                <motion.circle
                  cx="140"
                  cy="140"
                  r="124"
                  fill="none"
                  stroke="#D989A0"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  animate={{ strokeDashoffset }}
                  transition={{ duration: 0.85, ease: 'linear' }}
                />
              </svg>

              <div className="absolute inset-0 flex items-center justify-center">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={count}
                    initial={{ opacity: 0, scale: 0.65 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 1.25 }}
                    transition={{ duration: 0.45, ease: 'easeOut' }}
                    className="font-serif text-8xl sm:text-9xl font-semibold text-burgundy drop-shadow-[0_6px_22px_rgba(217,137,160,0.4)]"
                  >
                    {count}
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>

            <p className="mt-8 max-w-md font-hand text-2xl sm:text-3xl text-burgundy/85">
              Every second brings us closer to another beautiful memory.
            </p>
          </motion.div>
        ) : (
          <motion.div
            key="stage-reveal"
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.9, ease: 'easeOut' }}
            className="relative z-10 flex max-w-3xl flex-col items-center justify-center px-6 text-center"
          >
            <p className="text-xs uppercase tracking-[0.42em] text-rose">
              And here we are...
            </p>
            <h1 className="mt-4 font-serif text-4xl sm:text-6xl md:text-7xl font-semibold tracking-wider text-burgundy drop-shadow-[0_6px_22px_rgba(217,137,160,0.3)]">
              HAPPY NEW YEAR
            </h1>
            <div className="mt-3 font-serif text-6xl sm:text-8xl font-bold tracking-[0.16em] text-burgundy">
              2027 ❤️
            </div>
            <p className="mt-6 font-hand text-2xl sm:text-4xl text-rose">
              Here&apos;s to another year of us.
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
