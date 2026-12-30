import React from 'react';

export const FloralCorner: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg
    viewBox="0 0 120 120"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={`pointer-events-none select-none ${className}`}
    aria-hidden="true"
  >
    <path
      d="M12 108C20 76 42 46 88 24"
      stroke="#B9A27B"
      strokeWidth="1.2"
      strokeLinecap="round"
      opacity="0.65"
    />
    <path
      d="M28 84C18 72 16 58 24 46C34 56 36 70 28 84Z"
      fill="#899078"
      opacity="0.28"
    />
    <path
      d="M52 56C48 40 54 26 68 20C70 34 64 48 52 56Z"
      fill="#899078"
      opacity="0.24"
    />
    <path
      d="M42 74C56 76 68 70 76 58C62 56 50 62 42 74Z"
      fill="#B9A27B"
      opacity="0.22"
    />
    <circle cx="88" cy="24" r="5" fill="#B98583" opacity="0.55" />
    <circle cx="82" cy="18" r="3.5" fill="#B98583" opacity="0.35" />
    <circle cx="94" cy="28" r="3" fill="#B9A27B" opacity="0.45" />
    <circle cx="34" cy="40" r="2.5" fill="#B98583" opacity="0.4" />
  </svg>
);

export const OrnamentalDivider: React.FC<{ className?: string }> = ({ className = '' }) => (
  <div className={`flex items-center justify-center gap-3 ${className}`} aria-hidden="true">
    <span className="h-[1px] w-14 sm:w-20 bg-gradient-to-r from-transparent to-gold/70" />
    <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 text-rose/75" fill="currentColor">
      <path d="M12 21s-7-4.5-9.2-8.4C1.2 9.6 2.8 6 6.2 5.4c1.9-.3 3.7.6 4.8 2.1L12 8.9l1-1.4c1.1-1.5 2.9-2.4 4.8-2.1 3.4.6 5 4.2 3.4 7.2C19 16.5 12 21 12 21z" />
    </svg>
    <span className="h-[1px] w-14 sm:w-20 bg-gradient-to-l from-transparent to-gold/70" />
  </div>
);
