import { BackupPayload, INITIAL_SCRAPBOOK_DATA, ScrapbookData } from '../types';

const DB_NAME = 'memory-lane-db';
const DB_VERSION = 1;
const STORE_META = 'meta';
const STORE_BLOBS = 'blobs';
const STORE_AUDIO = 'audio';
const META_KEY = 'scrapbook-data';
const AUDIO_KEY = 'background-song';

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_META)) {
        db.createObjectStore(STORE_META);
      }
      if (!db.objectStoreNames.contains(STORE_BLOBS)) {
        db.createObjectStore(STORE_BLOBS);
      }
      if (!db.objectStoreNames.contains(STORE_AUDIO)) {
        db.createObjectStore(STORE_AUDIO);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function loadScrapbookData(): Promise<ScrapbookData> {
  try {
    const db = await openDB();
    return await new Promise<ScrapbookData>((resolve, reject) => {
      const tx = db.transaction(STORE_META, 'readonly');
      const req = tx.objectStore(STORE_META).get(META_KEY);
      req.onsuccess = () => {
        if (req.result) {
          resolve(req.result as ScrapbookData);
        } else {
          resolve(INITIAL_SCRAPBOOK_DATA);
        }
      };
      req.onerror = () => reject(req.error);
    });
  } catch {
    return INITIAL_SCRAPBOOK_DATA;
  }
}

export async function saveScrapbookData(data: ScrapbookData): Promise<void> {
  const db = await openDB();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_META, 'readwrite');
    tx.objectStore(STORE_META).put(data, META_KEY);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function saveMediaBlob(key: string, blob: Blob): Promise<void> {
  const db = await openDB();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_BLOBS, 'readwrite');
    tx.objectStore(STORE_BLOBS).put(blob, key);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function getMediaBlob(key: string): Promise<Blob | null> {
  const db = await openDB();
  return await new Promise<Blob | null>((resolve, reject) => {
    const tx = db.transaction(STORE_BLOBS, 'readonly');
    const req = tx.objectStore(STORE_BLOBS).get(key);
    req.onsuccess = () => resolve((req.result as Blob) ?? null);
    req.onerror = () => reject(req.error);
  });
}

export async function deleteMediaBlob(key: string): Promise<void> {
  const db = await openDB();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_BLOBS, 'readwrite');
    tx.objectStore(STORE_BLOBS).delete(key);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function saveSongBlob(blob: Blob): Promise<void> {
  const db = await openDB();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_AUDIO, 'readwrite');
    tx.objectStore(STORE_AUDIO).put(blob, AUDIO_KEY);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function getSongBlob(): Promise<Blob | null> {
  const db = await openDB();
  return await new Promise<Blob | null>((resolve, reject) => {
    const tx = db.transaction(STORE_AUDIO, 'readonly');
    const req = tx.objectStore(STORE_AUDIO).get(AUDIO_KEY);
    req.onsuccess = () => resolve((req.result as Blob) ?? null);
    req.onerror = () => reject(req.error);
  });
}

export async function deleteSongBlob(): Promise<void> {
  const db = await openDB();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_AUDIO, 'readwrite');
    tx.objectStore(STORE_AUDIO).delete(AUDIO_KEY);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

function blobToDataURL(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
}

async function dataURLToBlob(dataURL: string): Promise<Blob> {
  const res = await fetch(dataURL);
  return await res.blob();
}

export async function exportBackup(data: ScrapbookData, includeMedia: boolean): Promise<BackupPayload> {
  const payload: BackupPayload = {
    version: 1,
    exportedAt: new Date().toISOString(),
    data,
  };

  if (includeMedia) {
    const media: Record<string, string> = {};
    for (const photo of data.photos) {
      const blob = await getMediaBlob(photo.blobKey);
      if (blob) {
        media[photo.blobKey] = await blobToDataURL(blob);
      }
    }
    payload.media = media;

    const songBlob = await getSongBlob();
    payload.songAudio = songBlob ? await blobToDataURL(songBlob) : null;
  }

  return payload;
}

export async function importBackup(payload: BackupPayload): Promise<ScrapbookData> {
  if (!payload || !payload.data) {
    throw new Error('Invalid backup file.');
  }

  if (payload.media) {
    for (const [key, dataURL] of Object.entries(payload.media)) {
      const blob = await dataURLToBlob(dataURL);
      await saveMediaBlob(key, blob);
    }
  }

  if (payload.songAudio) {
    const audioBlob = await dataURLToBlob(payload.songAudio);
    await saveSongBlob(audioBlob);
  }

  await saveScrapbookData(payload.data);
  return payload.data;
}

// LocalStorage helpers for lightweight preferences
const INTRO_SESSION_KEY = 'memory-lane-intro-completed-session';

export function hasCompletedIntroThisSession(): boolean {
  try {
    return sessionStorage.getItem(INTRO_SESSION_KEY) === 'true';
  } catch {
    return false;
  }
}

export function setIntroCompletedThisSession(completed: boolean): void {
  try {
    if (completed) {
      sessionStorage.setItem(INTRO_SESSION_KEY, 'true');
    } else {
      sessionStorage.removeItem(INTRO_SESSION_KEY);
    }
  } catch {
    // ignore storage errors
  }
}
