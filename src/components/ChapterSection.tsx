import React, { useState } from 'react';
import {
  Calendar,
  Check,
  Edit3,
  Film,
  Grid,
  Image as ImageIcon,
  LayoutGrid,
  Plus,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { ChapterData, MonthKey, PhotoItem } from '../types';
import { PhotoCard } from './PhotoCard';

interface ChapterSectionProps {
  chapter: ChapterData;
  photos: PhotoItem[];
  onUploadClick: (month: MonthKey) => void;
  onDropPhotos: (month: MonthKey, files: FileList) => void;
  onUpdateChapter: (month: MonthKey, patch: Partial<ChapterData>) => void;
  onViewPhoto: (photoId: string) => void;
  onToggleFavourite: (photoId: string) => void;
  onReorderPhoto: (month: MonthKey, photoId: string, direction: -1 | 1) => void;
  onRequestDelete: (title: string, message: string, onConfirm: () => void) => void;
}

export const ChapterSection: React.FC<ChapterSectionProps> = ({
  chapter,
  photos,
  onUploadClick,
  onDropPhotos,
  onUpdateChapter,
  onViewPhoto,
  onToggleFavourite,
  onReorderPhoto,
  onRequestDelete,
}) => {
  const [newDate, setNewDate] = useState('');
  const [newDateLabel, setNewDateLabel] = useState('');
  const [newNote, setNewNote] = useState('');
  const [isDragging, setIsDragging] = useState(false);

  // Inline edit state for Special Dates
  const [editingDateId, setEditingDateId] = useState<string | null>(null);
  const [editDateValue, setEditDateValue] = useState('');
  const [editDateLabel, setEditDateLabel] = useState('');

  // Inline edit state for Personal Notes
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);
  const [editNoteText, setEditNoteText] = useState('');

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      onDropPhotos(chapter.key, e.dataTransfer.files);
    }
  };

  const addSpecialDate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDateLabel.trim()) return;
    onUpdateChapter(chapter.key, {
      specialDates: [
        ...chapter.specialDates,
        { id: crypto.randomUUID(), date: newDate.trim(), label: newDateLabel.trim() },
      ],
    });
    setNewDate('');
    setNewDateLabel('');
  };

  const startEditDate = (d: { id: string; date: string; label: string }) => {
    setEditingDateId(d.id);
    setEditDateValue(d.date);
    setEditDateLabel(d.label);
  };

  const saveEditDate = () => {
    if (!editingDateId || !editDateLabel.trim()) return;
    onUpdateChapter(chapter.key, {
      specialDates: chapter.specialDates.map((d) =>
        d.id === editingDateId
          ? { ...d, date: editDateValue.trim(), label: editDateLabel.trim() }
          : d
      ),
    });
    setEditingDateId(null);
  };

  const removeSpecialDate = (id: string, label: string) => {
    onRequestDelete(
      'Delete Special Date',
      `Remove "${label}" from ${chapter.title}?`,
      () => {
        onUpdateChapter(chapter.key, {
          specialDates: chapter.specialDates.filter((d) => d.id !== id),
        });
      }
    );
  };

  const addNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNote.trim()) return;
    onUpdateChapter(chapter.key, {
      notes: [...chapter.notes, { id: crypto.randomUUID(), text: newNote.trim() }],
    });
    setNewNote('');
  };

  const startEditNote = (n: { id: string; text: string }) => {
    setEditingNoteId(n.id);
    setEditNoteText(n.text);
  };

  const saveEditNote = () => {
    if (!editingNoteId || !editNoteText.trim()) return;
    onUpdateChapter(chapter.key, {
      notes: chapter.notes.map((n) =>
        n.id === editingNoteId ? { ...n, text: editNoteText.trim() } : n
      ),
    });
    setEditingNoteId(null);
  };

  const removeNote = (id: string) => {
    onRequestDelete(
      'Delete Personal Note',
      `Remove this note from ${chapter.title}? This cannot be undone.`,
      () => {
        onUpdateChapter(chapter.key, {
          notes: chapter.notes.filter((n) => n.id !== id),
        });
      }
    );
  };

  return (
    <article
      className={`paper-card relative rounded-sm p-6 sm:p-10 transition ${
        isDragging ? 'ring-2 ring-rose ring-offset-2 ring-offset-cream' : ''
      }`}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      {/* Vintage stamp corner */}
      <div className="pointer-events-none absolute right-5 top-5 hidden sm:flex h-16 w-14 flex-col items-center justify-center border-2 border-dashed border-kraft/50 bg-beige/40 text-center text-[9px] uppercase tracking-widest text-brown/60 rotate-3">
        <span>2026</span>
        <span className="mt-0.5 font-serif text-xs font-semibold text-rose">
          {chapter.key.slice(0, 3).toUpperCase()}
        </span>
      </div>

      {/* Header */}
      <div className="max-w-xl">
        <p className="text-xs font-medium uppercase tracking-[0.32em] text-kraft">
          {chapter.title}
        </p>
        <h2 className="mt-2 font-serif text-3xl sm:text-4xl font-semibold text-brown">
          {chapter.subtitle}
        </h2>
      </div>

      {/* Editable description */}
      <div className="mt-5">
        <textarea
          value={chapter.description}
          onChange={(e) => onUpdateChapter(chapter.key, { description: e.target.value })}
          placeholder={`Write a few words about ${chapter.title.toLowerCase()}...`}
          rows={2}
          className="w-full resize-none rounded-sm border border-kraft/25 bg-cream/60 px-4 py-3 font-body text-sm sm:text-base italic text-brown placeholder:text-brown/40 focus:border-gold focus:outline-none"
        />
      </div>

      {/* Toolbar: layout switcher & upload */}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-y border-kraft/20 py-3">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="mr-1 text-[11px] uppercase tracking-widest text-brown/55">Layout:</span>
          {(
            [
              { key: 'polaroid', icon: LayoutGrid, label: 'Polaroid' },
              { key: 'filmstrip', icon: Film, label: 'Film' },
              { key: 'collage', icon: Grid, label: 'Collage' },
            ] as const
          ).map(({ key, icon: Icon, label }) => (
            <button
              key={key}
              type="button"
              onClick={() => onUpdateChapter(chapter.key, { layout: key })}
              className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs transition ${
                chapter.layout === key
                  ? 'bg-brown text-cream'
                  : 'bg-beige/70 text-brown/75 hover:bg-beige'
              }`}
            >
              <Icon className="h-3 w-3" />
              <span>{label}</span>
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => onUploadClick(chapter.key)}
          className="inline-flex items-center gap-1.5 rounded-full bg-rose/90 px-4 py-1.5 text-xs font-medium tracking-wide text-cream shadow-sm transition hover:bg-rose"
        >
          <Upload className="h-3.5 w-3.5" />
          <span>Add Photos</span>
        </button>
      </div>

      {/* Photo Gallery */}
      <div className="mt-7">
        {photos.length === 0 ? (
          <button
            type="button"
            onClick={() => onUploadClick(chapter.key)}
            className={`flex w-full flex-col items-center justify-center rounded-sm border-2 border-dashed px-6 py-12 text-center transition ${
              isDragging
                ? 'border-rose bg-rose/5'
                : 'border-kraft/40 bg-cream/40 hover:border-rose/60 hover:bg-cream/80'
            }`}
          >
            <ImageIcon className="h-8 w-8 text-kraft/70" />
            <p className="mt-3 font-hand text-2xl text-brown/80">
              {isDragging
                ? `Drop photos here for ${chapter.title}`
                : `No photographs yet for ${chapter.title}`}
            </p>
            <p className="mt-1 text-xs text-brown/55">
              Drag &amp; drop photos here, or click to upload from your laptop
            </p>
          </button>
        ) : (
          <div
            className={
              chapter.layout === 'collage'
                ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4'
                : 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7'
            }
          >
            {photos.map((photo, index) => (
              <PhotoCard
                key={photo.id}
                photo={photo}
                index={index}
                variant={chapter.layout}
                onView={() => onViewPhoto(photo.id)}
                onToggleFavourite={onToggleFavourite}
                onMoveLeft={index > 0 ? () => onReorderPhoto(chapter.key, photo.id, -1) : undefined}
                onMoveRight={
                  index < photos.length - 1
                    ? () => onReorderPhoto(chapter.key, photo.id, 1)
                    : undefined
                }
              />
            ))}
          </div>
        )}
      </div>

      {/* Special Dates & Personal Notes */}
      <div className="mt-9 grid grid-cols-1 md:grid-cols-2 gap-6 border-t border-kraft/20 pt-6">
        {/* Special Dates */}
        <div>
          <h3 className="flex items-center gap-2 font-serif text-lg font-medium text-brown">
            <Calendar className="h-4 w-4 text-rose" />
            <span>Special Dates</span>
          </h3>
          <ul className="mt-3 space-y-2">
            {chapter.specialDates.map((d) => (
              <li
                key={d.id}
                className="flex items-center justify-between gap-2 rounded-sm bg-beige/45 px-3 py-2 text-sm"
              >
                {editingDateId === d.id ? (
                  <div className="flex flex-1 flex-wrap gap-1.5">
                    <input
                      type="text"
                      value={editDateValue}
                      onChange={(e) => setEditDateValue(e.target.value)}
                      className="w-24 rounded-sm border border-kraft/40 bg-cream px-2 py-1 text-xs focus:border-gold focus:outline-none"
                    />
                    <input
                      type="text"
                      value={editDateLabel}
                      onChange={(e) => setEditDateLabel(e.target.value)}
                      className="flex-1 min-w-[100px] rounded-sm border border-kraft/40 bg-cream px-2 py-1 text-xs focus:border-gold focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={saveEditDate}
                      className="rounded-sm bg-sage p-1 text-cream hover:opacity-90"
                      aria-label="Save date"
                    >
                      <Check className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingDateId(null)}
                      className="rounded-sm bg-beige p-1 text-brown/70 hover:text-brown"
                      aria-label="Cancel edit"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ) : (
                  <>
                    <div className="min-w-0">
                      {d.date && <span className="mr-2 font-medium text-rose">{d.date}</span>}
                      <span className="text-brown/85 break-words">{d.label}</span>
                    </div>
                    <div className="flex shrink-0 items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => startEditDate(d)}
                        className="text-brown/35 hover:text-brown"
                        aria-label="Edit special date"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => removeSpecialDate(d.id, d.label)}
                        className="text-brown/35 hover:text-rose"
                        aria-label="Remove special date"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </>
                )}
              </li>
            ))}
          </ul>
          <form onSubmit={addSpecialDate} className="mt-3 flex flex-wrap gap-2">
            <input
              type="text"
              value={newDate}
              onChange={(e) => setNewDate(e.target.value)}
              placeholder="Date (e.g. 14 Oct)"
              className="w-28 rounded-sm border border-kraft/35 bg-cream px-2.5 py-1.5 text-xs focus:border-gold focus:outline-none"
            />
            <input
              type="text"
              value={newDateLabel}
              onChange={(e) => setNewDateLabel(e.target.value)}
              placeholder="What happened..."
              className="flex-1 min-w-[140px] rounded-sm border border-kraft/35 bg-cream px-2.5 py-1.5 text-xs focus:border-gold focus:outline-none"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1 rounded-sm bg-brown px-3 py-1.5 text-xs text-cream hover:bg-brown-dark"
            >
              <Plus className="h-3 w-3" />
              <span>Add</span>
            </button>
          </form>
        </div>

        {/* Personal Memories / Notes */}
        <div>
          <h3 className="font-serif text-lg font-medium text-brown">Personal Notes</h3>
          <div className="mt-3 space-y-2.5">
            {chapter.notes.map((n) => (
              <div
                key={n.id}
                className="flex items-start justify-between gap-2 rounded-sm border-l-2 border-gold bg-[#FDF9F1] px-3 py-2 font-hand text-xl text-brown/90 shadow-sm"
              >
                {editingNoteId === n.id ? (
                  <div className="flex flex-1 items-center gap-1.5">
                    <input
                      type="text"
                      value={editNoteText}
                      onChange={(e) => setEditNoteText(e.target.value)}
                      className="flex-1 rounded-sm border border-kraft/40 bg-white px-2 py-1 font-body text-xs focus:border-gold focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={saveEditNote}
                      className="rounded-sm bg-sage p-1 text-cream hover:opacity-90"
                      aria-label="Save note"
                    >
                      <Check className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingNoteId(null)}
                      className="rounded-sm bg-beige p-1 text-brown/70 hover:text-brown"
                      aria-label="Cancel edit"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ) : (
                  <>
                    <span className="break-words">{n.text}</span>
                    <div className="mt-1 flex shrink-0 items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => startEditNote(n)}
                        className="text-brown/35 hover:text-brown"
                        aria-label="Edit note"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => removeNote(n.id)}
                        className="text-brown/35 hover:text-rose"
                        aria-label="Remove note"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </>
                )}
              </div>
            ))}
          </div>
          <form onSubmit={addNote} className="mt-3 flex gap-2">
            <input
              type="text"
              value={newNote}
              onChange={(e) => setNewNote(e.target.value)}
              placeholder="Jot down a little memory..."
              className="flex-1 rounded-sm border border-kraft/35 bg-cream px-2.5 py-1.5 text-xs focus:border-gold focus:outline-none"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1 rounded-sm bg-brown px-3 py-1.5 text-xs text-cream hover:bg-brown-dark"
            >
              <Plus className="h-3 w-3" />
              <span>Add</span>
            </button>
          </form>
        </div>
      </div>
    </article>
  );
};
