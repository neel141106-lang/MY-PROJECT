import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Check, Edit3, Plus, Trash2, X } from 'lucide-react';
import {
  LITTLE_THING_CATEGORIES,
  LittleThingCategory,
  LittleThingItem,
} from '../types';

interface LittleThingsSectionProps {
  items: LittleThingItem[];
  onAdd: (category: LittleThingCategory, text: string) => void;
  onUpdate: (id: string, text: string) => void;
  onDelete: (id: string) => void;
  onRequestDelete: (title: string, message: string, onConfirm: () => void) => void;
}

export const LittleThingsSection: React.FC<LittleThingsSectionProps> = ({
  items,
  onAdd,
  onUpdate,
  onDelete,
  onRequestDelete,
}) => {
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editText, setEditText] = useState('');

  const handleSubmit = (e: React.FormEvent, category: LittleThingCategory) => {
    e.preventDefault();
    const text = (drafts[category] ?? '').trim();
    if (!text) return;
    onAdd(category, text);
    setDrafts((prev) => ({ ...prev, [category]: '' }));
  };

  const startEdit = (item: LittleThingItem) => {
    setEditingId(item.id);
    setEditText(item.text);
  };

  const saveEdit = () => {
    if (!editingId || !editText.trim()) return;
    onUpdate(editingId, editText.trim());
    setEditingId(null);
  };

  const confirmDelete = (item: LittleThingItem, categoryLabel: string) => {
    onRequestDelete(
      'Delete Entry',
      `Remove this note from "${categoryLabel}"?`,
      () => onDelete(item.id)
    );
  };

  return (
    <section className="mx-auto max-w-5xl">
      <div className="mb-10 text-center">
        <p className="text-xs uppercase tracking-[0.32em] text-kraft">Our Little Things</p>
        <h2 className="mt-2 font-serif text-3xl sm:text-4xl font-semibold text-brown">
          Notes We Never Want to Forget
        </h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {LITTLE_THING_CATEGORIES.map((cat, idx) => {
          const catItems = items.filter((item) => item.category === cat.key);
          return (
            <motion.div
              key={cat.key}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05 }}
              className="paper-card relative rounded-sm p-6"
            >
              <div
                className={`pointer-events-none absolute -top-2.5 left-8 h-4 w-14 rounded-[1px] ${
                  idx % 3 === 0 ? 'washi-tape' : idx % 3 === 1 ? 'washi-tape-sage' : 'washi-tape-gold'
                }`}
                aria-hidden="true"
              />

              <h3 className="font-serif text-xl font-semibold text-brown">{cat.label}</h3>

              <ul className="mt-4 space-y-2.5 min-h-[56px]">
                {catItems.length === 0 ? (
                  <li className="text-xs italic text-brown/45">
                    Nothing added yet — write your first note below.
                  </li>
                ) : (
                  catItems.map((item) => (
                    <li
                      key={item.id}
                      className="rounded-sm bg-[#FDF9F1] px-3.5 py-2 border border-kraft/15"
                    >
                      {editingId === item.id ? (
                        <div className="flex items-center gap-1.5">
                          <input
                            type="text"
                            value={editText}
                            onChange={(e) => setEditText(e.target.value)}
                            className="flex-1 rounded-sm border border-kraft/40 bg-white px-2 py-1 text-xs focus:border-gold focus:outline-none"
                          />
                          <button
                            type="button"
                            onClick={saveEdit}
                            className="rounded-sm bg-sage p-1 text-cream hover:opacity-90"
                            aria-label="Save entry"
                          >
                            <Check className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingId(null)}
                            className="rounded-sm bg-beige p-1 text-brown/70 hover:text-brown"
                            aria-label="Cancel edit"
                          >
                            <X className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      ) : (
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <p className="font-hand text-xl leading-snug text-brown/90 break-words">
                              {item.text}
                            </p>
                            <p className="mt-0.5 text-[10px] text-kraft/80">
                              {new Date(item.createdAt).toLocaleDateString(undefined, {
                                day: 'numeric',
                                month: 'short',
                                year: 'numeric',
                              })}
                            </p>
                          </div>
                          <div className="mt-1 flex shrink-0 items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => startEdit(item)}
                              className="text-brown/30 transition hover:text-brown"
                              aria-label="Edit note"
                            >
                              <Edit3 className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => confirmDelete(item, cat.label)}
                              className="text-brown/30 transition hover:text-rose"
                              aria-label="Delete note"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      )}
                    </li>
                  ))
                )}
              </ul>

              <form onSubmit={(e) => handleSubmit(e, cat.key)} className="mt-4 flex gap-2">
                <input
                  type="text"
                  value={drafts[cat.key] ?? ''}
                  onChange={(e) => setDrafts((prev) => ({ ...prev, [cat.key]: e.target.value }))}
                  placeholder={cat.placeholder}
                  className="flex-1 rounded-sm border border-kraft/35 bg-cream px-3 py-1.5 text-xs focus:border-gold focus:outline-none"
                />
                <button
                  type="submit"
                  className="inline-flex items-center gap-1 rounded-sm bg-brown px-3 py-1.5 text-xs text-cream transition hover:bg-brown-dark"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Add</span>
                </button>
              </form>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
};
