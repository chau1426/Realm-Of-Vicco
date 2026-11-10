export interface UniverseProfile {
  id: string;
  name: string;
  category: 'exclusive' | 'derivative';
  categoryLabel: string;
  tags: string[];
  imageUrl: string;
  description: string;
  themeSongUrl: string;
  youtubeId: string;
  teleportUrl: string;
  keyLabel?: string;
}

export interface Track {
  id: string;
  title: string;
  artist: string;
  youtubeUrl: string;
  youtubeId: string;
  moodTag: 'Lullaby' | 'Abyssal' | 'Celestial' | 'Ethereal';
}

export interface VoidWhisper {
  id: string;
  text: string;
  author: string;
  universe: string;
  timestamp: string;
  resonances: number;
  sealColor: string;
}

/**
 * Normalizes text, converting mathematical alphanumeric symbols (bold/italic Unicode fonts)
 * and accents to plain searchable text.
 */
export function normalizeSearchString(str: string): string {
  // NFKD decomposition converts stylized mathematical alphanumeric symbols
  // like 𝐓𝐖𝐈𝐒𝐓𝐄𝐃 to standard TWISTED
  return str
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

/**
 * Filter universes based on search query, selected tag, and category filter
 */
export function filterUniverses(
  universes: UniverseProfile[],
  searchQuery: string,
  selectedTag: string | null,
  category: 'all' | 'exclusive' | 'derivative'
): UniverseProfile[] {
  const normalizedQuery = normalizeSearchString(searchQuery);

  return universes.filter((universe) => {
    // Category check
    if (category !== 'all' && universe.category !== category) {
      return false;
    }

    // Tag check
    if (selectedTag && selectedTag !== 'all') {
      const normSelected = normalizeSearchString(selectedTag);
      const hasTag = universe.tags.some(
        (t) => normalizeSearchString(t) === normSelected || t.toLowerCase() === selectedTag.toLowerCase()
      );
      if (!hasTag) return false;
    }

    // Search query check (search in name, description, tags)
    if (normalizedQuery) {
      const normName = normalizeSearchString(universe.name);
      const normDesc = normalizeSearchString(universe.description);
      const inTags = universe.tags.some((t) =>
        normalizeSearchString(t).includes(normalizedQuery)
      );
      return normName.includes(normalizedQuery) || normDesc.includes(normalizedQuery) || inTags;
    }

    return true;
  });
}

/**
 * Determine the next track index taking into account shuffle mode and track count
 */
export function getNextTrackIndex(
  currentIndex: number,
  totalTracks: number,
  shuffle: boolean,
  playedIndices: number[] = []
): number {
  if (totalTracks <= 1) return 0;

  if (shuffle) {
    const unplayed = Array.from({ length: totalTracks }, (_, i) => i).filter(
      (i) => i !== currentIndex && !playedIndices.includes(i)
    );
    if (unplayed.length > 0) {
      const randomIndex = Math.floor(Math.random() * unplayed.length);
      return unplayed[randomIndex];
    }
    // If all played, pick any different from current
    const available = Array.from({ length: totalTracks }, (_, i) => i).filter(
      (i) => i !== currentIndex
    );
    return available[Math.floor(Math.random() * available.length)];
  }

  return (currentIndex + 1) % totalTracks;
}

/**
 * Map navigation sections to recommended ambient tracks for adaptive navigation
 */
export function getAdaptiveTrackIndex(
  section: 'foyer' | 'multiverse' | 'music' | 'chronicles',
  tracks: Track[]
): number {
  if (tracks.length === 0) return 0;

  switch (section) {
    case 'foyer':
      const foyerIndex = tracks.findIndex(
        (t) => t.title.includes('Lucid Dream') || t.title.includes('Cool With You')
      );
      return foyerIndex >= 0 ? foyerIndex : 0;
    case 'multiverse':
      const multiIndex = tracks.findIndex(
        (t) => t.title.includes('Accendio') || t.title.includes('Hann')
      );
      return multiIndex >= 0 ? multiIndex : 1;
    case 'music':
      return 0;
    case 'chronicles':
      const chronIndex = tracks.findIndex(
        (t) => t.title.includes('Fox Rain') || t.title.includes('Hope Not')
      );
      return chronIndex >= 0 ? chronIndex : 2;
    default:
      return 0;
  }
}

/**
 * Validate and format a whisper before committing to the void
 */
export function validateWhisper(
  text: string,
  universe: string,
  author?: string
): { valid: boolean; error?: string; whisper?: VoidWhisper } {
  const trimmed = text.trim();
  if (!trimmed) {
    return { valid: false, error: 'Mẩu tâm tư không được để trống.' };
  }
  if (trimmed.length > 1000) {
    return { valid: false, error: 'Mẩu tâm tư không được vượt quá 1000 ký tự.' };
  }

  const seals = ['#C1A0AC', '#9A8B91', '#F0D9E4', '#D1C5CC'];
  const sealColor = seals[Math.floor(Math.random() * seals.length)];

  return {
    valid: true,
    whisper: {
      id: 'whisper_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7),
      text: trimmed,
      author: author && author.trim() ? author.trim() : 'Lữ khách vô danh',
      universe: universe || 'Hư Vô Chung',
      timestamp: new Date().toLocaleDateString('vi-VN', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      }),
      resonances: 0,
      sealColor,
    },
  };
}
