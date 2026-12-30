import React, { useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  BookHeart,
  Download,
  Heart,
  Mail,
  Music,
  RefreshCw,
  RotateCcw,
  ShieldAlert,
  Sparkles,
  Star,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  BackupPayload,
  MonthKey,
  PhotoItem,
  ScrapbookData,
  SectionId,
  SongMeta,
} from '../types';
import { usePhotoUrl } from '../hooks/usePhotoUrl';

interface EditMemoriesModalProps {
  isOpen: boolean;
  defaultMonth: MonthKey;
  data: ScrapbookData;
  onClose: () => void;
  onNavigateSection: (section: SectionId) => void;
  onUpdatePartnerName: (name: string) => void;
  onUploadPhotos: (month: MonthKey, files: FileList) => Promise<void>;
  onUpdatePhoto: (id: string, patch: Partial<PhotoItem>) => void;
  onReplacePhoto: (id: string, file: File) => Promise<void>;
  onDeletePhoto: (id: string) => Promise<void>;
  onUploadSong: (file: File) => Promise<void>;
  onUpdateSongMeta: (patch: Partial<SongMeta>) => void;
  onRemoveSong: () => Promise<void>;
  onExportBackup: (includeMedia: boolean) => Promise<void>;
  onImportBackup: (payload: BackupPayload) => Promise<void>;
  onReplayIntro: () => void;
  onRequestDelete: (title: string, message: string, onConfirm: () => void) => void;
}

