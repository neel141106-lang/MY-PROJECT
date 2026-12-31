import { useEffect, useState } from 'react';
import { getMediaBlob } from '../db/storage';

const urlCache = new Map<string, string>();

export function usePhotoUrl(blobKey: string | undefined): string | null {
  const isStatic = Boolean(blobKey && blobKey.startsWith('/'));
  const [url, setUrl] = useState<string | null>(() => {
    if (!blobKey) return null;
    if (isStatic) return blobKey;
    return urlCache.get(blobKey) ?? null;
  });

  useEffect(() => {
    if (!blobKey) {
      setUrl(null);
      return;
    }

    if (blobKey.startsWith('/')) {
      setUrl(blobKey);
      return;
    }

    const cached = urlCache.get(blobKey);
    if (cached) {
      setUrl(cached);
      return;
    }

    let cancelled = false;
    getMediaBlob(blobKey)
      .then((blob) => {
        if (cancelled || !blob) return;
        const objectUrl = URL.createObjectURL(blob);
        urlCache.set(blobKey, objectUrl);
        setUrl(objectUrl);
      })
      .catch(() => {
        if (!cancelled) setUrl(null);
      });

    return () => {
      cancelled = true;
    };
  }, [blobKey]);

  return url;
}

export function revokePhotoUrl(blobKey: string) {
  const url = urlCache.get(blobKey);
  if (url) {
    URL.revokeObjectURL(url);
    urlCache.delete(blobKey);
  }
}
