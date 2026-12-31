import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Download, RotateCcw, Upload } from 'lucide-react';
import {
  BackupPayload,
  ChapterData,
  INITIAL_SCRAPBOOK_DATA,
  LetterData,
  MonthKey,
  PhotoItem,
  ScrapbookData,
  SongMeta,
} from './types';
import {
  deleteMediaBlob,
  exportBackup,
  getSongBlob,
  importBackup,
  loadScrapbookData,
  saveMediaBlob,
  saveScrapbookData,
  saveSongBlob,
} from './db/storage';
import { revokePhotoUrl, usePhotoUrl } from './hooks/usePhotoUrl';
import { SurpriseOpening } from './components/SurpriseOpening';
import { StoryChapter } from './components/StoryChapter';
import { LetterSection } from './components/LetterSection';
import { PhotoLightbox } from './components/PhotoLightbox';
import { ToastContainer, ToastItem, ToastType } from './components/Toast';
import { FloralCorner, OrnamentalDivider } from './components/Decorations';
import { FloatingHearts } from './components/FloatingHearts';

const CollageThumb: React.FC<{ photo: PhotoItem; onClick: () => void; index: number }> = ({
  photo,
  onClick,
  index,
}) => {
  const url = usePhotoUrl(photo.blobKey);
  const tilts = [-2.5, 1.8, -1.2, 2.2, -1.7, 1.4];
  return (
    <motion.div
      whileHover={{ scale: 1.05, rotate: 0, zIndex: 10 }}
      style={{ rotate: tilts[index % tilts.length] }}
      onClick={onClick}
      className="h-36 w-32 sm:h-44 sm:w-40 shrink-0 cursor-pointer polaroid-frame !p-2 !pb-5"
    >
      {url ? (
        <img src={url} alt={photo.caption} className="h-full w-full object-cover" />
      ) : (
        <div className="h-full w-full bg-beige/60" />
      )}
    </motion.div>
  );
};