const MiniPhotoRow: React.FC<{
  photo: PhotoItem;
  onUpdate: (patch: Partial<PhotoItem>) => void;
  onReplace: (file: File) => void;
  onDelete: () => void;
}> = ({ photo, onUpdate, onReplace, onDelete }) => {
  const url = usePhotoUrl(photo.blobKey);
  const replaceRef = useRef<HTMLInputElement>(null);

  return (
    <div className="flex flex-col sm:flex-row gap-3 rounded-sm border border-kraft/25 bg-cream/70 p-3">
      <div className="h-20 w-24 shrink-0 overflow-hidden rounded-sm bg-beige">
        {url && <img src={url} alt={photo.caption} className="h-full w-full object-cover" />}
      </div>
      <div className="flex-1 space-y-2">
        <div className="flex flex-wrap gap-2">
          <input
            type="text"
            value={photo.caption}
            onChange={(e) => onUpdate({ caption: e.target.value })}
            placeholder="Caption..."
            className="flex-1 min-w-[140px] rounded-sm border border-kraft/30 bg-white px-2.5 py-1 text-xs focus:border-gold focus:outline-none"
          />
          <input
            type="text"
            value={photo.date}
            onChange={(e) => onUpdate({ date: e.target.value })}
            placeholder="Date (e.g. 22 Oct)"
            className="w-28 rounded-sm border border-kraft/30 bg-white px-2.5 py-1 text-xs focus:border-gold focus:outline-none"
          />
        </div>
        <input
          type="text"
          value={photo.memoryNote}
          onChange={(e) => onUpdate({ memoryNote: e.target.value })}
          placeholder="Short memory note..."
          className="w-full rounded-sm border border-kraft/30 bg-white px-2.5 py-1 text-xs focus:border-gold focus:outline-none"
        />
        <div className="flex items-center gap-3 text-xs">
          <input
            ref={replaceRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) onReplace(f);
            }}
          />
          <button
            type="button"
            onClick={() => replaceRef.current?.click()}
            className="inline-flex items-center gap-1 text-brown/75 hover:text-brown"
          >
            <RefreshCw className="h-3 w-3" />
            <span>Replace</span>
          </button>
          <button
            type="button"
            onClick={onDelete}
            className="inline-flex items-center gap-1 text-rose hover:underline"
          >
            <Trash2 className="h-3 w-3" />
            <span>Delete</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export const EditMemoriesModal: React.FC<EditMemoriesModalProps> = ({
  isOpen,
  defaultMonth,
  data,
  onClose,
  onNavigateSection,
  onUpdatePartnerName,
  onUploadPhotos,
  onUpdatePhoto,
  onReplacePhoto,
  onDeletePhoto,
  onUploadSong,
  onUpdateSongMeta,
  onRemoveSong,
  onExportBackup,
  onImportBackup,
  onReplayIntro,
  onRequestDelete,
}) => {
  const [selectedMonth, setSelectedMonth] = useState<MonthKey>(defaultMonth);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState<string | null>(null);
  const [pendingBackup, setPendingBackup] = useState<BackupPayload | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const songInputRef = useRef<HTMLInputElement>(null);
  const importInputRef = useRef<HTMLInputElement>(null);

  const monthPhotos = data.photos
    .filter((p) => p.month === selectedMonth)
    .sort((a, b) => a.order - b.order);

  const handleFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setBusy(true);
    setStatus('Saving photos locally...');
    try {
      await onUploadPhotos(selectedMonth, files);
      setStatus(`Added ${files.length} photo(s) to ${selectedMonth.toUpperCase()} 2026.`);
    } catch {
      setStatus('Failed to upload photos — storage may be full.');
    } finally {
      setBusy(false);
    }
  };

  const handleImportFile = async (file: File | null) => {
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as BackupPayload;
      if (!parsed || parsed.version !== 1 || !parsed.data || !parsed.data.chapters) {
        setStatus('Invalid backup file format or unsupported version.');
        return;
      }
      setPendingBackup(parsed);
      setStatus(null);
    } catch {
      setStatus('Could not read backup — please choose a valid JSON backup file.');
    } finally {
      if (importInputRef.current) importInputRef.current.value = '';
    }
  };

  const confirmRestoreBackup = async () => {
    if (!pendingBackup) return;
    setBusy(true);
    setStatus('Restoring backup...');
    try {
      await onImportBackup(pendingBackup);
      setStatus('Backup restored successfully.');
      setPendingBackup(null);
    } catch {
      setStatus('Failed to restore backup.');
    } finally {
      setBusy(false);
    }
  };

  const jumpTo = (section: SectionId) => {
    onNavigateSection(section);
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-brown-dark/70 p-4 backdrop-blur-sm"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.97 }}
            className="paper-card flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-sm"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-kraft/30 bg-beige/60 px-6 py-4">
              <div>
                <h2 className="font-serif text-2xl font-semibold text-brown">Edit Memories</h2>
                <p className="text-xs text-brown/65">
                  Central manager for chapters, photos, letters, music, and backups
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="rounded-full p-2 text-brown/70 hover:bg-brown/10 hover:text-brown"
                aria-label="Close editor"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto p-6 space-y-7">
              {status && (
                <div className="rounded-sm border border-gold/40 bg-gold/10 px-4 py-2 text-xs text-brown">
                  {status}
                </div>
              )}

              {/* Quick Section Jump Links */}
              <div className="flex flex-wrap gap-2">
                {(
                  [
                    { id: 'chapters', label: 'Chapters', icon: BookHeart },
                    { id: 'letter', label: 'Personal Letter', icon: Mail },
                    { id: 'little-things', label: 'Little Things', icon: Sparkles },
                    { id: 'favourites', label: 'Favourites', icon: Heart },
                    { id: 'final', label: 'Final Page', icon: Star },
                  ] as const
                ).map(({ id, label, icon: Icon }) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => jumpTo(id)}
                    className="inline-flex items-center gap-1.5 rounded-full border border-kraft/35 bg-cream px-3 py-1.5 text-xs text-brown/85 transition hover:border-brown hover:bg-beige"
                  >
                    <Icon className="h-3.5 w-3.5 text-rose" />
                    <span>{label}</span>
                  </button>
                ))}
              </div>

              {/* Cover Names & Replay Intro */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 border-t border-kraft/25 pt-5">
                <div>
                  <label className="block text-xs uppercase tracking-widest text-kraft">
                    Second Person&apos;s Name (optional)
                  </label>
                  <input
                    type="text"
                    value={data.partnerName}
                    onChange={(e) => onUpdatePartnerName(e.target.value)}
                    placeholder="Leave blank or enter name..."
                    className="mt-1.5 w-full rounded-sm border border-kraft/35 bg-cream px-3 py-2 text-sm focus:border-gold focus:outline-none"
                  />
                </div>
                <div className="flex items-end">
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onReplayIntro();
                    }}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-sm border border-gold/60 bg-burgundy px-4 py-2 text-xs uppercase tracking-widest text-gold transition hover:bg-burgundy-deep"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>Replay New Year Intro</span>
                  </button>
                </div>
              </div>

              {/* Photo Upload */}
              <div className="border-t border-kraft/25 pt-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h3 className="font-serif text-xl font-medium text-brown">Upload Photos</h3>
                  <div className="flex gap-1.5">
                    {(['october', 'november', 'december'] as MonthKey[]).map((m) => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => setSelectedMonth(m)}
                        className={`rounded-full px-3 py-1 text-xs capitalize transition ${
                          selectedMonth === m
                            ? 'bg-brown text-cream'
                            : 'bg-beige text-brown/80 hover:bg-kraft/30'
                        }`}
                      >
                        {m}
                      </button>
                    ))}
                  </div>
                </div>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  multiple
                  className="hidden"
                  onChange={(e) => handleFiles(e.target.files)}
                />
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => fileInputRef.current?.click()}
                  className="mt-3 flex w-full items-center justify-center gap-2 rounded-sm border-2 border-dashed border-kraft/50 bg-cream/60 py-5 text-sm text-brown transition hover:border-rose hover:bg-cream disabled:opacity-50"
                >
                  <Upload className="h-4 w-4 text-rose" />
                  <span>Select Multiple Photos for {selectedMonth.toUpperCase()} 2026</span>
                </button>

                <div className="mt-4 space-y-2.5">
                  {monthPhotos.length === 0 ? (
                    <p className="text-xs italic text-brown/50">No photos in this month yet.</p>
                  ) : (
                    monthPhotos.map((p) => (
                      <MiniPhotoRow
                        key={p.id}
                        photo={p}
                        onUpdate={(patch) => onUpdatePhoto(p.id, patch)}
                        onReplace={(file) => onReplacePhoto(p.id, file)}
                        onDelete={() =>
                          onRequestDelete(
                            'Delete Photograph',
                            `Permanently remove "${p.caption || p.fileName || 'this photo'}" from your scrapbook?`,
                            () => {
                              onDeletePhoto(p.id);
                            }
                          )
                        }
                      />
                    ))
                  )}
                </div>
              </div>

              {/* Song Upload */}
              <div className="border-t border-kraft/25 pt-5">
                <h3 className="flex items-center gap-2 font-serif text-xl font-medium text-brown">
                  <Music className="h-4 w-4 text-rose" />
                  <span>Background Song (Optional)</span>
                </h3>
                <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    value={data.song.title}
                    onChange={(e) => onUpdateSongMeta({ title: e.target.value })}
                    placeholder="Song title..."
                    className="rounded-sm border border-kraft/35 bg-cream px-3 py-2 text-xs focus:border-gold focus:outline-none"
                  />
                  <input
                    type="text"
                    value={data.song.artist}
                    onChange={(e) => onUpdateSongMeta({ artist: e.target.value })}
                    placeholder="Artist name..."
                    className="rounded-sm border border-kraft/35 bg-cream px-3 py-2 text-xs focus:border-gold focus:outline-none"
                  />
                </div>
                <div className="mt-3 flex flex-wrap items-center gap-3">
                  <input
                    ref={songInputRef}
                    type="file"
                    accept="audio/*"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) {
                        onUploadSong(f);
                        setStatus(`Saved song "${f.name}" locally.`);
                      }
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => songInputRef.current?.click()}
                    className="inline-flex items-center gap-1.5 rounded-sm bg-brown px-4 py-2 text-xs text-cream hover:bg-brown-dark"
                  >
                    <Upload className="h-3.5 w-3.5" />
                    <span>{data.song.hasAudio ? 'Replace Audio File' : 'Upload Audio File'}</span>
                  </button>
                  {data.song.hasAudio && (
                    <button
                      type="button"
                      onClick={() =>
                        onRequestDelete(
                          'Remove Song',
                          'Remove the saved background song from this browser?',
                          () => {
                            onRemoveSong();
                            setStatus('Song removed.');
                          }
                        )
                      }
                      className="text-xs text-rose hover:underline"
                    >
                      Remove Song
                    </button>
                  )}
                </div>
              </div>

              {/* Backup & Restore */}
              <div className="border-t border-kraft/25 pt-5">
                <h3 className="font-serif text-xl font-medium text-brown">Backup &amp; Restore</h3>
                <div className="mt-3 flex flex-wrap gap-2.5">
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => onExportBackup(false)}
                    className="inline-flex items-center gap-1.5 rounded-sm border border-kraft/40 bg-cream px-3.5 py-2 text-xs text-brown hover:bg-beige"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>Export Metadata (JSON)</span>
                  </button>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => onExportBackup(true)}
                    className="inline-flex items-center gap-1.5 rounded-sm bg-sage px-3.5 py-2 text-xs text-cream hover:opacity-90"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>Full Media Backup</span>
                  </button>

                  <input
                    ref={importInputRef}
                    type="file"
                    accept="application/json"
                    className="hidden"
                    onChange={(e) => handleImportFile(e.target.files?.[0] ?? null)}
                  />
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => importInputRef.current?.click()}
                    className="inline-flex items-center gap-1.5 rounded-sm border border-brown px-3.5 py-2 text-xs text-brown hover:bg-brown hover:text-cream"
                  >
                    <Upload className="h-3.5 w-3.5" />
                    <span>Restore Backup</span>
                  </button>
                </div>

                {/* Backup Restore Preview & Confirmation */}
                {pendingBackup && (
                  <div className="mt-4 rounded-sm border border-gold/60 bg-[#FDF9F1] p-4 space-y-3">
                    <p className="font-serif text-base font-semibold text-brown">
                      Confirm Backup Restore
                    </p>
                    <p className="text-xs text-brown/80">
                      Restoring this backup from{' '}
                      <strong>
                        {new Date(pendingBackup.exportedAt).toLocaleString()}
                      </strong>{' '}
                      will replace your current scrapbook data with:
                    </p>
                    <ul className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs text-brown/85">
                      <li>• {pendingBackup.data.photos.length} photo(s)</li>
                      <li>• {Object.keys(pendingBackup.media ?? {}).length} embedded media file(s)</li>
                      <li>• {pendingBackup.data.littleThings.length} Little Things note(s)</li>
                      <li>
                        • Personal Letter:{' '}
                        {pendingBackup.data.personalLetter.body.trim() ? 'Has text' : 'Empty'}
                      </li>
                      <li>
                        • Final Page:{' '}
                        {pendingBackup.data.finalLetter.body.trim() ? 'Has text' : 'Empty'}
                      </li>
                      <li>• Song: {pendingBackup.songAudio ? 'Included' : 'Not included'}</li>
                    </ul>
                    <div className="flex gap-2 pt-1">
                      <button
                        type="button"
                        disabled={busy}
                        onClick={confirmRestoreBackup}
                        className="rounded-full bg-rose px-4 py-1.5 text-xs font-medium text-cream hover:bg-[#9D6C68]"
                      >
                        Yes, Restore Backup
                      </button>
                      <button
                        type="button"
                        onClick={() => setPendingBackup(null)}
                        className="rounded-full border border-kraft/40 bg-cream px-4 py-1.5 text-xs text-brown/80 hover:bg-beige"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                )}

                {/* Privacy note */}
                <div className="mt-4 flex items-start gap-2.5 rounded-sm bg-beige/60 p-3 text-xs text-brown/80">
                  <ShieldAlert className="h-4 w-4 shrink-0 text-rose mt-0.5" />
                  <p>
                    <strong>Local-first privacy note:</strong> All photos, letters, and audio stay
                    only on your device inside your browser&apos;s IndexedDB and LocalStorage. Nothing
                    is uploaded to any external server. Please note that local browser storage is
                    not encryption or password protection.
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
