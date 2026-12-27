export type UniverseCategory = 'exclusive' | 'derivative' | 'lyn-tea-garden';

export interface UniverseProfile {
  id: string;
  name: string;
  category: UniverseCategory;
  categoryLabel: string;
  tags: string[];
  imageUrl: string;
  description: string;
  themeSongUrl: string;
  youtubeId: string;
  teleportUrl?: string;
  keyLabel?: string;
}

export type TrackMoodTag = 'Lullaby' | 'Abyssal' | 'Nocturne' | 'Ethereal';

export const TRACK_GENRES: readonly TrackMoodTag[] = [
  'Lullaby',
  'Abyssal',
  'Nocturne',
  'Ethereal',
] as const;

export const TRACK_GENRE_DESCRIPTIONS: Record<TrackMoodTag, string> = {
  Lullaby: 'Ru êm, mộng mị & hoài niệm',
  Abyssal: 'U tối, ma mị & sâu thẳm',
  Nocturne: 'Đêm trường, huyền ảo & nội tâm',
  Ethereal: 'Thanh thoát, cổ điển & bay bổng',
};

export interface Track {
  id: string;
  title: string;
  artist: string;
  youtubeUrl: string;
  youtubeId: string;
  moodTag: TrackMoodTag;
  defaultDuration?: number;
}

