import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { BookOpen, Sparkles, Volume2, VolumeX, SkipForward } from 'lucide-react';

type IntroStage = 'countdown' | 'greeting' | 'cover';

interface NewYearIntroProps {
  partnerName: string;
  initialStage?: IntroStage;
  onOpenStory: () => void;
}

// Gentle celebratory chord using Web Audio API (only triggered when user enables sound)
function playCelebrationChime(ctx: AudioContext) {
  const notes = [523.25, 659.25, 783.99, 1046.5];
  const now = ctx.currentTime;
  notes.forEach((freq, i) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now + i * 0.12);
    gain.gain.setValueAtTime(0.001, now + i * 0.12);
    gain.gain.exponentialRampToValueAtTime(0.08, now + i * 0.12 + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.12 + 1.8);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now + i * 0.12);
    osc.stop(now + i * 0.12 + 1.9);
  });
}

function playSoftTick(ctx: AudioContext) {
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(880, now);
  osc.frequency.exponentialRampToValueAtTime(320, now + 0.04);
  gain.gain.setValueAtTime(0.03, now);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.06);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.07);
}

const STARS = Array.from({ length: 40 }, (_, i) => ({
  id: i,
  left: `${(i * 37) % 100}%`,
  top: `${(i * 53) % 100}%`,
  size: (i % 3) + 1.5,
  delay: (i % 7) * 0.4,
  duration: 2.5 + (i % 4),
}));

const FIREWORKS = [
  { id: 1, left: '18%', top: '24%', delay: 0.2, color: '#C4A46A' },
  { id: 2, left: '80%', top: '22%', delay: 0.9, color: '#E8C98A' },
  { id: 3, left: '32%', top: '65%', delay: 1.5, color: '#D4A89F' },
  { id: 4, left: '72%', top: '68%', delay: 0.6, color: '#C4A46A' },
  { id: 5, left: '50%', top: '18%', delay: 1.9, color: '#F3DFB0' },
];

