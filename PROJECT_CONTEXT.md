# Memory Lane — Project Context

**Memory Lane** is a private, local-first vintage romantic scrapbook built with React, Vite, TypeScript, Tailwind CSS, Framer Motion, and Lucide React.

## Architecture

- **`src/components/NewYearIntro.tsx`** — Full-screen 3-stage New Year introduction:
  1. **Countdown (10s):** Deep burgundy & dark brown background, vintage golden clock ring, film grain, subtle fireworks, sparkles, animated 10→1 countdown, progress bar, and `"Something beautiful is waiting for you..."`.
  2. **Happy New Year (~4s):** `"HAPPY NEW YEAR!"`, `"2027"`, `"Here's to another year of us."`, golden fireworks, and optional user-triggered celebratory chime (Web Audio API, never autoplays).
  3. **Scrapbook Cover:** `"MEMORY LANE"`, `"Forever, in Little Moments"`, `"SIDHI"` (plus editable second name), `"Three months. Countless memories."`, wax seal, and `OPEN OUR STORY` button.
  - Includes a `Skip Intro` button that jumps straight to the cover.
  - Intro completion is stored in `sessionStorage` so navigating or refreshing doesn't replay it unexpectedly. Users can replay it anytime via the header button or inside **Edit Memories**.
- **`src/components/ChapterSection.tsx`** — Renders the three monthly chapters:
  - `OCTOBER 2026` — *Where It All Began*
  - `NOVEMBER 2026` — *Growing Closer*
  - `DECEMBER 2026` — *Three Months of Us*
  - Supports unlimited photo uploads, layout switching (`polaroid`, `filmstrip`, `collage`), special dates, handwritten notes, photo reordering, and full-screen viewing.
- **`src/components/LetterSection.tsx`** — Reusable vintage wax-sealed envelope with opening animation, Reading/Edit modes, handwritten typography, photo attachments, and auto-saving. Used for **A Letter From My Heart** and **To Many More Memories**.
- **`src/components/LittleThingsSection.tsx`** — Editable note cards for Reasons I Love You, Inside Jokes, Favourite Moments, Little Things, Special Memories, and Favourite Quotes.
- **`src/components/FavouritesSection.tsx`** — Combined film-roll collage across all three months with month filters and a favourites-only toggle.
- **`src/components/EditMemoriesModal.tsx`** — Central manager for uploading multiple photos, editing captions/dates/notes, replacing/deleting photos, setting the partner's name, uploading an optional song, exporting/restoring JSON backups (metadata-only or full media), and replaying the intro.
- **`src/components/PhotoLightbox.tsx`** — Full-screen photo viewer with keyboard navigation and favourite toggle.
- **`src/components/AudioPlayerBar.tsx`** — Optional floating player for the user's uploaded song (never autoplays).
- **`src/db/storage.ts`** — Local-first persistence using IndexedDB (`memory-lane-db`) for photos, audio, and metadata, plus `sessionStorage` for intro state.

## Privacy Note

All photos, letters, notes, and audio files remain strictly on your local device inside your browser's storage. Nothing is sent to external servers. Please note that browser storage (`IndexedDB` / `LocalStorage` / `sessionStorage`) is **not encryption or password protection**.
