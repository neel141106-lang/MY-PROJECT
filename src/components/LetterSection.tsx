import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { BookOpen, Edit3, Mail, Paperclip, X } from 'lucide-react';
import { LetterData, PhotoItem } from '../types';
import { usePhotoUrl } from '../hooks/usePhotoUrl';

interface LetterSectionProps {
  letter: LetterData;
  allPhotos: PhotoItem[];
  heading: string;
  subheading?: string;
  onUpdate: (patch: Partial<LetterData>) => void;
  onViewPhoto: (photoId: string) => void;
  showFavouriteCollage?: boolean;
}

const AttachmentThumb: React.FC<{ photo: PhotoItem; onView: () => void; onRemove?: () => void }> = ({
  photo,
  onView,
  onRemove,
}) => {
  const url = usePhotoUrl(photo.blobKey);
  return (
    <div className="group relative h-24 w-24 shrink-0 polaroid-frame !p-1 !pb-3 cursor-pointer" onClick={onView}>
      {url ? (
        <img src={url} alt={photo.caption} className="h-full w-full object-cover" />
      ) : (
        <div className="h-full w-full bg-beige" />
      )}
      {onRemove && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onRemove();
          }}
          className="absolute -right-2 -top-2 rounded-full bg-brown p-0.5 text-cream opacity-0 transition group-hover:opacity-100"
          aria-label="Detach photo"
        >
          <X className="h-3 w-3" />
        </button>
      )}
    </div>
  );
};

