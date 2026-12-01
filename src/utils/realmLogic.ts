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
  defaultDuration?: number;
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
    case 'foyer': {
      const foyerIndex = tracks.findIndex(
        (t) => t.title.includes('Lucid Dream') || t.title.includes('Cool With You')
      );
      return foyerIndex >= 0 ? foyerIndex : 0;
    }
    case 'multiverse': {
      const multiIndex = tracks.findIndex(
        (t) => t.title.includes('Accendio') || t.title.includes('Hann')
      );
      return multiIndex >= 0 ? multiIndex : 1;
    }
    case 'music':
      return 0;
    case 'chronicles': {
      const chronIndex = tracks.findIndex(
        (t) => t.title.includes('Fox Rain') || t.title.includes('Hope Not')
      );
      return chronIndex >= 0 ? chronIndex : 2;
    }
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

/**
 * Updates the recently visited list of universes, keeping at most `maxCount` (default 5)
 * unique universe IDs, with the latest opened at the beginning.
 */
export function updateRecentlyVisited(
  currentRecentIds: string[],
  newUniverseId: string,
  maxCount = 5
): string[] {
  if (!newUniverseId) return currentRecentIds;
  const filtered = currentRecentIds.filter((id) => id !== newUniverseId);
  return [newUniverseId, ...filtered].slice(0, maxCount);
}

/**
 * Clamps audio volume strictly between 0 and 1 with 2 decimal precision
 */
export function clampVolume(val: number): number {
  if (isNaN(val)) return 0.7;
  const clamped = Math.max(0, Math.min(1, val));
  return Math.round(clamped * 100) / 100;
}

/**
 * Converts normalized 0..1 volume to integer percentage 0..100
 */
export function volumeToPercent(val: number): number {
  return Math.max(0, Math.min(100, Math.round(clampVolume(val) * 100)));
}

/**
 * Builds standard JSON-RPC command string for YouTube iframe player API postMessage
 */
export function buildYouTubeCommandPayload(
  func: string,
  args: (number | string | boolean)[] = []
): string {
  return JSON.stringify({
    event: 'command',
    func,
    args,
  });
}

/**
 * Returns Victorian atmospheric volume level descriptor
 */
export function getVolumePresetLabel(vol: number): string {
  const percent = volumeToPercent(vol);
  if (percent === 0) return 'Tắt tiếng';
  if (percent <= 35) return 'Giai điệu êm dịu';
  if (percent <= 75) return 'Chuẩn mực thính phòng';
  return 'Âm lượng cực đại';
}

/**
 * Formats seconds into mm:ss string (e.g. 195 -> '03:15')
 */
export function formatAudioTime(seconds: number): string {
  if (isNaN(seconds) || seconds < 0) return '00:00';
  const totalSec = Math.floor(seconds);
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}

/**
 * Calculates percentage of current track progress clamped between 0 and 100
 */
export function calcAudioProgressPercent(currentTime: number, duration: number): number {
  if (isNaN(currentTime) || isNaN(duration) || duration <= 0) return 0;
  const pct = (currentTime / duration) * 100;
  return Math.max(0, Math.min(100, Math.round(pct * 10) / 10));
}

/**
 * Inspects a postMessage data payload from YouTube IFrame API to determine if the video ended
 */
export function isYouTubeEndedEvent(data: unknown): boolean {
  if (!data || typeof data !== 'object') return false;
  const msg = data as Record<string, unknown>;

  // Pattern A: standard postMessage event 'onStateChange' with info === 0 (ENDED)
  if (msg.event === 'onStateChange' && msg.info === 0) {
    return true;
  }

  // Pattern B: infoDelivery event with playerState === 0
  if (msg.event === 'infoDelivery' && msg.info && typeof msg.info === 'object') {
    const infoObj = msg.info as Record<string, unknown>;
    if (infoObj.playerState === 0) {
      return true;
    }
  }

  return false;
}

/**
 * Extracts currentTime, duration, and playerState if present in a YouTube API message
 */
export function extractPlaybackInfo(data: unknown): {
  currentTime?: number;
  duration?: number;
  playerState?: number;
} | null {
  if (!data || typeof data !== 'object') return null;
  const msg = data as Record<string, unknown>;

  const result: { currentTime?: number; duration?: number; playerState?: number } = {};

  if (msg.event === 'onStateChange' && typeof msg.info === 'number') {
    result.playerState = msg.info;
    return result;
  }

  if (msg.event === 'infoDelivery' && msg.info && typeof msg.info === 'object') {
    const info = msg.info as Record<string, unknown>;
    if (typeof info.currentTime === 'number') {
      result.currentTime = info.currentTime;
    }
    if (typeof info.duration === 'number' && info.duration > 0) {
      result.duration = info.duration;
    }
    if (typeof info.playerState === 'number') {
      result.playerState = info.playerState;
    }
    return Object.keys(result).length > 0 ? result : null;
  }

  return null;
}

/**
 * Decides playback action when track ends: 'loop' (repeat same), 'next' (advance), or 'stop'
 */
export function decideAutoAdvanceAction(
  isLooping: boolean,
  isAutoAdvance: boolean
): 'loop' | 'next' | 'stop' {
  if (isLooping) return 'loop';
  if (isAutoAdvance) return 'next';
  return 'stop';
}

export type BackgroundMode = 'lullaby' | 'abyssal' | 'nocturne' | 'ethereal';
export type BackgroundOrientation = 'landscape' | 'portrait';

export const BACKGROUND_MODES: readonly BackgroundMode[] = [
  'lullaby',
  'abyssal',
  'nocturne',
  'ethereal',
] as const;

export const BACKGROUND_MODE_LABELS: Record<BackgroundMode, string> = {
  lullaby: 'Lullaby',
  abyssal: 'Abyssal',
  nocturne: 'Nocturne',
  ethereal: 'Ethereal',
};

/**
 * Parses a stored string into a valid BackgroundMode, defaulting to 'lullaby'.
 */
export function parseBackgroundMode(value: string | null | undefined): BackgroundMode {
  if (
    value === 'lullaby' ||
    value === 'abyssal' ||
    value === 'nocturne' ||
    value === 'ethereal'
  ) {
    return value;
  }
  return 'lullaby';
}

/**
 * Cycles to the next BackgroundMode in order: Lullaby -> Abyssal -> Nocturne -> Ethereal -> Lullaby
 */
export function getNextBackgroundMode(current: BackgroundMode): BackgroundMode {
  const idx = BACKGROUND_MODES.indexOf(current);
  if (idx === -1) return 'lullaby';
  return BACKGROUND_MODES[(idx + 1) % BACKGROUND_MODES.length];
}

/**
 * Determines whether the viewport should render horizontal (landscape, laptop/PC)
 * or vertical (portrait, mobile phone) background artwork.
 */
export function resolveBackgroundOrientation(
  width: number,
  height: number
): BackgroundOrientation {
  if (!Number.isFinite(width) || !Number.isFinite(height) || width <= 0 || height <= 0) {
    return 'landscape';
  }
  return width >= height ? 'landscape' : 'portrait';
}

/**
 * Selects the matching horizontal or vertical background asset for the active mode
 */
export function selectBackgroundAsset<T extends { desktop: string; mobile: string }>(
  assets: Record<BackgroundMode, T>,
  mode: BackgroundMode,
  orientation: BackgroundOrientation
): string {
  const modeAssets = assets[mode] ?? assets.lullaby;
  return orientation === 'landscape' ? modeAssets.desktop : modeAssets.mobile;
}