export interface IndexedTrack {
  track: Track;
  originalIndex: number;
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
  category: 'all' | UniverseCategory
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
 * Filter playlist tracks by genre (moodTag) and search query (title, artist, or genre),
 * preserving each track's original index in the master playlist for accurate playback selection.
 */
export function filterTracks(
  tracks: Track[],
  selectedGenre: 'all' | TrackMoodTag,
  searchQuery: string
): IndexedTrack[] {
  const normalizedQuery = normalizeSearchString(searchQuery);

  return tracks
    .map((track, originalIndex) => ({ track, originalIndex }))
    .filter(({ track }) => {
      if (selectedGenre !== 'all' && track.moodTag !== selectedGenre) {
        return false;
      }

      if (normalizedQuery) {
        const normTitle = normalizeSearchString(track.title);
        const normArtist = normalizeSearchString(track.artist);
        const normMood = normalizeSearchString(track.moodTag);
        return (
          normTitle.includes(normalizedQuery) ||
          normArtist.includes(normalizedQuery) ||
          normMood.includes(normalizedQuery)
        );
      }

      return true;
    });
}

/**
 * Computes track counts for 'all' and each TrackMoodTag genre.
 */
export function getTrackGenreCounts(
  tracks: Track[]
): Record<'all' | TrackMoodTag, number> {
  const counts: Record<'all' | TrackMoodTag, number> = {
    all: tracks.length,
    Lullaby: 0,
    Abyssal: 0,
    Nocturne: 0,
    Ethereal: 0,
  };

  for (const track of tracks) {
    counts[track.moodTag] += 1;
  }

  return counts;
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
 * Extracts currentTime, duration, playerState, ready flag, and errorCode from a YouTube API message
 */
export function extractPlaybackInfo(data: unknown): {
  currentTime?: number;
  duration?: number;
  playerState?: number;
  isReady?: boolean;
  errorCode?: number;
  videoId?: string;
} | null {
  if (!data || typeof data !== 'object') return null;
  const msg = data as Record<string, unknown>;

  const result: {
    currentTime?: number;
    duration?: number;
    playerState?: number;
    isReady?: boolean;
    errorCode?: number;
    videoId?: string;
  } = {};

  if (msg.event === 'onReady') {
    result.isReady = true;
    return result;
  }

  if (msg.event === 'onError' && typeof msg.info === 'number') {
    result.errorCode = msg.info;
    return result;
  }

  if (msg.event === 'onStateChange' && typeof msg.info === 'number') {
    result.playerState = msg.info;
    return result;
  }

  if (
    (msg.event === 'infoDelivery' || msg.event === 'initialDelivery') &&
    msg.info &&
    typeof msg.info === 'object'
  ) {
    const info = msg.info as Record<string, unknown>;
    if (msg.event === 'initialDelivery') {
      result.isReady = true;
    }
    if (info.videoData && typeof info.videoData === 'object') {
      const vd = info.videoData as Record<string, unknown>;
      if (typeof vd.video_id === 'string' && vd.video_id.trim()) {
        result.videoId = vd.video_id.trim();
      }
    }
    if (typeof info.currentTime === 'number' && !isNaN(info.currentTime)) {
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
 * Ignores stale postMessage payloads whose videoData.video_id belongs to a previous track
 */
export function shouldIgnoreMessageForTrack(
  msgVideoId: string | undefined,
  activeTrackId: string
): boolean {
  if (!msgVideoId) return false;
  return msgVideoId !== activeTrackId;
}

/**
 * Deduplicates back-to-back YouTube ended events (infoDelivery playerState=0 + onStateChange info=0)
 * so finishing one song advances exactly once instead of double-skipping or thrashing loadVideoById.
 */
export function shouldHandleTrackEndedEvent(params: {
  isEndedEvent: boolean;
  activeTrackId: string;
  msgVideoId?: string;
  lastEndedTrackId: string | null;
  lastEndedAt: number;
  now: number;
  cooldownMs?: number;
}): boolean {
  const {
    isEndedEvent,
    activeTrackId,
    msgVideoId,
    lastEndedTrackId,
    lastEndedAt,
    now,
    cooldownMs = 2500,
  } = params;

  if (!isEndedEvent) return false;
  if (shouldIgnoreMessageForTrack(msgVideoId, activeTrackId)) return false;

  if (lastEndedTrackId === activeTrackId && now - lastEndedAt < cooldownMs) {
    return false;
  }

  // Also guard against back-to-back duplicate onStateChange(0) immediately after track index changed
  if (now - lastEndedAt < 1200) {
    return false;
  }

  return true;
}

/**
 * Determines whether to explicitly kick playback via playVideo when loadVideoById
 * leaves the YouTube player in CUED (5) or UNSTARTED (-1) during the startup grace window.
 */
export function getStartupRecoveryCommand(params: {
  isPlaying: boolean;
  playerState: number;
  inStartupGrace: boolean;
  kickCount: number;
  maxKicks?: number;
}): 'playVideo' | 'none' {
  const { isPlaying, playerState, inStartupGrace, kickCount, maxKicks = 2 } = params;
  if (!isPlaying || !inStartupGrace || kickCount >= maxKicks) {
    return 'none';
  }
  if (playerState === 5 || playerState === -1) {
    return 'playVideo';
  }
  return 'none';
}

/**
 * Decides whether to auto-skip an unembeddable/errored track during automatic track transitions,
 * capped to prevent infinite error loops.
 */
export function decideOnErrorAction(params: {
  isAutoAdvance: boolean;
  isAutoTransition: boolean;
  consecutiveAutoSkips: number;
  maxAutoSkips?: number;
}): 'skip' | 'stop' {
  const {
    isAutoAdvance,
    isAutoTransition,
    consecutiveAutoSkips,
    maxAutoSkips = 2,
  } = params;
  if (isAutoAdvance && isAutoTransition && consecutiveAutoSkips < maxAutoSkips) {
    return 'skip';
  }
  return 'stop';
}

/**
 * Only advance the local progress clock when both user intent (isPlaying)
 * and actual YouTube player state (1 = PLAYING) confirm audio is actively playing.
 */
export function shouldAdvancePlaybackClock(
  isPlaying: boolean,
  playerState: number | null
): boolean {
  return isPlaying && playerState === 1;
}

/**
 * Reconciles UI isPlaying state with actual YouTube IFrame playerState updates
 * so paused/stopped/blocked audio never leaves the progress bar running.
 */
export function reconcilePlayerState(params: {
  isPlaying: boolean;
  playerState: number;
  inStartupGrace: boolean;
}): { nextIsPlaying: boolean; shouldStopTimer: boolean } {
  const { isPlaying, playerState, inStartupGrace } = params;

  if (playerState === 1) {
    return { nextIsPlaying: true, shouldStopTimer: false };
  }

  if (playerState === 3) {
    // Buffering: audio temporarily halted, keep play intent but freeze timer
    return { nextIsPlaying: isPlaying, shouldStopTimer: true };
  }

  if (playerState === 2 || playerState === -1 || playerState === 5) {
    // Paused / Unstarted / Cued: if outside brief startup grace window, sync UI to paused
    if (inStartupGrace) {
      return { nextIsPlaying: isPlaying, shouldStopTimer: true };
    }
    return { nextIsPlaying: false, shouldStopTimer: true };
  }

  return { nextIsPlaying: isPlaying, shouldStopTimer: playerState !== 1 };
}

/**
 * Builds a YouTube embed URL with proper enablejsapi & origin parameters
 */
export function buildYouTubeEmbedUrl(
  youtubeId: string,
  options: {
    autoplay?: boolean;
    mute?: boolean;
    controls?: boolean;
    origin?: string;
  } = {}
): string {
  const params = new URLSearchParams({
    enablejsapi: '1',
    autoplay: options.autoplay ? '1' : '0',
    playsinline: '1',
    controls: options.controls ? '1' : '0',
    disablekb: options.controls ? '0' : '1',
    fs: options.controls ? '1' : '0',
    rel: '0',
  });
  if (options.mute) {
    params.set('mute', '1');
  }
  if (options.origin) {
    params.set('origin', options.origin);
  }
  return `https://www.youtube-nocookie.com/embed/${youtubeId}?${params.toString()}`;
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

/**
 * Picks a random UniverseProfile from the provided list, avoiding immediate repetition
 * of `excludeId` when multiple universes are available.
 */
export function pickRandomUniverse(
  universes: UniverseProfile[],
  excludeId?: string | null,
  rng: () => number = Math.random
): UniverseProfile | null {
  if (universes.length === 0) return null;
  if (universes.length === 1) return universes[0];

  const pool = excludeId
    ? universes.filter((u) => u.id !== excludeId)
    : universes;
  const candidates = pool.length > 0 ? pool : universes;

  const raw = rng();
  const safeRng = Number.isFinite(raw) ? Math.max(0, Math.min(0.9999999, raw)) : 0;
  const index = Math.floor(safeRng * candidates.length);
  return candidates[index] || candidates[0];
}

export type RealmSectionId = 'foyer' | 'multiverse' | 'music' | 'chronicles';
export type TransitionSoundType = 'knock' | 'bell';

export interface SectionTransitionMeta {
  section: RealmSectionId;
  romanIndex: string;
  title: string;
  subtitle: string;
  sound: TransitionSoundType;
}

const SECTION_TRANSITION_MAP: Record<RealmSectionId, SectionTransitionMeta> = {
  foyer: {
    section: 'foyer',
    romanIndex: 'I',
    title: 'TIỀN SẢNH HOÀNG GIA',
    subtitle: 'Cánh cửa gỗ sồi cổ khẽ khép lại sau làn sương đêm…',
    sound: 'knock',
  },
  multiverse: {
    section: 'multiverse',
    romanIndex: 'II',
    title: 'ĐA VŨ TRỤ',
    subtitle: 'Ba tiếng gõ vang lên trước cánh cổng muôn chiều không gian…',
    sound: 'knock',
  },
  music: {
    section: 'music',
    romanIndex: 'III',
    title: 'PHÒNG NHẠC ĐĨA THAN',
    subtitle: 'Tiếng chuông đồng cổ ngân vang giữa thính phòng hoài niệm…',
    sound: 'bell',
  },
  chronicles: {
    section: 'chronicles',
    romanIndex: 'IV',
    title: 'VỀ ĐỊA VỰC',
    subtitle: 'Hồi chuông xưa vọng qua hành lang sâu thẳm của cõi hư vô…',
    sound: 'bell',
  },
};

/**
 * Returns the Gothic transition veil copy and procedural sound cue ('knock' or 'bell')
 * associated with entering a destination section.
 */
export function getSectionTransitionMeta(section: RealmSectionId): SectionTransitionMeta {
  return SECTION_TRANSITION_MAP[section] ?? SECTION_TRANSITION_MAP.foyer;
}

/**
 * Determines whether navigating between two sections should play the mystical
 * scene transition veil and sound effect.
 */
export function shouldTriggerSectionTransition(
  from: RealmSectionId,
  to: RealmSectionId
): boolean {
  return from !== to;
}


export type NarrativeBlock =
  | { type: 'divider' }
  | { type: 'notice'; text: string; isWarning: boolean }
  | { type: 'epigraph'; text: string }
  | { type: 'poem'; text: string }
  | { type: 'paragraph'; text: string; dropCap: boolean };

const DIVIDER_LINE_RE = /^[-_]{5,}$/;

/**
 * Strips raw ASCII divider lines (e.g. `-----` or `_____`) from a universe description
 * so card excerpts render clean readable prose.
 */
export function formatUniverseExcerpt(description: string): string {
  return description
    .split('\n\n')
    .map((p) => p.trim())
    .filter((p) => p.length > 0 && !DIVIDER_LINE_RE.test(p))
    .join(' ');
}

/**
 * Parses a universe description into structured narrative blocks supporting:
 * - Single divider: author notice/warnings before the divider, drop-cap story after
 * - Paired dividers (e.g. ___ / quote / ___ or --- / quote / ---): optional dedication before
 *   the first divider, centered epigraph between the dividers, drop-cap story after the second
 * - Poetic invocation stanzas
 */
export function parseNarrativeBlocks(description: string): NarrativeBlock[] {
  const paragraphs = description
    .split('\n\n')
    .map((p) => p.trim())
    .filter((p) => p.length > 0);

  const dividerIndices: number[] = [];
  paragraphs.forEach((p, idx) => {
    if (DIVIDER_LINE_RE.test(p)) {
      dividerIndices.push(idx);
    }
  });

  const isPoemBlock = (text: string) =>
    text.includes('Hỡi ân nhân') || text.includes('Gương kia');
  const firstIsPoem = paragraphs.length > 0 && isPoemBlock(paragraphs[0]);

  const hasPairedDividers = dividerIndices.length >= 2;
  const firstDivider = dividerIndices[0] ?? -1;
  const lastDivider = dividerIndices[dividerIndices.length - 1] ?? -1;

  return paragraphs.map((p, i): NarrativeBlock => {
    if (DIVIDER_LINE_RE.test(p)) {
      return { type: 'divider' };
    }

    if (firstDivider > 0 && i < firstDivider) {
      return {
        type: 'notice',
        text: p,
        isWarning: p.startsWith('!!!'),
      };
    }

    if (hasPairedDividers && i > firstDivider && i < lastDivider) {
      return {
        type: 'epigraph',
        text: p,
      };
    }

    if (isPoemBlock(p)) {
      return { type: 'poem', text: p };
    }

    const dropCap =
      lastDivider >= 0
        ? i === lastDivider + 1
        : (!firstIsPoem && i === 0) || (firstIsPoem && i === 1);

    return { type: 'paragraph', text: p, dropCap };
  });
}