export default function App() {
  const [data, setData] = useState<ScrapbookData>(INITIAL_SCRAPBOOK_DATA);
  const [loaded, setLoaded] = useState(false);
  const [opened, setOpened] = useState(false);
  const [lightboxPhotoId, setLightboxPhotoId] = useState<string | null>(null);
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const importRef = useRef<HTMLInputElement>(null);
  const isFirstSave = useRef(true);

  // Single persistent audio element shared across countdown and entire website
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [volume, setVolume] = useState(0.8);

  useEffect(() => {
    if (!data.song.hasAudio) {
      setAudioUrl(null);
      setIsPlaying(false);
      return;
    }
    let cancelled = false;
    let url: string | null = null;
    getSongBlob()
      .then((blob) => {
        if (cancelled || !blob) return;
        url = URL.createObjectURL(blob);
        setAudioUrl(url);
      })
      .catch(() => {
        if (!cancelled) setAudioUrl(null);
      });
    return () => {
      cancelled = true;
      if (url) URL.revokeObjectURL(url);
    };
  }, [data.song.hasAudio, data.song.updatedAt]);

  useEffect(() => {
    const el = audioRef.current;
    if (!el) return;
    el.volume = isMuted ? 0 : volume;
  }, [volume, isMuted, audioUrl]);

  const startMusic = () => {
    const el = audioRef.current;
    if (!el || !audioUrl) return;
    el.play()
      .then(() => setIsPlaying(true))
      .catch(() => setIsPlaying(false));
  };

  const togglePlay = () => {
    const el = audioRef.current;
    if (!el || !audioUrl) return;
    if (isPlaying) {
      el.pause();
      setIsPlaying(false);
    } else {
      el.play()
        .then(() => setIsPlaying(true))
        .catch(() => setIsPlaying(false));
    }
  };

  const handleChangeVolume = (v: number) => {
    setVolume(v);
    if (v > 0 && isMuted) setIsMuted(false);
  };

  const pushToast = (message: string, type: ToastType = 'info') => {
    const id = crypto.randomUUID();
    setToasts((prev) => [...prev, { id, message, type }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3000);
  };

  useEffect(() => {
    loadScrapbookData()
      .then((saved) => {
        setData(saved);
        setLoaded(true);
      })
      .catch(() => setLoaded(true));
  }, []);

  useEffect(() => {
    if (!loaded) return;
    if (isFirstSave.current) {
      isFirstSave.current = false;
      return;
    }
    saveScrapbookData(data).catch(() => {
      pushToast('Storage quota may be full — please export a backup.', 'error');
    });
  }, [data, loaded]);

  const orderedPhotos = useMemo(
    () => [...data.photos].sort((a, b) => a.createdAt - b.createdAt),
    [data.photos]
  );

  const lightboxIndex = useMemo(() => {
    if (!lightboxPhotoId) return null;
    const idx = orderedPhotos.findIndex((p) => p.id === lightboxPhotoId);
    return idx >= 0 ? idx : null;
  }, [lightboxPhotoId, orderedPhotos]);

  const handleUpdateChapter = (month: MonthKey, patch: Partial<ChapterData>) => {
    setData((prev) => ({
      ...prev,
      chapters: {
        ...prev.chapters,
        [month]: { ...prev.chapters[month], ...patch },
      },
    }));
  };

  const handleUploadPhotos = async (month: MonthKey, files: FileList) => {
    const fileArray = Array.from(files).filter((f) => f.type.startsWith('image/'));
    if (fileArray.length === 0) return;
    const existingCount = data.photos.filter((p) => p.month === month).length;
    const newItems: PhotoItem[] = [];

    for (let i = 0; i < fileArray.length; i++) {
      const file = fileArray[i];
      const id = crypto.randomUUID();
      const blobKey = `photo-${id}`;
      await saveMediaBlob(blobKey, file);
      newItems.push({
        id,
        month,
        caption: '',
        date: '',
        memoryNote: '',
        favourite: false,
        order: existingCount + i,
        mimeType: file.type || 'image/jpeg',
        fileName: file.name,
        createdAt: Date.now() + i,
        blobKey,
      });
    }

    setData((prev) => ({ ...prev, photos: [...prev.photos, ...newItems] }));
    pushToast(`Added ${newItems.length} photo(s).`, 'success');
  };

  const handleUpdatePhoto = (id: string, patch: Partial<PhotoItem>) => {
    setData((prev) => ({
      ...prev,
      photos: prev.photos.map((p) => (p.id === id ? { ...p, ...patch } : p)),
    }));
  };

  const handleDeletePhoto = async (id: string) => {
    const target = data.photos.find((p) => p.id === id);
    if (target) {
      revokePhotoUrl(target.blobKey);
      await deleteMediaBlob(target.blobKey).catch(() => {});
    }
    setData((prev) => ({
      ...prev,
      photos: prev.photos.filter((p) => p.id !== id),
      personalLetter: {
        ...prev.personalLetter,
        attachmentIds: prev.personalLetter.attachmentIds.filter((aid) => aid !== id),
      },
      finalLetter: {
        ...prev.finalLetter,
        attachmentIds: prev.finalLetter.attachmentIds.filter((aid) => aid !== id),
      },
    }));
    pushToast('Photo removed.', 'info');
  };

  const handleToggleFavourite = (id: string) => {
    setData((prev) => ({
      ...prev,
      photos: prev.photos.map((p) =>
        p.id === id ? { ...p, favourite: !p.favourite } : p
      ),
    }));
  };

  const handleUploadSong = async (file: File) => {
    await saveSongBlob(file);
    setData((prev) => ({
      ...prev,
      song: {
        ...prev.song,
        hasAudio: true,
        fileName: file.name,
        mimeType: file.type,
        title: prev.song.title || file.name.replace(/\.[^/.]+$/, ''),
        updatedAt: Date.now(),
      },
    }));
    pushToast('Song saved locally.', 'success');
  };

  const handleUpdateSongMeta = (patch: Partial<SongMeta>) => {
    setData((prev) => ({ ...prev, song: { ...prev.song, ...patch } }));
  };

  const handleUpdatePersonalLetter = (patch: Partial<LetterData>) => {
    setData((prev) => ({
      ...prev,
      personalLetter: { ...prev.personalLetter, ...patch },
    }));
  };

  const handleUpdateFinalLetter = (patch: Partial<LetterData>) => {
    setData((prev) => ({
      ...prev,
      finalLetter: { ...prev.finalLetter, ...patch },
    }));
  };

  const handleExport = async () => {
    const payload = await exportBackup(data, true);
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'our-little-story-backup.json';
    a.click();
    URL.revokeObjectURL(url);
    pushToast('Backup downloaded.', 'success');
  };

  const handleRestore = async (file: File | null) => {
    if (!file) return;
    try {
      const parsed = JSON.parse(await file.text()) as BackupPayload;
      if (!parsed || !parsed.data) throw new Error('Invalid');
      const restored = await importBackup(parsed);
      setData(restored);
      pushToast('Backup restored.', 'success');
    } catch {
      pushToast('Could not restore backup file.', 'error');
    } finally {
      if (importRef.current) importRef.current.value = '';
    }
  };

  const handleUploadIntroPhotos = async (files: FileList) => {
    const fileArray = Array.from(files).filter((f) => f.type.startsWith('image/'));
    if (fileArray.length === 0) return;
    const existing = data.introPhotos ?? [];
    const newItems: PhotoItem[] = [];

    for (let i = 0; i < fileArray.length; i++) {
      const file = fileArray[i];
      const id = crypto.randomUUID();
      const blobKey = `intro-${id}`;
      await saveMediaBlob(blobKey, file);
      newItems.push({
        id,
        month: 'december',
        caption: '',
        date: '',
        memoryNote: '',
        favourite: false,
        order: existing.length + i,
        mimeType: file.type || 'image/jpeg',
        fileName: file.name,
        createdAt: Date.now() + i,
        blobKey,
      });
    }

    setData((prev) => ({ ...prev, introPhotos: [...(prev.introPhotos ?? []), ...newItems] }));
    pushToast(`Added ${newItems.length} intro photo(s).`, 'success');
  };

  const handleDeleteIntroPhoto = async (id: string) => {
    const target = (data.introPhotos ?? []).find((p) => p.id === id);
    if (target) {
      revokePhotoUrl(target.blobKey);
      await deleteMediaBlob(target.blobKey).catch(() => {});
    }
    setData((prev) => ({
      ...prev,
      introPhotos: (prev.introPhotos ?? []).filter((p) => p.id !== id),
    }));
  };

  const handleReorderIntroPhoto = (id: string, direction: -1 | 1) => {
    setData((prev) => {
      const list = [...(prev.introPhotos ?? [])];
      const idx = list.findIndex((p) => p.id === id);
      const swapIdx = idx + direction;
      if (idx < 0 || swapIdx < 0 || swapIdx >= list.length) return prev;
      const tmp = list[idx];
      list[idx] = list[swapIdx];
      list[swapIdx] = tmp;
      return { ...prev, introPhotos: list };
    });
  };

  const persistentAudio = audioUrl ? (
    <audio
      ref={audioRef}
      src={audioUrl}
      loop
      onEnded={() => setIsPlaying(false)}
      onError={() => {
        setIsPlaying(false);
        pushToast('Could not play audio file.', 'error');
      }}
    />
  ) : null;

  return (
    <>
      {persistentAudio}
      {!opened ? (
        <SurpriseOpening
          introPhotos={data.introPhotos ?? []}
          hasSong={Boolean(audioUrl)}
          onUploadSong={handleUploadSong}
          onStartMusic={startMusic}
          onUploadIntroPhotos={handleUploadIntroPhotos}
          onDeleteIntroPhoto={handleDeleteIntroPhoto}
          onReorderIntroPhoto={handleReorderIntroPhoto}
          onOpen={() => setOpened(true)}
        />
      ) : (
        <div className="paper-texture relative min-h-screen w-full text-brown">
          <FloatingHearts />
          <div className="film-grain" aria-hidden="true" />

      {/* Main Hero Title */}
      <header className="relative overflow-hidden px-6 pt-28 pb-16 sm:pt-36 sm:pb-20 text-center">
        <FloralCorner className="absolute left-0 top-0 h-36 w-36 sm:h-52 sm:w-52 opacity-60" />
        <FloralCorner className="absolute right-0 top-0 h-36 w-36 sm:h-52 sm:w-52 -scale-x-100 opacity-60" />
        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
          className="text-xs uppercase tracking-[0.42em] text-kraft"
        >
          Our Little Story
        </motion.p>
        <motion.h1
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15, duration: 0.85 }}
          className="mt-5 font-serif text-[clamp(2.8rem,6.5vw,5.5rem)] font-semibold leading-tight text-brown"
        >
          Forever, in Little Moments
        </motion.h1>
        <OrnamentalDivider className="mt-6" />
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.35, duration: 0.8 }}
          className="mt-5 font-hand text-3xl sm:text-4xl text-rose"
        >
          Three months. Countless memories.
        </motion.p>
      </header>

      {/* Three Monthly Chapters */}
      <main>
        {(['october', 'november', 'december'] as MonthKey[]).map((monthKey, idx) => (
          <StoryChapter
            key={monthKey}
            chapter={data.chapters[monthKey]}
            photos={data.photos
              .filter((p) => p.month === monthKey)
              .sort((a, b) => a.order - b.order)}
            index={idx}
            onUploadPhotos={handleUploadPhotos}
            onUpdateChapter={handleUpdateChapter}
            onUpdatePhoto={handleUpdatePhoto}
            onDeletePhoto={handleDeletePhoto}
            onViewPhoto={(id) => setLightboxPhotoId(id)}
          />
        ))}

        {/* Personal Letter */}
        <section className="px-6 py-12 sm:py-16 border-t border-kraft/20">
          <LetterSection
            letter={data.personalLetter}
            allPhotos={orderedPhotos}
            heading="A Letter From My Heart"
            subheading="Click the wax seal to open"
            onUpdate={handleUpdatePersonalLetter}
            onViewPhoto={(id) => setLightboxPhotoId(id)}
          />
        </section>

        {/* Emotional Ending */}
        <motion.section
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.9 }}
          className="mx-auto max-w-5xl px-6 py-14 sm:py-20 border-t border-kraft/20 text-center"
        >
          <p className="text-[11px] uppercase tracking-[0.4em] text-kraft">The Beginning</p>
          <h2 className="mt-3 font-serif text-4xl sm:text-6xl font-semibold text-brown">
            To Many More Memories
          </h2>
          <p className="mt-4 font-hand text-2xl sm:text-3xl text-rose">
            Here&apos;s to every chapter still waiting for us.
          </p>

          {orderedPhotos.length > 0 && (
            <div className="mt-12 flex flex-wrap items-center justify-center gap-4">
              {orderedPhotos.slice(0, 6).map((p, i) => (
                <CollageThumb
                  key={p.id}
                  photo={p}
                  index={i}
                  onClick={() => setLightboxPhotoId(p.id)}
                />
              ))}
            </div>
          )}

          <textarea
            value={data.finalLetter.body}
            onChange={(e) => {
              e.target.style.height = 'auto';
              e.target.style.height = `${e.target.scrollHeight}px`;
              handleUpdateFinalLetter({ body: e.target.value, updatedAt: Date.now() });
            }}
            ref={(el) => {
              if (el) {
                el.style.height = 'auto';
                el.style.height = `${el.scrollHeight}px`;
              }
            }}
            placeholder="Write your final closing message here..."
            rows={4}
            className="mx-auto mt-10 block w-full max-w-4xl resize-none overflow-hidden rounded-sm border border-rose/30 bg-white p-8 sm:p-12 text-center font-hand text-2xl sm:text-[30px] leading-[1.8] text-burgundy shadow-paper placeholder:text-burgundy/35 focus:border-rose focus:outline-none"
          />

          <div className="mt-8 space-y-2 text-center">
            <p className="font-hand text-3xl sm:text-5xl font-semibold text-burgundy">
              Happy New Year Babbyyyyy!!
            </p>
            <p className="font-hand text-3xl sm:text-4xl text-rose">
              I Love You Sooo Muchhhh!! &lt;3
            </p>
          </div>
        </motion.section>
      </main>

      {/* Subtle Minimal Footer */}
      <footer className="border-t border-kraft/25 bg-beige/40 px-6 py-8 text-center">
        <div className="flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => setOpened(false)}
            className="inline-flex items-center gap-1.5 rounded-full border border-kraft/40 px-4 py-1.5 text-xs text-brown/75 hover:border-brown hover:text-brown"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Replay Opening</span>
          </button>
          <button
            type="button"
            onClick={handleExport}
            className="inline-flex items-center gap-1.5 rounded-full border border-kraft/40 px-4 py-1.5 text-xs text-brown/75 hover:border-brown hover:text-brown"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Export Backup</span>
          </button>
          <input
            ref={importRef}
            type="file"
            accept="application/json"
            className="hidden"
            onChange={(e) => handleRestore(e.target.files?.[0] ?? null)}
          />
          <button
            type="button"
            onClick={() => importRef.current?.click()}
            className="inline-flex items-center gap-1.5 rounded-full border border-kraft/40 px-4 py-1.5 text-xs text-brown/75 hover:border-brown hover:text-brown"
          >
            <Upload className="h-3.5 w-3.5" />
            <span>Restore Backup</span>
          </button>
        </div>
        <p className="mt-4 text-[11px] text-brown/45">
          Saved privately in your browser (local-first; not encrypted or password-protected).
        </p>
      </footer>

      <PhotoLightbox
        photos={orderedPhotos}
        activeIndex={lightboxIndex}
        onClose={() => setLightboxPhotoId(null)}
        onNavigate={(idx) => setLightboxPhotoId(orderedPhotos[idx]?.id ?? null)}
        onToggleFavourite={handleToggleFavourite}
      />

      <ToastContainer
        toasts={toasts}
        onDismiss={(id) => setToasts((prev) => prev.filter((t) => t.id !== id))}
      />
        </div>
      )}
    </>
  );
}
