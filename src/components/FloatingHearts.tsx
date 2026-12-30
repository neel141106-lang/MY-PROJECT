import React from 'react';
import { motion } from 'framer-motion';

const HEARTS = Array.from({ length: 18 }, (_, i) => ({
  id: i,
  left: `${(i * 19 + 5) % 96}%`,
  size: i % 4 === 0 ? 22 : i % 3 === 0 ? 15 : 10,
  duration: 11 + (i % 6) * 2.2,
  delay: (i % 8) * 1.1,
  opacity: i % 4 === 0 ? 0.22 : 0.35,
  color: i % 3 === 0 ? '#D989A0' : i % 3 === 1 ? '#E69EB3' : '#C95B7A',
}));

const HeartSvg: React.FC<{ className?: string; color?: string }> = ({
  className = '',
  color = 'currentColor',
}) => (
  <svg viewBox="0 0 24 24" fill={color} className={className} aria-hidden="true">
    <path d="M12 21s-7-4.5-9.2-8.4C1.2 9.6 2.8 6 6.2 5.4c1.9-.3 3.7.6 4.8 2.1L12 8.9l1-1.4c1.1-1.5 2.9-2.4 4.8-2.1 3.4.6 5 4.2 3.4 7.2C19 16.5 12 21 12 21z" />
  </svg>
);

export const FloatingHearts: React.FC = () => {
  return (
    <div
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      aria-hidden="true"
    >
      {/* Large soft translucent hearts for depth */}
      <HeartSvg
        color="#D989A0"
        className="absolute -left-16 top-[14%] h-72 w-72 opacity-[0.07] -rotate-12"
      />
      <HeartSvg
        color="#E69EB3"
        className="absolute -right-20 top-[46%] h-80 w-80 opacity-[0.08] rotate-12"
      />
      <HeartSvg
        color="#C95B7A"
        className="absolute left-[18%] bottom-[-4%] h-64 w-64 opacity-[0.05] rotate-6"
      />

      {/* Continuously floating smaller hearts */}
      {HEARTS.map((h) => (
        <motion.div
          key={h.id}
          className="absolute -bottom-8"
          style={{ left: h.left, opacity: h.opacity }}
          animate={{
            y: [0, -1100],
            x: [0, h.id % 2 === 0 ? 18 : -18, 0],
            rotate: [0, h.id % 2 === 0 ? 15 : -15, 0],
          }}
          transition={{
            duration: h.duration,
            delay: h.delay,
            repeat: Infinity,
            ease: 'linear',
          }}
        >
          <HeartSvg color={h.color} className="drop-shadow-[0_2px_6px_rgba(217,137,160,0.45)]" />
        </motion.div>
      ))}
    </div>
  );
};
