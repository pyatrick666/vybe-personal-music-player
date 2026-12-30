import { useEffect, useState } from 'react';
import type { Track } from '../types/music';

const STORAGE_KEY = 'vybe:liked-tracks:v1';

function readLibrary(): Track[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed as Track[] : [];
  } catch {
    return [];
  }
}

/** Stores liked track metadata locally so the library survives page refreshes. */
export function usePersistentLibrary() {
  const [likedTracks, setLikedTracks] = useState<Track[]>(readLibrary);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(likedTracks));
    } catch {
      // Private browsing or a full storage quota can disable persistence.
    }
  }, [likedTracks]);

  function toggleLike(track: Track) {
    setLikedTracks(current => current.some(item => item.id === track.id)
      ? current.filter(item => item.id !== track.id)
      : [...current, track]);
  }

  return {
    likedTracks,
    isLiked: (id: string) => likedTracks.some(track => track.id === id),
    toggleLike,
  };
}