export const NewYearIntro: React.FC<NewYearIntroProps> = ({
  partnerName,
  initialStage = 'countdown',
  onOpenStory,
}) => {
  const [stage, setStage] = useState<IntroStage>(initialStage);
  const [count, setCount] = useState(10);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const countdownTimerRef = useRef<number | null>(null);
  const greetingTimerRef = useRef<number | null>(null);

  const progress = useMemo(() => ((10 - count + 1) / 10) * 100, [count]);

  const clearAllTimers = () => {
    if (countdownTimerRef.current !== null) {
      window.clearTimeout(countdownTimerRef.current);
      countdownTimerRef.current = null;
    }
    if (greetingTimerRef.current !== null) {
      window.clearTimeout(greetingTimerRef.current);
      greetingTimerRef.current = null;
    }
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      clearAllTimers();
      if (audioCtxRef.current) {
        audioCtxRef.current.close().catch(() => {});
      }
    };
  }, []);

  // Countdown stage: exactly 10 seconds (10 -> 1, 1 second per step)
  useEffect(() => {
    if (stage !== 'countdown') return;

    if (soundEnabled && audioCtxRef.current) {
      playSoftTick(audioCtxRef.current);
    }

    countdownTimerRef.current = window.setTimeout(() => {
      if (count > 1) {
        setCount((prev) => prev - 1);
      } else {
        setStage('greeting');
      }
    }, 1000);

    return () => {
      if (countdownTimerRef.current !== null) {
        window.clearTimeout(countdownTimerRef.current);
        countdownTimerRef.current = null;
      }
    };
  }, [stage, count, soundEnabled]);

  // Greeting stage: ~4 seconds
  useEffect(() => {
    if (stage !== 'greeting') return;

    if (soundEnabled && audioCtxRef.current) {
      playCelebrationChime(audioCtxRef.current);
    }

    greetingTimerRef.current = window.setTimeout(() => {
      setStage('cover');
    }, 4000);

    return () => {
      if (greetingTimerRef.current !== null) {
        window.clearTimeout(greetingTimerRef.current);
        greetingTimerRef.current = null;
      }
    };
  }, [stage, soundEnabled]);

  const handleSkipIntro = () => {
    clearAllTimers();
    setStage('cover');
  };

  const toggleSound = () => {
    if (!soundEnabled) {
      try {
        const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (!audioCtxRef.current) {
          audioCtxRef.current = new AudioCtx();
        }
        if (audioCtxRef.current.state === 'suspended') {
          audioCtxRef.current.resume().catch(() => {});
        }
        setSoundEnabled(true);
        if (stage === 'greeting') {
          playCelebrationChime(audioCtxRef.current);
        } else if (stage === 'countdown') {
          playSoftTick(audioCtxRef.current);
        }
      } catch {
        setSoundEnabled(false);
      }
    } else {
      setSoundEnabled(false);
    }
  };

  const coupleDisplay = partnerName.trim()
    ? `SIDHI & ${partnerName.trim().toUpperCase()}`
    : 'SIDHI';

  return (
    <div
      className="relative min-h-screen w-full overflow-hidden flex items-center justify-center"
      style={{
        background:
          stage === 'cover'
            ? 'radial-gradient(circle at 50% 40%, #F4EBDD 0%, #E9DDC9 55%, #D9C8AF 100%)'
            : 'radial-gradient(circle at 50% 35%, #4A1422 0%, #2D0C15 55%, #1E0F0D 100%)',
      }}
    >
      {/* Film grain overlay */}
      <div className="film-grain-intro" aria-hidden="true" />

      {/* Top controls: Sound toggle & Skip Intro */}
      {stage !== 'cover' && (
        <div className="fixed top-5 left-5 right-5 z-40 flex items-center justify-between">
          <button
            type="button"
            onClick={toggleSound}
            className="flex items-center gap-2 rounded-full border border-gold/40 bg-burgundy-deep/60 px-3.5 py-2 text-xs tracking-widest uppercase text-gold backdrop-blur-sm transition hover:bg-burgundy/80 hover:border-gold"
            aria-label={soundEnabled ? 'Mute celebratory sound' : 'Enable celebratory sound'}
          >
            {soundEnabled ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
            <span className="hidden sm:inline">{soundEnabled ? 'Sound On' : 'Sound Off'}</span>
          </button>

          <button
            type="button"
            onClick={handleSkipIntro}
            className="flex items-center gap-1.5 rounded-full border border-gold/40 bg-burgundy-deep/60 px-4 py-2 text-xs tracking-widest uppercase text-cream/90 backdrop-blur-sm transition hover:bg-gold hover:text-burgundy-deep"
          >
            <span>Skip Intro</span>
            <SkipForward className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* Ambient stars & sparkles for Stages 1 & 2 */}
      {stage !== 'cover' && (
        <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
          {STARS.map((star) => (
            <motion.span
              key={star.id}
              className="absolute rounded-full bg-gold"
              style={{
                left: star.left,
                top: star.top,
                width: star.size,
                height: star.size,
                boxShadow: '0 0 8px rgba(196, 164, 106, 0.8)',
              }}
              animate={{ opacity: [0.15, 0.85, 0.15], scale: [0.8, 1.3, 0.8] }}
              transition={{
                duration: star.duration,
                delay: star.delay,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
            />
          ))}

          {/* Soft golden fireworks bursts */}
          {FIREWORKS.map((fw) => (
            <motion.div
              key={fw.id}
              className="absolute"
              style={{ left: fw.left, top: fw.top }}
              initial={{ opacity: 0, scale: 0.2 }}
              animate={{
                opacity: stage === 'greeting' ? [0, 0.9, 0] : [0, 0.35, 0],
                scale: stage === 'greeting' ? [0.2, 1.4, 1.7] : [0.2, 1, 1.2],
              }}
              transition={{
                duration: stage === 'greeting' ? 2.1 : 3.2,
                delay: fw.delay,
                repeat: Infinity,
                ease: 'easeOut',
              }}
            >
              <div className="relative h-28 w-28 -translate-x-1/2 -translate-y-1/2">
                {Array.from({ length: 12 }).map((_, i) => (
                  <span
                    key={i}
                    className="absolute left-1/2 top-1/2 h-8 w-[1.5px] origin-bottom rounded-full"
                    style={{
                      background: `linear-gradient(to top, transparent, ${fw.color})`,
                      transform: `translate(-50%, -100%) rotate(${i * 30}deg)`,
                    }}
                  />
                ))}
              </div>
            </motion.div>
          ))}
        </div>
      )}

      <AnimatePresence mode="wait">
        {/* STAGE 1: COUNTDOWN */}
        {stage === 'countdown' && (
          <motion.div
            key="stage-countdown"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, scale: 0.96 }}
            transition={{ duration: 0.6 }}
            className="relative z-10 flex flex-col items-center justify-center px-6 text-center"
          >
            {/* Vintage clock ring */}
            <div className="relative flex h-64 w-64 sm:h-80 sm:w-80 items-center justify-center rounded-full border border-gold/40 shadow-[0_0_60px_rgba(196,164,106,0.12)]">
              <div className="absolute inset-3 rounded-full border border-dashed border-gold/30" />
              <div className="absolute inset-6 rounded-full border border-gold/20" />

              {/* Subtle Roman numeral clock ticks */}
              {['XII', 'III', 'VI', 'IX'].map((num, idx) => (
                <span
                  key={num}
                  className="absolute font-serif text-xs tracking-widest text-gold/70"
                  style={
                    idx === 0
                      ? { top: '10px' }
                      : idx === 1
                        ? { right: '12px' }
                        : idx === 2
                          ? { bottom: '10px' }
                          : { left: '12px' }
                  }
                >
                  {num}
                </span>
              ))}

              {/* Animated countdown number */}
              <AnimatePresence mode="wait">
                <motion.div
                  key={count}
                  initial={{ opacity: 0, scale: 0.6, y: 12 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 1.25, y: -10 }}
                  transition={{ duration: 0.45, ease: 'easeOut' }}
                  className="font-serif text-7xl sm:text-9xl font-medium tracking-wider text-gold drop-shadow-[0_0_24px_rgba(196,164,106,0.45)]"
                >
                  {count}
                </motion.div>
              </AnimatePresence>
            </div>

            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.25 }}
              className="mt-10 font-hand text-2xl sm:text-3xl tracking-wide text-cream/90"
            >
              Something beautiful is waiting for you...
            </motion.p>

            {/* Subtle progress indicator */}
            <div className="mt-6 h-[2px] w-56 sm:w-72 overflow-hidden rounded-full bg-gold/20">
              <motion.div
                className="h-full bg-gradient-to-r from-gold/60 via-gold to-[#F3DFB0]"
                animate={{ width: `${progress}%` }}
                transition={{ duration: 0.85, ease: 'linear' }}
              />
            </div>
            <p className="mt-3 text-[11px] uppercase tracking-[0.28em] text-gold/60">
              Counting down to midnight
            </p>
          </motion.div>
        )}

        {/* STAGE 2: HAPPY NEW YEAR */}
        {stage === 'greeting' && (
          <motion.div
            key="stage-greeting"
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.04 }}
            transition={{ duration: 0.9, ease: 'easeOut' }}
            className="relative z-10 flex flex-col items-center justify-center px-6 text-center"
          >
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 }}
              className="mb-4 flex items-center gap-2 text-gold/80"
            >
              <Sparkles className="h-4 w-4" />
              <span className="text-xs uppercase tracking-[0.35em]">Midnight</span>
              <Sparkles className="h-4 w-4" />
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.25, duration: 0.8 }}
              className="font-serif text-4xl sm:text-6xl md:text-7xl font-semibold tracking-wider text-gold drop-shadow-[0_0_28px_rgba(196,164,106,0.45)]"
            >
              HAPPY NEW YEAR!
            </motion.h1>

            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.55, duration: 0.8 }}
              className="mt-4 font-serif text-6xl sm:text-8xl font-bold tracking-[0.18em] text-cream"
            >
              2027
            </motion.div>

            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.95, duration: 0.9 }}
              className="mt-6 font-hand text-2xl sm:text-4xl text-gold/95"
            >
              Here&apos;s to another year of us.
            </motion.p>
          </motion.div>
        )}

        {/* STAGE 3: SCRAPBOOK COVER */}
        {stage === 'cover' && (
          <motion.div
            key="stage-cover"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, rotateY: -18, scale: 0.96 }}
            transition={{ duration: 0.85, ease: 'easeOut' }}
            className="relative z-10 mx-auto flex w-full max-w-2xl flex-col items-center justify-center px-6 py-12"
          >
            <div className="relative w-full rounded-sm border border-kraft/50 bg-[#FBF6EE] px-8 py-12 sm:px-14 sm:py-16 text-center shadow-[0_24px_60px_-15px_rgba(73,56,46,0.32)]">
              {/* Decorative corner ornaments */}
              <div className="pointer-events-none absolute inset-4 border border-gold/40" />
              <div className="pointer-events-none absolute inset-5 border border-kraft/25" />

              {/* Washi tape top accent */}
              <div
                className="washi-tape-gold pointer-events-none absolute -top-3 left-1/2 h-6 w-28 -translate-x-1/2 rotate-[-1.5deg] rounded-[2px]"
                aria-hidden="true"
              />

              <p className="font-serif text-xs sm:text-sm uppercase tracking-[0.38em] text-kraft">
                Memory Lane
              </p>

              <h1 className="mt-5 font-serif text-3xl sm:text-5xl font-semibold leading-tight text-brown">
                Forever, in Little Moments
              </h1>

              <div className="mx-auto my-6 h-[1px] w-24 bg-gold/70" />

              <p className="font-serif text-lg sm:text-2xl tracking-[0.28em] text-rose font-medium">
                {coupleDisplay}
              </p>

              <p className="mt-3 text-xs uppercase tracking-[0.24em] text-brown/60">
                October 2026 — December 2026
              </p>

              <p className="mt-6 font-hand text-2xl sm:text-3xl text-brown/85">
                Three months. Countless memories.
              </p>

              {/* Wax seal accent */}
              <div className="mx-auto mt-7 flex h-12 w-12 items-center justify-center rounded-full wax-seal text-cream/90">
                <span className="font-serif text-xs tracking-wider">ML</span>
              </div>

              <motion.button
                type="button"
                onClick={onOpenStory}
                whileHover={{ scale: 1.03, y: -1 }}
                whileTap={{ scale: 0.98 }}
                className="mt-8 inline-flex items-center gap-2.5 rounded-full bg-brown px-8 py-3.5 text-xs sm:text-sm font-medium uppercase tracking-[0.22em] text-cream shadow-paper transition hover:bg-[#3A2B23]"
              >
                <BookOpen className="h-4 w-4 text-gold" />
                <span>Open Our Story</span>
              </motion.button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