export const LetterSection: React.FC<LetterSectionProps> = ({
  letter,
  allPhotos,
  heading,
  subheading,
  onUpdate,
  onViewPhoto,
  showFavouriteCollage = false,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [mode, setMode] = useState<'read' | 'edit'>('edit');
  const [showPicker, setShowPicker] = useState(false);

  const attachedPhotos = allPhotos.filter((p) => letter.attachmentIds.includes(p.id));
  const favouritePhotos = allPhotos.filter((p) => p.favourite);

  const toggleAttachment = (photoId: string) => {
    const exists = letter.attachmentIds.includes(photoId);
    onUpdate({
      attachmentIds: exists
        ? letter.attachmentIds.filter((id) => id !== photoId)
        : [...letter.attachmentIds, photoId],
      updatedAt: Date.now(),
    });
  };

  return (
    <section className="mx-auto max-w-5xl">
      <div className="text-center mb-5">
        <p className="text-xs uppercase tracking-[0.32em] text-kraft">{heading}</p>
        {subheading && (
          <p className="mt-1.5 font-hand text-2xl text-brown/80">{subheading}</p>
        )}
      </div>

      {/* Sealed Envelope */}
      <AnimatePresence mode="wait">
        {!isOpen ? (
          <motion.div
            key="envelope-closed"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: -12 }}
            className="mx-auto max-w-md cursor-pointer"
            onClick={() => setIsOpen(true)}
          >
            <div className="relative flex aspect-[16/10] flex-col items-center justify-center rounded-sm border border-kraft/50 bg-[#EDE2CF] p-6 text-center shadow-[0_18px_40px_-14px_rgba(73,56,46,0.28)] transition hover:-translate-y-1">
              {/* Envelope flap lines */}
              <svg
                className="pointer-events-none absolute inset-0 h-full w-full text-kraft/40"
                viewBox="0 0 100 62"
                preserveAspectRatio="none"
                aria-hidden="true"
              >
                <path d="M0 0 L50 36 L100 0" fill="none" stroke="currentColor" strokeWidth="0.6" />
                <path d="M0 62 L40 30 M100 62 L60 30" fill="none" stroke="currentColor" strokeWidth="0.4" />
              </svg>

              {/* Wax seal */}
              <motion.div
                whileHover={{ scale: 1.08 }}
                whileTap={{ scale: 0.95 }}
                className="relative z-10 flex h-16 w-16 items-center justify-center rounded-full wax-seal text-cream"
              >
                <Mail className="h-6 w-6" />
              </motion.div>

              <p className="relative z-10 mt-5 font-serif text-xl font-medium text-brown">
                {letter.title || heading}
              </p>
              <p className="relative z-10 mt-1 text-xs uppercase tracking-[0.25em] text-kraft">
                Click the seal to open
              </p>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="envelope-open"
            initial={{ opacity: 0, y: 24, rotateX: -12 }}
            animate={{ opacity: 1, y: 0, rotateX: 0 }}
            exit={{ opacity: 0, y: 12 }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
            className="paper-card relative rounded-sm bg-white p-5 sm:p-8"
          >
            {/* Top controls */}
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-kraft/25 pb-4">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setMode('read')}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs transition ${
                    mode === 'read' ? 'bg-brown text-cream' : 'bg-beige text-brown/80 hover:bg-kraft/30'
                  }`}
                >
                  <BookOpen className="h-3.5 w-3.5" />
                  <span>Read</span>
                </button>
                <button
                  type="button"
                  onClick={() => setMode('edit')}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs transition ${
                    mode === 'edit' ? 'bg-brown text-cream' : 'bg-beige text-brown/80 hover:bg-kraft/30'
                  }`}
                >
                  <Edit3 className="h-3.5 w-3.5" />
                  <span>Edit</span>
                </button>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowPicker((v) => !v)}
                  className="inline-flex items-center gap-1 rounded-full border border-kraft/40 px-3 py-1.5 text-xs text-brown/80 hover:bg-beige"
                >
                  <Paperclip className="h-3.5 w-3.5" />
                  <span>Attach Photos</span>
                </button>
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className="text-xs uppercase tracking-widest text-kraft hover:text-brown"
                >
                  Seal Envelope
                </button>
              </div>
            </div>

            {mode === 'edit' ? (
              <div className="space-y-4">
                <input
                  type="text"
                  value={letter.title}
                  onChange={(e) => onUpdate({ title: e.target.value, updatedAt: Date.now() })}
                  placeholder="Letter title..."
                  className="w-full border-b border-kraft/30 bg-transparent pb-2 font-serif text-2xl sm:text-3xl font-medium text-brown placeholder:text-brown/35 focus:border-gold focus:outline-none"
                />
                <textarea
                  value={letter.body}
                  onChange={(e) => onUpdate({ body: e.target.value, updatedAt: Date.now() })}
                  placeholder="Write your letter from the heart here... it saves automatically on this device."
                  rows={12}
                  className="w-full resize-none rounded-sm border border-kraft/25 bg-white p-6 sm:p-8 text-center font-hand text-2xl sm:text-[29px] leading-[1.75] text-brown placeholder:text-brown/35 focus:border-gold focus:outline-none"
                />
                <p className="text-[11px] text-brown/50">
                  Auto-saved locally in your browser.
                </p>
              </div>
            ) : (
              <div className="py-2">
                <h3 className="font-serif text-2xl sm:text-3xl font-medium text-brown">
                  {letter.title || heading}
                </h3>
                {letter.body.trim() ? (
                  <p className="mt-5 whitespace-pre-wrap text-center font-hand text-2xl sm:text-[29px] leading-[1.8] text-brown/90">
                    {letter.body}
                  </p>
                ) : (
                  <p className="mt-5 italic text-brown/50">
                    This letter is empty for now. Switch to Edit mode to write your message.
                  </p>
                )}
              </div>
            )}

            {/* Photo picker */}
            {showPicker && (
              <div className="mt-5 rounded-sm border border-kraft/30 bg-beige/40 p-4">
                <p className="mb-2 text-xs uppercase tracking-widest text-brown/70">
                  Select photos to attach
                </p>
                {allPhotos.length === 0 ? (
                  <p className="text-xs italic text-brown/50">Upload photos to a monthly chapter first.</p>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {allPhotos.map((p) => {
                      const selected = letter.attachmentIds.includes(p.id);
                      return (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => toggleAttachment(p.id)}
                          className={`rounded-full px-3 py-1 text-xs border transition ${
                            selected
                              ? 'border-rose bg-rose text-cream'
                              : 'border-kraft/40 bg-cream text-brown/80 hover:border-brown'
                          }`}
                        >
                          {p.caption || p.fileName || p.month}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* Attached photos */}
            {attachedPhotos.length > 0 && (
              <div className="mt-7 flex flex-wrap gap-4 border-t border-kraft/20 pt-5">
                {attachedPhotos.map((p) => (
                  <AttachmentThumb
                    key={p.id}
                    photo={p}
                    onView={() => onViewPhoto(p.id)}
                    onRemove={mode === 'edit' ? () => toggleAttachment(p.id) : undefined}
                  />
                ))}
              </div>
            )}

            {/* Final page favourite collage */}
            {showFavouriteCollage && favouritePhotos.length > 0 && (
              <div className="mt-9 border-t border-kraft/25 pt-6">
                <p className="mb-4 text-center text-xs uppercase tracking-[0.28em] text-kraft">
                  Our Favourite Photographs
                </p>
                <div className="flex flex-wrap justify-center gap-4">
                  {favouritePhotos.map((p) => (
                    <AttachmentThumb key={p.id} photo={p} onView={() => onViewPhoto(p.id)} />
                  ))}
                </div>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};
