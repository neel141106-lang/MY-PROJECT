export type MonthKey = 'october' | 'november' | 'december';

export type SectionId =
  | 'chapters'
  | 'letter'
  | 'little-things'
  | 'favourites'
  | 'final';

export interface PhotoItem {
  id: string;
  month: MonthKey;
  caption: string;
  date: string;
  memoryNote: string;
  favourite: boolean;
  order: number;
  mimeType: string;
  fileName: string;
  createdAt: number;
  // Data URL is kept only in backups; in IndexedDB we store the Blob separately.
  blobKey: string;
}

export interface ChapterData {
  key: MonthKey;
  title: string;
  subtitle: string;
  description: string;
  specialDates: { id: string; date: string; label: string }[];
  notes: { id: string; text: string }[];
  layout: 'polaroid' | 'filmstrip' | 'collage';
}

export interface LetterData {
  title: string;
  body: string;
  attachmentIds: string[];
  updatedAt: number;
}

export type LittleThingCategory =
  | 'reasons'
  | 'jokes'
  | 'moments'
  | 'little'
  | 'memories'
  | 'quotes';

export interface LittleThingItem {
  id: string;
  category: LittleThingCategory;
  text: string;
  createdAt: number;
}

export interface SongMeta {
  title: string;
  artist: string;
  hasAudio: boolean;
  fileName?: string;
  mimeType?: string;
  updatedAt?: number;
}

export interface ScrapbookData {
  partnerName: string; // Editable and blank by default
  chapters: Record<MonthKey, ChapterData>;
  photos: PhotoItem[];
  introPhotos?: PhotoItem[];
  personalLetter: LetterData;
  finalLetter: LetterData;
  littleThings: LittleThingItem[];
  song: SongMeta;
}

export interface BackupPayload {
  version: 1;
  exportedAt: string;
  data: ScrapbookData;
  media?: Record<string, string>; // blobKey -> dataURL
  songAudio?: string | null; // dataURL
}

export const INITIAL_SCRAPBOOK_DATA: ScrapbookData = {
  partnerName: '',
  chapters: {
    october: {
      key: 'october',
      title: 'OCTOBER 2026',
      subtitle: 'Where It All Began',
      description: '',
      specialDates: [],
      notes: [],
      layout: 'polaroid',
    },
    november: {
      key: 'november',
      title: 'NOVEMBER 2026',
      subtitle: 'Growing Closer',
      description: '',
      specialDates: [],
      notes: [],
      layout: 'filmstrip',
    },
    december: {
      key: 'december',
      title: 'DECEMBER 2026',
      subtitle: 'Three Months of Us',
      description: '',
      specialDates: [],
      notes: [],
      layout: 'collage',
    },
  },
  photos: [],
  personalLetter: {
    title: 'A Letter From My Heart',
    body: '',
    attachmentIds: [],
    updatedAt: 0,
  },
  finalLetter: {
    title: 'To Many More Memories',
    body: '',
    attachmentIds: [],
    updatedAt: 0,
  },
  littleThings: [],
  song: {
    title: '',
    artist: '',
    hasAudio: false,
  },
};

export const LITTLE_THING_CATEGORIES: {
  key: LittleThingCategory;
  label: string;
  placeholder: string;
}[] = [
  { key: 'reasons', label: 'Reasons I Love You', placeholder: 'Add a reason you love them...' },
  { key: 'jokes', label: 'Inside Jokes', placeholder: 'Add an inside joke only you two get...' },
  { key: 'moments', label: 'Favourite Moments', placeholder: 'Add a favourite moment...' },
  { key: 'little', label: 'Little Things', placeholder: 'Add a little detail you adore...' },
  { key: 'memories', label: 'Special Memories', placeholder: 'Add a special memory...' },
  { key: 'quotes', label: 'Favourite Quotes', placeholder: 'Add a quote or text you love...' },
];
