import React, { useMemo, useState } from 'react';
import { Heart, Image as ImageIcon } from 'lucide-react';
import { MonthKey, PhotoItem } from '../types';
import { PhotoCard } from './PhotoCard';

interface FavouritesSectionProps {
  photos: PhotoItem[];
  onViewPhoto: (photoId: string) => void;
  onToggleFavourite: (photoId: string) => void;
}

export const FavouritesSection: React.FC<FavouritesSectionProps> = ({
  photos,
  onViewPhoto,
  onToggleFavourite,
}) => {
  const [monthFilter, setMonthFilter] = useState<'all' | MonthKey>('all');
  const [onlyFavourites, setOnlyFavourites] = useState(false);

  const filtered = useMemo(() => {
    return photos
      .filter((p) => (monthFilter === 'all' ? true : p.month === monthFilter))
      .filter((p) => (onlyFavourites ? p.favourite : true))
      .sort((a, b) => a.createdAt - b.createdAt);
  }, [photos, monthFilter, onlyFavourites]);

  return (
    <section className="mx-auto max-w-5xl">
      <div className="mb-8 text-center">
        <p className="text-xs uppercase tracking-[0.32em] text-kraft">Our Favourite Moments</p>
        <h2 className="mt-2 font-serif text-3xl sm:text-4xl font-semibold text-brown">
          Three Months, One Film Roll
        </h2>
      </div>

      {/* Filters */}
      <div className="mb-8 flex flex-wrap items-center justify-center gap-2">
        {(
          [
            { key: 'all', label: 'All Months' },
            { key: 'october', label: 'October 2026' },
            { key: 'november', label: 'November 2026' },
            { key: 'december', label: 'December 2026' },
          ] as const
        ).map(({ key, label }) => (
          <button
            key={key}
            type="button"
            onClick={() => setMonthFilter(key)}
            className={`rounded-full px-4 py-1.5 text-xs tracking-wide transition ${
              monthFilter === key
                ? 'bg-brown text-cream shadow-sm'
                : 'bg-beige text-brown/80 hover:bg-kraft/30'
            }`}
          >
            {label}
          </button>
        ))}

        <button
          type="button"
          onClick={() => setOnlyFavourites((v) => !v)}
          className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs tracking-wide border transition ${
            onlyFavourites
              ? 'border-rose bg-rose text-cream'
              : 'border-kraft/40 bg-cream text-brown/80 hover:border-rose'
          }`}
        >
          <Heart className={`h-3.5 w-3.5 ${onlyFavourites ? 'fill-cream' : ''}`} />
          <span>Favourites Only</span>
        </button>
      </div>

      {filtered.length === 0 ? (
        <div className="paper-card flex flex-col items-center justify-center rounded-sm px-6 py-16 text-center">
          <ImageIcon className="h-9 w-9 text-kraft/70" />
          <p className="mt-3 font-hand text-2xl text-brown/80">
            {onlyFavourites
              ? 'No favourite photos selected yet.'
              : 'No photographs in this view yet.'}
          </p>
          <p className="mt-1 text-xs text-brown/55">
            Upload photos in your monthly chapters and tap the heart icon to feature them here.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
          {filtered.map((photo, index) => (
            <PhotoCard
              key={photo.id}
              photo={photo}
              index={index}
              variant={index % 2 === 0 ? 'filmstrip' : 'polaroid'}
              onView={() => onViewPhoto(photo.id)}
              onToggleFavourite={onToggleFavourite}
            />
          ))}
        </div>
      )}
    </section>
  );
};
