import React, { useRef } from 'react';
import { motion } from 'framer-motion';
import { ImagePlus, Trash2, Upload } from 'lucide-react';
import { ChapterData, MonthKey, PhotoItem } from '../types';
import { usePhotoUrl } from '../hooks/usePhotoUrl';

interface StoryChapterProps {
  chapter: ChapterData;
  photos: PhotoItem[];
  index: number;
  onUploadPhotos: (month: MonthKey, files: FileList) => Promise<void>;
  onUpdateChapter: (month: MonthKey, patch: Partial<ChapterData>) => void;
  onUpdatePhoto: (id: string, patch: Partial<PhotoItem>) => void;
  onDeletePhoto: (id: string) => void;
  onViewPhoto: (id: string) => void;
}

const StoryPhotoFrame: React.FC<{
  photo: PhotoItem;
  featured?: boolean;
  tilt?: number;
  onUpdate: (patch: Partial<PhotoItem>) => void;
  onDelete: () => void;
  onView: () => void;
}> = ({ photo, featured = false, tilt = 0, onUpdate, onDelete, onView }) => {
  const url = usePhotoUrl(photo.blobKey);

  return (
    <motion.figure
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.7, ease: 'easeOut' }}
      style={{ rotate: featured ? 0 : tilt }}
      whileHover={{ rotate: 0, scale: 1.015 }}
      className={`group relative ${
        featured
          ? 'bg-[#FDFBF7] p-3 sm:p-4 pb-8 shadow-[0_22px_50px_-18px_rgba(45,30,23,0.28)] border border-kraft/25'
          : 'polaroid-frame'
      }`}
    >
      {/* Subtle washi tape on supporting photos */}
      {!featured && (
        <div
          className="washi-tape-gold pointer-events-none absolute -top-2.5 left-1/2 h-5 w-16 -translate-x-1/2 rounded-[1px]"
          aria-hidden="true"
        />
      )}

      <div
        onClick={onView}
        className={`relative w-full cursor-pointer overflow-hidden bg-beige/60 ${
          featured ? 'aspect-[16/10]' : 'aspect-[4/5]'
        }`}
      >
        {url ? (
          <img
            src={url}
            alt={photo.caption || 'Memory'}
            className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-xs text-brown/40">
            Loading...
          </div>
        )}

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onDelete();
          }}
          className="absolute right-2.5 top-2.5 rounded-full bg-brown/60 p-1.5 text-cream opacity-0 backdrop-blur-sm transition group-hover:opacity-100 hover:bg-rose"
          aria-label="Remove photo"
        >
          <Trash2 className="h-3.5 w-3.5" />
        </button>
      </div>

      <figcaption className="mt-3 flex flex-col items-center gap-1 px-1 text-center">
        <input
          type="text"
          value={photo.caption}
          onChange={(e) => onUpdate({ caption: e.target.value })}
          placeholder="Add a caption..."
          className="w-full bg-transparent text-center font-hand text-2xl text-brown placeholder:text-brown/35 focus:outline-none"
        />
        <input
          type="text"
          value={photo.date}
          onChange={(e) => onUpdate({ date: e.target.value })}
          placeholder="Date (optional)"
          className="w-32 bg-transparent text-center text-[10px] uppercase tracking-[0.22em] text-kraft placeholder:text-kraft/40 focus:outline-none"
        />
      </figcaption>
    </motion.figure>
  );
};

export const StoryChapter: React.FC<StoryChapterProps> = ({
  chapter,
  photos,
  index,
  onUploadPhotos,
  onUpdateChapter,
  onUpdatePhoto,
  onDeletePhoto,
  onViewPhoto,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const heroPhoto = photos[0];
  const restPhotos = photos.slice(1);
  const tilts = [-1.8, 1.5, -1.2, 2.0, -1.4, 1.1];

  return (
    <motion.section
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.1 }}
      transition={{ duration: 0.85 }}
      className="mx-auto w-full max-w-7xl px-6 sm:px-10 py-24 sm:py-32 border-t border-kraft/20"
    >
      {/* Chapter Header */}
      <div className="mx-auto max-w-2xl text-center">
        <p className="text-[11px] uppercase tracking-[0.38em] text-kraft">
          Chapter 0{index + 1} · {chapter.title}
        </p>
        <h2 className="mt-3 font-serif text-4xl sm:text-5xl md:text-6xl font-semibold text-brown">
          {chapter.subtitle}
        </h2>

        <textarea
          value={chapter.description}
          onChange={(e) => onUpdateChapter(chapter.key, { description: e.target.value })}
          placeholder={`Write a line or two about ${chapter.title.toLowerCase()}...`}
          rows={2}
          className="mt-5 w-full resize-none bg-transparent text-center font-body text-base sm:text-lg italic leading-relaxed text-brown/80 placeholder:text-brown/35 focus:outline-none"
        />

        <div className="mt-4">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            multiple
            className="hidden"
            onChange={(e) => {
              if (e.target.files && e.target.files.length > 0) {
                onUploadPhotos(chapter.key, e.target.files);
                e.target.value = '';
              }
            }}
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-2 rounded-full border border-kraft/45 bg-cream/80 px-5 py-2 text-xs uppercase tracking-[0.2em] text-brown/85 transition hover:border-brown hover:bg-brown hover:text-cream"
          >
            <Upload className="h-3.5 w-3.5" />
            <span>Add Photos</span>
          </button>
        </div>
      </div>

      {/* Editorial Photo Layout */}
      <div className="mt-14 space-y-12">
        {photos.length === 0 ? (
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="mx-auto flex max-w-xl flex-col items-center justify-center rounded-sm border border-dashed border-kraft/50 bg-[#FDFBF7]/60 px-8 py-16 text-center transition hover:border-rose/70 hover:bg-[#FDFBF7]"
          >
            <ImagePlus className="h-8 w-8 text-kraft/70" />
            <p className="mt-4 font-hand text-3xl text-brown/75">
              Add your {chapter.title.toLowerCase()} photos
            </p>
            <p className="mt-1 text-xs text-brown/50">
              Select one or more photographs from your laptop
            </p>
          </button>
        ) : (
          <>
            {heroPhoto && (
              <div className="mx-auto max-w-4xl">
                <StoryPhotoFrame
                  photo={heroPhoto}
                  featured
                  onUpdate={(patch) => onUpdatePhoto(heroPhoto.id, patch)}
                  onDelete={() => onDeletePhoto(heroPhoto.id)}
                  onView={() => onViewPhoto(heroPhoto.id)}
                />
              </div>
            )}

            {restPhotos.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-9 pt-2">
                {restPhotos.map((photo, idx) => (
                  <StoryPhotoFrame
                    key={photo.id}
                    photo={photo}
                    tilt={tilts[idx % tilts.length]}
                    onUpdate={(patch) => onUpdatePhoto(photo.id, patch)}
                    onDelete={() => onDeletePhoto(photo.id)}
                    onView={() => onViewPhoto(photo.id)}
                  />
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </motion.section>
  );
};
