import React, { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Heart, X } from 'lucide-react';
import { PhotoItem } from '../types';
import { usePhotoUrl } from '../hooks/usePhotoUrl';

interface PhotoLightboxProps {
  photos: PhotoItem[];
  activeIndex: number | null;
  onClose: () => void;
  onNavigate: (index: number) => void;
  onToggleFavourite: (id: string) => void;
}

const LightboxImage: React.FC<{ photo: PhotoItem }> = ({ photo }) => {
  const url = usePhotoUrl(photo.blobKey);
  if (!url) {
    return (
      <div className="flex h-64 w-64 items-center justify-center rounded bg-beige/40 text-sm text-brown/60">
        Loading memory...
      </div>
    );
  }
  return (
    <img
      src={url}
      alt={photo.caption || 'Scrapbook memory'}
      className="max-h-[68vh] w-auto max-w-full rounded-sm object-contain shadow-2xl"
    />
  );
};

export const PhotoLightbox: React.FC<PhotoLightboxProps> = ({
  photos,
  activeIndex,
  onClose,
  onNavigate,
  onToggleFavourite,
}) => {
  const photo = activeIndex !== null ? photos[activeIndex] : null;

  useEffect(() => {
    if (activeIndex === null) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight' && activeIndex < photos.length - 1) onNavigate(activeIndex + 1);
      if (e.key === 'ArrowLeft' && activeIndex > 0) onNavigate(activeIndex - 1);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [activeIndex, photos.length, onClose, onNavigate]);

  return (
    <AnimatePresence>
      {photo && activeIndex !== null && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-brown-dark/90 p-4 backdrop-blur-sm"
          onClick={onClose}
        >
          <button
            type="button"
            onClick={onClose}
            className="absolute right-5 top-5 rounded-full border border-cream/30 bg-brown/60 p-2.5 text-cream transition hover:bg-cream hover:text-brown"
            aria-label="Close photo viewer"
          >
            <X className="h-5 w-5" />
          </button>

          {activeIndex > 0 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onNavigate(activeIndex - 1);
              }}
              className="absolute left-3 sm:left-6 top-1/2 -translate-y-1/2 rounded-full border border-cream/30 bg-brown/60 p-2.5 text-cream transition hover:bg-cream hover:text-brown"
              aria-label="Previous photo"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
          )}

          {activeIndex < photos.length - 1 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onNavigate(activeIndex + 1);
              }}
              className="absolute right-3 sm:right-6 top-1/2 -translate-y-1/2 rounded-full border border-cream/30 bg-brown/60 p-2.5 text-cream transition hover:bg-cream hover:text-brown"
              aria-label="Next photo"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          )}

          <motion.div
            key={photo.id}
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.94 }}
            transition={{ duration: 0.25 }}
            className="flex max-w-4xl flex-col items-center rounded-sm bg-[#FDFAF5] p-4 sm:p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <LightboxImage photo={photo} />

            <div className="mt-4 flex w-full items-start justify-between gap-4 border-t border-kraft/25 pt-3">
              <div className="text-left">
                {photo.caption && (
                  <p className="font-hand text-2xl text-brown">{photo.caption}</p>
                )}
                {photo.memoryNote && (
                  <p className="mt-1 text-sm italic text-brown/75">{photo.memoryNote}</p>
                )}
                <p className="mt-1 text-[11px] uppercase tracking-widest text-kraft">
                  {photo.month} 2026 {photo.date ? `· ${photo.date}` : ''}
                </p>
              </div>

              <button
                type="button"
                onClick={() => onToggleFavourite(photo.id)}
                className={`rounded-full p-2 transition ${
                  photo.favourite
                    ? 'bg-rose/15 text-rose'
                    : 'text-brown/40 hover:bg-beige hover:text-rose'
                }`}
                aria-label={photo.favourite ? 'Remove from favourites' : 'Add to favourites'}
              >
                <Heart className={`h-5 w-5 ${photo.favourite ? 'fill-rose' : ''}`} />
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
