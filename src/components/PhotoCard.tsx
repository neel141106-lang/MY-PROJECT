import React from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, Heart } from 'lucide-react';
import { PhotoItem } from '../types';
import { usePhotoUrl } from '../hooks/usePhotoUrl';

interface PhotoCardProps {
  photo: PhotoItem;
  index: number;
  variant?: 'polaroid' | 'filmstrip' | 'collage';
  onView: () => void;
  onToggleFavourite: (id: string) => void;
  onMoveLeft?: () => void;
  onMoveRight?: () => void;
}

export const PhotoCard: React.FC<PhotoCardProps> = ({
  photo,
  index,
  variant = 'polaroid',
  onView,
  onToggleFavourite,
  onMoveLeft,
  onMoveRight,
}) => {
  const url = usePhotoUrl(photo.blobKey);
  const rotations = [-2.2, 1.4, -1.1, 2.0, -1.6, 0.8];
  const tilt = variant === 'filmstrip' ? 0 : rotations[index % rotations.length];

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      style={{ rotate: tilt }}
      whileHover={{ rotate: 0, scale: 1.02, zIndex: 10 }}
      transition={{ duration: 0.25 }}
      className={`group relative cursor-pointer ${
        variant === 'filmstrip'
          ? 'rounded-sm border-y-[10px] border-x-[6px] border-dashed border-brown/80 bg-[#2C211B] p-2 shadow-paper'
          : 'polaroid-frame'
      }`}
      onClick={onView}
    >
      {/* Washi tape accent for polaroid */}
      {variant === 'polaroid' && (
        <div
          className={`pointer-events-none absolute -top-2.5 left-1/2 h-5 w-16 -translate-x-1/2 rounded-[1px] ${
            index % 3 === 0 ? 'washi-tape' : index % 3 === 1 ? 'washi-tape-sage' : 'washi-tape-gold'
          }`}
          aria-hidden="true"
        />
      )}

      <div className="relative aspect-[4/3] w-full overflow-hidden bg-beige/60">
        {url ? (
          <img
            src={url}
            alt={photo.caption || 'Memory'}
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-xs text-brown/45">
            Loading...
          </div>
        )}

        {/* Favourite button */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onToggleFavourite(photo.id);
          }}
          className={`absolute right-2 top-2 rounded-full p-1.5 backdrop-blur-sm transition ${
            photo.favourite
              ? 'bg-cream/90 text-rose shadow-sm'
              : 'bg-brown/40 text-cream/80 opacity-0 group-hover:opacity-100 hover:bg-cream hover:text-rose'
          }`}
          aria-label={photo.favourite ? 'Unfavourite photo' : 'Favourite photo'}
        >
          <Heart className={`h-3.5 w-3.5 ${photo.favourite ? 'fill-rose' : ''}`} />
        </button>

        {/* Reorder controls */}
        {(onMoveLeft || onMoveRight) && (
          <div
            className="absolute bottom-2 left-2 flex gap-1 opacity-0 transition group-hover:opacity-100"
            onClick={(e) => e.stopPropagation()}
          >
            {onMoveLeft && (
              <button
                type="button"
                onClick={onMoveLeft}
                className="rounded-full bg-cream/90 p-1 text-brown shadow hover:bg-gold hover:text-brown-dark"
                aria-label="Move photo earlier"
              >
                <ArrowLeft className="h-3 w-3" />
              </button>
            )}
            {onMoveRight && (
              <button
                type="button"
                onClick={onMoveRight}
                className="rounded-full bg-cream/90 p-1 text-brown shadow hover:bg-gold hover:text-brown-dark"
                aria-label="Move photo later"
              >
                <ArrowRight className="h-3 w-3" />
              </button>
            )}
          </div>
        )}
      </div>

      <div className={`mt-3 px-1 text-center ${variant === 'filmstrip' ? 'text-cream/90' : 'text-brown'}`}>
        <p className="font-hand text-xl leading-snug line-clamp-1">
          {photo.caption || 'Untitled moment'}
        </p>
        {photo.date && (
          <p className={`mt-0.5 text-[10px] uppercase tracking-[0.2em] ${variant === 'filmstrip' ? 'text-gold/80' : 'text-kraft'}`}>
            {photo.date}
          </p>
        )}
      </div>
    </motion.div>
  );
};
