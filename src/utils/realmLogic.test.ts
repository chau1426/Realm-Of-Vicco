import test from 'node:test';
import assert from 'node:assert/strict';
import {
  filterUniverses,
  filterTracks,
  getTrackGenreCounts,
  getNextTrackIndex,
  getAdaptiveTrackIndex,
  validateWhisper,
  normalizeSearchString,
  updateRecentlyVisited,
  clampVolume,
  volumeToPercent,
  buildYouTubeCommandPayload,
  getVolumePresetLabel,
  formatAudioTime,
  calcAudioProgressPercent,
  isYouTubeEndedEvent,
  extractPlaybackInfo,
  decideAutoAdvanceAction,
  resolveBackgroundOrientation,
  selectBackgroundAsset,
  parseBackgroundMode,
  getNextBackgroundMode,
  shouldAdvancePlaybackClock,
  reconcilePlayerState,
  buildYouTubeEmbedUrl,
  shouldIgnoreMessageForTrack,
  shouldHandleTrackEndedEvent,
  getStartupRecoveryCommand,
  decideOnErrorAction,
  pickRandomUniverse,
  formatUniverseExcerpt,
  parseNarrativeBlocks,
  getSectionTransitionMeta,
  shouldTriggerSectionTransition,
  UniverseProfile,
  Track,
} from './realmLogic';
import { UNIVERSES_DATA, TRACKS_DATA, LYN_TEA_GARDEN_META } from '../data/universeData';

const mockUniverses: UniverseProfile[] = [
  {
    id: '1',
    name: '𝐓𝐖𝐈𝐒𝐓𝐄𝐃 𝐖𝐎𝐍𝐃𝐄𝐑𝐋𝐀𝐍𝐃 𝐎𝐏𝐄𝐍 𝐖𝐎𝐑𝐋𝐃 (𝐌𝐀𝐈𝐍 𝐒𝐓𝐎𝐑𝐘 𝐕𝐄𝐑.)',
    category: 'derivative',
    categoryLabel: 'Vũ Trụ Phái Sinh',
    tags: ['#Openworld', '#Họcđường', '#Fantasy', '#Usercóthểthuộcbấtkìgiớitínhnào'],
    imageUrl: 'test.jpg',
    description: 'Cuộc phiêu lưu tại học viện Night Ravens...',
    themeSongUrl: 'https://youtu.be/YGo0iMDDCJc',
    youtubeId: 'YGo0iMDDCJc',
    teleportUrl: 'https://example.com/1',
  },
  {
    id: '2',
    name: '𝐓𝐇𝐄 𝐆𝐔𝐓𝐇𝐄𝐑𝐅𝐎𝐑𝐃 𝐈𝐍𝐇𝐄𝐑𝐈𝐓𝐀𝐍𝐂𝐄 - Di Chúc Của Ngài Hầu Tước',
    category: 'exclusive',
    categoryLabel: 'Vũ Trụ Độc Quyền',
    tags: ['#Kinhdị', '#Trungcổ', '#Gothic', '#Sinhtồn'],
    imageUrl: 'test2.jpg',
    description: 'Hầu tước Codemus Gutheford đã chết...',
    themeSongUrl: 'https://youtu.be/Q_awQQu_hzg',
    youtubeId: 'Q_awQQu_hzg',
    teleportUrl: 'https://example.com/2',
  },
  {
    id: '3',
    name: '𝐌𝐎𝐃𝐄𝐋𝐈𝐍𝐆 𝐈𝐍𝐃𝐔𝐒𝐓𝐑𝐘 𝐎𝐖 - OW Nền Công Nghiệp Người Mẫu',
    category: 'exclusive',
    categoryLabel: 'Vũ Trụ Độc Quyền',
    tags: ['#Openworld', '#Thờitrang', '#Drama'],
    imageUrl: 'test3.jpg',
    description: 'Ngành công nghiệp người mẫu hào nhoáng...',
    themeSongUrl: 'https://youtu.be/LVliUwFxiSE',
    youtubeId: 'LVliUwFxiSE',
    teleportUrl: 'https://example.com/3',
  },
];

const mockTracks: Track[] = [
  { id: '1', title: 'Cool With You', artist: 'NEWJEANS', youtubeUrl: '', youtubeId: 'kKsivrgoyDw', moodTag: 'Lullaby' },
  { id: '2', title: 'Accendio', artist: 'IVE', youtubeUrl: '', youtubeId: 'QFNOMOk6cZQ', moodTag: 'Abyssal' },
  { id: '3', title: 'Fox Rain', artist: 'Lee Sun Hee', youtubeUrl: '', youtubeId: 'ka97-Vok3RY', moodTag: 'Ethereal' },
  { id: '4', title: 'Lucid Dream', artist: 'aespa', youtubeUrl: '', youtubeId: 'F0_HHTI9BTwabLJd', moodTag: 'Lullaby' },
];

test('filterUniverses filters by category accurately', () => {
  const exclusive = filterUniverses(mockUniverses, '', null, 'exclusive');
  assert.equal(exclusive.length, 2);
  const derivative = filterUniverses(mockUniverses, '', null, 'derivative');
  assert.equal(derivative.length, 1);
});

test('filterUniverses filters by tag and query with unicode support', () => {
  const byTag = filterUniverses(mockUniverses, '', '#Gothic', 'all');
  assert.equal(byTag.length, 1);
  assert.ok(normalizeSearchString(byTag[0].name).includes('gutherford'));

  const byQuery = filterUniverses(mockUniverses, 'người mẫu', null, 'all');
  assert.equal(byQuery.length, 1);
  assert.ok(normalizeSearchString(byQuery[0].name).includes('modeling'));

  // Searching "twisted" matches stylized mathematical bold font 𝐓𝐖𝐈𝐒𝐓𝐄𝐃
  const byUnicodeQuery = filterUniverses(mockUniverses, 'twisted', null, 'all');
  assert.equal(byUnicodeQuery.length, 1);
  assert.equal(byUnicodeQuery[0].id, '1');
});

test('getNextTrackIndex handles sequential and shuffle wrap-around', () => {
  const nextSeq = getNextTrackIndex(0, 4, false);
  assert.equal(nextSeq, 1);

  const wrapSeq = getNextTrackIndex(3, 4, false);
  assert.equal(wrapSeq, 0);

  const shuffleNext = getNextTrackIndex(1, 4, true, [1]);
  assert.notEqual(shuffleNext, 1);
  assert.ok(shuffleNext >= 0 && shuffleNext < 4);
});

test('getAdaptiveTrackIndex returns section mapped track', () => {
  const multiTrack = getAdaptiveTrackIndex('multiverse', mockTracks);
  assert.equal(multiTrack, 1); // Accendio

  const chronTrack = getAdaptiveTrackIndex('chronicles', mockTracks);
  assert.equal(chronTrack, 2); // Fox Rain
});

test('validateWhisper rejects empty input and accepts well-formed whisper', () => {
  const emptyRes = validateWhisper('   ', 'Gutheford');
  assert.equal(emptyRes.valid, false);

  const validRes = validateWhisper('Một đêm tuyết rơi không dứt...', 'Gutheford', 'Tiểu thư');
  assert.equal(validRes.valid, true);
  assert.ok(validRes.whisper);
  assert.equal(validRes.whisper.author, 'Tiểu thư');
  assert.equal(validRes.whisper.universe, 'Gutheford');
});

test('updateRecentlyVisited maintains last 5 unique opened universes', () => {
  let recents: string[] = [];
  recents = updateRecentlyVisited(recents, 'u1');
  assert.deepEqual(recents, ['u1']);

  recents = updateRecentlyVisited(recents, 'u2');
  recents = updateRecentlyVisited(recents, 'u3');
  recents = updateRecentlyVisited(recents, 'u4');
  recents = updateRecentlyVisited(recents, 'u5');
  assert.deepEqual(recents, ['u5', 'u4', 'u3', 'u2', 'u1']);

  // Opening an existing one brings it to front
  recents = updateRecentlyVisited(recents, 'u2');
  assert.deepEqual(recents, ['u2', 'u5', 'u4', 'u3', 'u1']);

  // Adding 6th pushes oldest out
  recents = updateRecentlyVisited(recents, 'u6');
  assert.deepEqual(recents, ['u6', 'u2', 'u5', 'u4', 'u3']);
  assert.equal(recents.length, 5);
});

test('clampVolume and volumeToPercent sanitize and convert volume accurately', () => {
  assert.equal(clampVolume(0.7), 0.7);
  assert.equal(clampVolume(-0.5), 0);
  assert.equal(clampVolume(1.8), 1);
  assert.equal(clampVolume(0.456), 0.46);

  assert.equal(volumeToPercent(0), 0);
  assert.equal(volumeToPercent(0.3), 30);
  assert.equal(volumeToPercent(0.7), 70);
  assert.equal(volumeToPercent(1), 100);
});

test('buildYouTubeCommandPayload constructs valid JSON-RPC for YouTube player iframe', () => {
  const setVolPayload = JSON.parse(buildYouTubeCommandPayload('setVolume', [75]));
  assert.deepEqual(setVolPayload, {
    event: 'command',
    func: 'setVolume',
    args: [75],
  });

  const mutePayload = JSON.parse(buildYouTubeCommandPayload('mute'));
  assert.deepEqual(mutePayload, {
    event: 'command',
    func: 'mute',
    args: [],
  });
});

test('getVolumePresetLabel returns appropriate descriptive label for volume ranges', () => {
  assert.equal(getVolumePresetLabel(0), 'Tắt tiếng');
  assert.equal(getVolumePresetLabel(0.2), 'Giai điệu êm dịu');
  assert.equal(getVolumePresetLabel(0.7), 'Chuẩn mực thính phòng');
  assert.equal(getVolumePresetLabel(1.0), 'Âm lượng cực đại');
});

test('formatAudioTime formats seconds into mm:ss accurately', () => {
  assert.equal(formatAudioTime(0), '00:00');
  assert.equal(formatAudioTime(75), '01:15');
  assert.equal(formatAudioTime(195.4), '03:15');
  assert.equal(formatAudioTime(243), '04:03');
  assert.equal(formatAudioTime(-5), '00:00');
  assert.equal(formatAudioTime(NaN), '00:00');
});

test('calcAudioProgressPercent calculates accurate clamped percentage', () => {
  assert.equal(calcAudioProgressPercent(0, 200), 0);
  assert.equal(calcAudioProgressPercent(50, 200), 25);
  assert.equal(calcAudioProgressPercent(100, 200), 50);
  assert.equal(calcAudioProgressPercent(200, 200), 100);
  assert.equal(calcAudioProgressPercent(250, 200), 100); // clamped
  assert.equal(calcAudioProgressPercent(10, 0), 0); // divide by zero guard
});

test('isYouTubeEndedEvent detects only true ended events without false positives', () => {
  // onStateChange with info === 0 (ENDED)
  assert.equal(isYouTubeEndedEvent({ event: 'onStateChange', info: 0 }), true);

  // infoDelivery with playerState === 0 (ENDED)
  assert.equal(
    isYouTubeEndedEvent({ event: 'infoDelivery', info: { playerState: 0 } }),
    true
  );

  // Playing, paused, buffering should NOT be ended
  assert.equal(isYouTubeEndedEvent({ event: 'onStateChange', info: 1 }), false); // PLAYING
  assert.equal(isYouTubeEndedEvent({ event: 'onStateChange', info: 2 }), false); // PAUSED
  assert.equal(isYouTubeEndedEvent({ event: 'onStateChange', info: 3 }), false); // BUFFERING
  assert.equal(
    isYouTubeEndedEvent({ event: 'infoDelivery', info: { playerState: 1, currentTime: 25 } }),
    false
  );

  // Non-player or random events
  assert.equal(isYouTubeEndedEvent(null), false);
  assert.equal(isYouTubeEndedEvent(undefined), false);
  assert.equal(isYouTubeEndedEvent({ event: 'initialDelivery' }), false);
});

test('extractPlaybackInfo parses time, duration, and state safely', () => {
  const parsed = extractPlaybackInfo({
    event: 'infoDelivery',
    info: {
      currentTime: 45.5,
      duration: 210,
      playerState: 1,
    },
  });
  assert.ok(parsed);
  assert.equal(parsed?.currentTime, 45.5);
  assert.equal(parsed?.duration, 210);
  assert.equal(parsed?.playerState, 1);

  const stateOnly = extractPlaybackInfo({
    event: 'onStateChange',
    info: 2,
  });
  assert.equal(stateOnly?.playerState, 2);

  assert.equal(extractPlaybackInfo('invalid'), null);
});

test('decideAutoAdvanceAction chooses correct playback continuation', () => {
  assert.equal(decideAutoAdvanceAction(true, false), 'loop');
  assert.equal(decideAutoAdvanceAction(true, true), 'loop'); // looping takes precedence
  assert.equal(decideAutoAdvanceAction(false, true), 'next');
  assert.equal(decideAutoAdvanceAction(false, false), 'stop');
});

test('resolveBackgroundOrientation returns landscape for PC/laptop and portrait for mobile', () => {
  assert.equal(resolveBackgroundOrientation(1440, 900), 'landscape');
  assert.equal(resolveBackgroundOrientation(1920, 1080), 'landscape');
  assert.equal(resolveBackgroundOrientation(390, 844), 'portrait');
  assert.equal(resolveBackgroundOrientation(375, 667), 'portrait');
});

test('selectBackgroundAsset returns horizontal or vertical image matching mode and orientation', () => {
  const mockAssets = {
    lullaby: { desktop: 'lullaby-horizontal.jpg', mobile: 'lullaby-vertical.jpg' },
    abyssal: { desktop: 'abyssal-horizontal.jpg', mobile: 'abyssal-vertical.jpg' },
    nocturne: { desktop: 'nocturne-horizontal.jpg', mobile: 'nocturne-vertical.jpg' },
    ethereal: { desktop: 'ethereal-horizontal.jpg', mobile: 'ethereal-vertical.jpg' },
  };
  assert.equal(selectBackgroundAsset(mockAssets, 'lullaby', 'landscape'), 'lullaby-horizontal.jpg');
  assert.equal(selectBackgroundAsset(mockAssets, 'lullaby', 'portrait'), 'lullaby-vertical.jpg');
  assert.equal(selectBackgroundAsset(mockAssets, 'abyssal', 'landscape'), 'abyssal-horizontal.jpg');
  assert.equal(selectBackgroundAsset(mockAssets, 'abyssal', 'portrait'), 'abyssal-vertical.jpg');
  assert.equal(selectBackgroundAsset(mockAssets, 'nocturne', 'landscape'), 'nocturne-horizontal.jpg');
  assert.equal(selectBackgroundAsset(mockAssets, 'nocturne', 'portrait'), 'nocturne-vertical.jpg');
  assert.equal(selectBackgroundAsset(mockAssets, 'ethereal', 'landscape'), 'ethereal-horizontal.jpg');
  assert.equal(selectBackgroundAsset(mockAssets, 'ethereal', 'portrait'), 'ethereal-vertical.jpg');
});

test('parseBackgroundMode and getNextBackgroundMode cycle through all 4 background modes cleanly', () => {
  assert.equal(parseBackgroundMode('lullaby'), 'lullaby');
  assert.equal(parseBackgroundMode('abyssal'), 'abyssal');
  assert.equal(parseBackgroundMode('nocturne'), 'nocturne');
  assert.equal(parseBackgroundMode('ethereal'), 'ethereal');
  assert.equal(parseBackgroundMode('invalid'), 'lullaby');
  assert.equal(parseBackgroundMode(null), 'lullaby');

  assert.equal(getNextBackgroundMode('lullaby'), 'abyssal');
  assert.equal(getNextBackgroundMode('abyssal'), 'nocturne');
  assert.equal(getNextBackgroundMode('nocturne'), 'ethereal');
  assert.equal(getNextBackgroundMode('ethereal'), 'lullaby');
});

test('shouldAdvancePlaybackClock only ticks when isPlaying and YouTube playerState === 1', () => {
  assert.equal(shouldAdvancePlaybackClock(true, 1), true);
  assert.equal(shouldAdvancePlaybackClock(false, 1), false);
  assert.equal(shouldAdvancePlaybackClock(true, null), false);
  assert.equal(shouldAdvancePlaybackClock(true, -1), false); // unstarted
  assert.equal(shouldAdvancePlaybackClock(true, 2), false); // paused
  assert.equal(shouldAdvancePlaybackClock(true, 3), false); // buffering
  assert.equal(shouldAdvancePlaybackClock(true, 5), false); // cued
  assert.equal(shouldAdvancePlaybackClock(true, 0), false); // ended
});

test('reconcilePlayerState syncs paused/stopped player states accurately', () => {
  // Playing state confirms active playback
  assert.deepEqual(
    reconcilePlayerState({ isPlaying: true, playerState: 1, inStartupGrace: false }),
    { nextIsPlaying: true, shouldStopTimer: false }
  );

  // Buffering keeps play intent but freezes progress timer
  assert.deepEqual(
    reconcilePlayerState({ isPlaying: true, playerState: 3, inStartupGrace: false }),
    { nextIsPlaying: true, shouldStopTimer: true }
  );

  // Paused outside grace window pauses UI & stops timer
  assert.deepEqual(
    reconcilePlayerState({ isPlaying: true, playerState: 2, inStartupGrace: false }),
    { nextIsPlaying: false, shouldStopTimer: true }
  );

  // Unstarted / cued inside startup grace window preserves intent while waiting to start, timer frozen
  assert.deepEqual(
    reconcilePlayerState({ isPlaying: true, playerState: -1, inStartupGrace: true }),
    { nextIsPlaying: true, shouldStopTimer: true }
  );

  // Unstarted / cued after startup grace window reverts UI to paused
  assert.deepEqual(
    reconcilePlayerState({ isPlaying: true, playerState: 5, inStartupGrace: false }),
    { nextIsPlaying: false, shouldStopTimer: true }
  );
});

test('extractPlaybackInfo parses initialDelivery, onReady, and onError events', () => {
  const ready = extractPlaybackInfo({ event: 'onReady', info: null });
  assert.equal(ready?.isReady, true);

  const err = extractPlaybackInfo({ event: 'onError', info: 150 });
  assert.equal(err?.errorCode, 150);

  const init = extractPlaybackInfo({
    event: 'initialDelivery',
    info: { currentTime: 0, duration: 178, playerState: 5 },
  });
  assert.equal(init?.isReady, true);
  assert.equal(init?.duration, 178);
  assert.equal(init?.playerState, 5);
});

test('buildYouTubeEmbedUrl constructs valid enablejsapi URL with origin and mute options', () => {
  const url = buildYouTubeEmbedUrl('kKsivrgoyDw', {
    autoplay: false,
    mute: true,
    controls: true,
    origin: 'https://example.com',
  });
  assert.ok(url.includes('/embed/kKsivrgoyDw?'));
  assert.ok(url.includes('enablejsapi=1'));
  assert.ok(url.includes('autoplay=0'));
  assert.ok(url.includes('mute=1'));
  assert.ok(url.includes('origin=https%3A%2F%2Fexample.com'));
});

test('extractPlaybackInfo extracts videoId and shouldIgnoreMessageForTrack rejects stale track messages', () => {
  const info = extractPlaybackInfo({
    event: 'infoDelivery',
    info: {
      currentTime: 175,
      playerState: 0,
      videoData: { video_id: 'kKsivrgoyDw' },
    },
  });
  assert.equal(info?.videoId, 'kKsivrgoyDw');
  assert.equal(shouldIgnoreMessageForTrack(info?.videoId, 'EO7s8AzviQI'), true);
  assert.equal(shouldIgnoreMessageForTrack(info?.videoId, 'kKsivrgoyDw'), false);
  assert.equal(shouldIgnoreMessageForTrack(undefined, 'EO7s8AzviQI'), false);
});

test('shouldHandleTrackEndedEvent deduplicates back-to-back ended events without double-skipping', () => {
  const now = 10000;
  // First ended event (e.g. infoDelivery playerState: 0) is accepted
  assert.equal(
    shouldHandleTrackEndedEvent({
      isEndedEvent: true,
      activeTrackId: 'trackA',
      msgVideoId: 'trackA',
      lastEndedTrackId: null,
      lastEndedAt: 0,
      now,
    }),
    true
  );

  // Duplicate onStateChange(0) 10ms later for same trackA is rejected
  assert.equal(
    shouldHandleTrackEndedEvent({
      isEndedEvent: true,
      activeTrackId: 'trackA',
      lastEndedTrackId: 'trackA',
      lastEndedAt: now,
      now: now + 10,
    }),
    false
  );

  // Duplicate onStateChange(0) 10ms later AFTER track switched to trackB is also rejected within 1200ms cooldown
  assert.equal(
    shouldHandleTrackEndedEvent({
      isEndedEvent: true,
      activeTrackId: 'trackB',
      lastEndedTrackId: 'trackA',
      lastEndedAt: now,
      now: now + 10,
    }),
    false
  );

  // Stale message still carrying trackA video_id after switching to trackB is rejected even later
  assert.equal(
    shouldHandleTrackEndedEvent({
      isEndedEvent: true,
      activeTrackId: 'trackB',
      msgVideoId: 'trackA',
      lastEndedTrackId: 'trackA',
      lastEndedAt: now,
      now: now + 5000,
    }),
    false
  );

  // Legitimate end of trackB 30s later is accepted
  assert.equal(
    shouldHandleTrackEndedEvent({
      isEndedEvent: true,
      activeTrackId: 'trackB',
      msgVideoId: 'trackB',
      lastEndedTrackId: 'trackA',
      lastEndedAt: now,
      now: now + 30000,
    }),
    true
  );
});

test('getStartupRecoveryCommand kicks playVideo when loadVideoById leaves player CUED (5) or UNSTARTED (-1)', () => {
  assert.equal(
    getStartupRecoveryCommand({
      isPlaying: true,
      playerState: 5,
      inStartupGrace: true,
      kickCount: 0,
    }),
    'playVideo'
  );
  assert.equal(
    getStartupRecoveryCommand({
      isPlaying: true,
      playerState: -1,
      inStartupGrace: true,
      kickCount: 1,
    }),
    'playVideo'
  );
  assert.equal(
    getStartupRecoveryCommand({
      isPlaying: true,
      playerState: 5,
      inStartupGrace: true,
      kickCount: 2, // reached max kicks
    }),
    'none'
  );
  assert.equal(
    getStartupRecoveryCommand({
      isPlaying: true,
      playerState: 2, // paused state should reconcile, not force-play
      inStartupGrace: true,
      kickCount: 0,
    }),
    'none'
  );
});

test('decideOnErrorAction skips bounded errored tracks only during auto-advance transitions', () => {
  assert.equal(
    decideOnErrorAction({
      isAutoAdvance: true,
      isAutoTransition: true,
      consecutiveAutoSkips: 0,
    }),
    'skip'
  );
  assert.equal(
    decideOnErrorAction({
      isAutoAdvance: true,
      isAutoTransition: true,
      consecutiveAutoSkips: 2,
    }),
    'stop'
  );
  assert.equal(
    decideOnErrorAction({
      isAutoAdvance: true,
      isAutoTransition: false,
      consecutiveAutoSkips: 0,
    }),
    'stop'
  );
});

test('pickRandomUniverse selects a valid UniverseProfile and avoids immediate repeat when possible', () => {
  assert.equal(pickRandomUniverse([]), null);
  assert.equal(pickRandomUniverse([mockUniverses[0]])?.id, '1');

  // Deterministic selection across full list
  assert.equal(pickRandomUniverse(mockUniverses, null, () => 0.0)?.id, '1');
  assert.equal(pickRandomUniverse(mockUniverses, null, () => 0.5)?.id, '2');
  assert.equal(pickRandomUniverse(mockUniverses, null, () => 0.99)?.id, '3');

  // Excluding '1' picks from ['2', '3']
  assert.equal(pickRandomUniverse(mockUniverses, '1', () => 0.0)?.id, '2');
  assert.equal(pickRandomUniverse(mockUniverses, '1', () => 0.9)?.id, '3');

  // Non-finite or out-of-range rng values safely clamp
  assert.equal(pickRandomUniverse(mockUniverses, null, () => NaN)?.id, '1');
  assert.equal(pickRandomUniverse(mockUniverses, null, () => 5)?.id, '3');
});

test('UNIVERSES_DATA includes Realm Of Vicco exclusive profile and supports Unicode monospace search & tag filters', () => {
  const vicco = UNIVERSES_DATA.find((u) => u.id === 'realm-of-vicco');
  assert.ok(vicco, 'realm-of-vicco profile must exist in UNIVERSES_DATA');
  assert.equal(vicco.name, '𝚁𝚎𝚊𝚕𝚖 𝙾𝚏 𝚅𝚒𝚌𝚌𝚘 - Where beauty and chaos interwined');
  assert.equal(vicco.category, 'exclusive');
  assert.equal(vicco.categoryLabel, 'Vũ Trụ Độc Quyền');
  assert.equal(vicco.imageUrl, '/assets/aistudio/realm_of_vicco_8eee8570');
  assert.equal(vicco.youtubeId, 'LzGX8t_Hijk');
  assert.equal(vicco.themeSongUrl, 'https://youtu.be/LzGX8t_Hijk?si=O2ox7KpmC20UDcK0');
  assert.equal(
    vicco.teleportUrl,
    'https://aistudio.google.com/app/prompts?state=%7B%22ids%22%3A%5B%221n3izxVRL56-SSQ42EAFO2EbZiz6nSmen%22%5D%2C%22action%22%3A%22open%22%2C%22userId%22%3A%22104716956932586584531%22%2C%22resourceKeys%22%3A%7B%7D%7D&usp=drive_link'
  );
  assert.deepEqual(vicco.tags, [
    '#Openworld',
    '#Cóplotẩn',
    '#Fantasy',
    '#Liminalspace',
    '#Cosmichorror',
    '#Bodyhorror',
    '#Sinhtồn',
    '#Bíẩn',
    '#Giảiđố',
    '#Chủnghĩahiệnsinh',
    '#Usercóthểthuộcbấtkìgiớitínhnào',
    '#Chủnghĩasiêuthực',
  ]);
  assert.equal(vicco.description.split('\n\n').filter((p) => p.trim()).length, 4);

  // Searching plain text matches mathematical monospace 𝚁𝚎𝚊𝚕𝚖 𝙾𝚏 𝚅𝚒𝚌𝚌𝚘
  const byName = filterUniverses(UNIVERSES_DATA, 'realm of vicco', null, 'exclusive');
  assert.equal(byName.length, 1);
  assert.equal(byName[0].id, 'realm-of-vicco');

  // Filtering by unique tags matches Realm Of Vicco
  const byTag = filterUniverses(UNIVERSES_DATA, '', '#Liminalspace', 'all');
  assert.equal(byTag.length, 1);
  assert.equal(byTag[0].id, 'realm-of-vicco');
});

test('UNIVERSES_DATA includes LoliRock OW derivative profile and supports Unicode bold search & tag filters', () => {
  const lolirock = UNIVERSES_DATA.find((u) => u.id === 'lolirock-ow');
  assert.ok(lolirock, 'lolirock-ow profile must exist in UNIVERSES_DATA');
  assert.equal(lolirock.name, '𝐋𝐎𝐋𝐈𝐑𝐎𝐂𝐊 𝐎𝐖 (𝐒𝐄𝐀𝐒𝐎𝐍 𝟏 + 𝟐)');
  assert.equal(lolirock.category, 'derivative');
  assert.equal(lolirock.categoryLabel, 'Vũ Trụ Phái Sinh');
  assert.equal(lolirock.imageUrl, '/assets/aistudio/lolirock_ow_86931095');
  assert.equal(lolirock.youtubeId, '8TX_2EcFXrk');
  assert.equal(lolirock.themeSongUrl, 'https://youtu.be/8TX_2EcFXrk?si=ssiI9K4vHyMQPjuS');
  assert.equal(
    lolirock.teleportUrl,
    'https://aistudio.google.com/app/prompts?state=%7B%22ids%22:%5B%221EsGADR_Yo0rClh2F0gjZdRC-ZVkPAlgJ%22%5D,%22action%22:%22open%22,%22userId%22:%22104716956932586584531%22,%22resourceKeys%22:%7B%7D%7D'
  );
  assert.equal(
    lolirock.description,
    'Phần giới thiệu bị Amaru ăn mất rồi, mọi người đợi Vic viết lại nha.'
  );
  assert.deepEqual(lolirock.tags, [
    '#Openworld',
    '#Hiệnđại',
    '#Fantasy',
    '#Đờithường',
    '#Usercóthểthuộcbấtkìgiớitínhnào',
    '#Thiếunữphépthuật',
  ]);

  // Searching plain text matches mathematical bold 𝐋𝐎𝐋𝐈𝐑𝐎𝐂𝐊
  const byName = filterUniverses(UNIVERSES_DATA, 'lolirock', null, 'derivative');
  assert.equal(byName.length, 1);
  assert.equal(byName[0].id, 'lolirock-ow');

  // Filtering by unique tag #Thiếunữphépthuật matches LoliRock OW
  const byTag = filterUniverses(UNIVERSES_DATA, '', '#Thiếunữphépthuật', 'all');
  assert.equal(byTag.length, 1);
  assert.equal(byTag[0].id, 'lolirock-ow');
});

test('UNIVERSES_DATA includes Oh Say It Ditto exclusive profile and supports Unicode bold search & tag filters', () => {
  const ditto = UNIVERSES_DATA.find((u) => u.id === 'oh-say-it-ditto');
  assert.ok(ditto, 'oh-say-it-ditto profile must exist in UNIVERSES_DATA');
  assert.equal(ditto.name, '𝐎𝐡 𝐒𝐚𝐲 𝐈𝐭 𝐃𝐢𝐭𝐭𝐨 - Đồng Ý Với Mình Nhé');
  assert.equal(ditto.category, 'exclusive');
  assert.equal(ditto.categoryLabel, 'Vũ Trụ Độc Quyền');
  assert.equal(ditto.imageUrl, '/assets/aistudio/l_u_gi___nh_pr_opw_5125ea87.png');
  assert.equal(ditto.youtubeId, 'G_1zDzhAz9w');
  assert.equal(ditto.themeSongUrl, 'https://youtu.be/G_1zDzhAz9w?si=zBT3FpRfLH3ekxOf');
  assert.equal(
    ditto.teleportUrl,
    'https://aistudio.google.com/app/prompts?state=%7B%22ids%22:%5B%221Hd4DFUwt2T0w4Bxmb0UK6mTGmklHuxnh%22%5D,%22action%22:%22open%22,%22userId%22:%22104716956932586584531%22,%22resourceKeys%22:%7B%7D%7D&usp=sharing'
  );
  assert.deepEqual(ditto.tags, [
    '#Openworld',
    '#Hiệnđại',
    '#Đờithường',
    '#Usercóthểthuộcbấtkìgiớitínhnào',
    '#Hộibạnthân',
    '#Comingofage',
    '#Girlhood',
    '#Nostalgia',
    '#Họcđường',
    '#2000s',
  ]);
  assert.ok(ditto.description.includes('Dittocember'));
  assert.ok(ditto.description.includes('!!!vui lòng phân biệt giữa thực và ảo!!!!'));

  // Searching plain text matches mathematical bold 𝐎𝐡 𝐒𝐚𝐲 𝐈𝐭 𝐃𝐢𝐭𝐭𝐨
  const byName = filterUniverses(UNIVERSES_DATA, 'oh say it ditto', null, 'exclusive');
  assert.equal(byName.length, 1);
  assert.equal(byName[0].id, 'oh-say-it-ditto');

  // Filtering by #Girlhood matches Oh Say It Ditto and old #Girlhood(?) no longer matches
  const byGirlhood = filterUniverses(UNIVERSES_DATA, '', '#Girlhood', 'all');
  assert.equal(byGirlhood.length, 1);
  assert.equal(byGirlhood[0].id, 'oh-say-it-ditto');
  assert.equal(filterUniverses(UNIVERSES_DATA, '', '#Girlhood(?)', 'all').length, 0);

  // Filtering by unique tag #2000s matches Oh Say It Ditto
  const by2000s = filterUniverses(UNIVERSES_DATA, '', '#2000s', 'all');
  assert.equal(by2000s.length, 1);
  assert.equal(by2000s[0].id, 'oh-say-it-ditto');

  // Shared tag #Họcđường matches Twisted Wonderland, Oh Say It Ditto, and DESCENDANTS OW
  const bySchool = filterUniverses(UNIVERSES_DATA, '', '#Họcđường', 'all');
  assert.equal(bySchool.length, 3);
});

test('LYN_TEA_GARDEN_META and UNIVERSES_DATA contain GÓC VƯỜN TRÀ CỦA LYN and its 3 profiles', () => {
  assert.equal(LYN_TEA_GARDEN_META.title, 'GÓC VƯỜN TRÀ CỦA LYN');
  assert.deepEqual(LYN_TEA_GARDEN_META.introParagraphs, [
    'Ngọn lửa đỏ hồng đã thiêu rụi một góc vườn trà, thật may mà Lyn vẫn còn hạt giống hoa trà để trồng lại.',
    'Gửi lời cảm ơn chân thành nhất tới Alkolyn mến thương của Vicco.',
  ]);

  const lynUniverses = filterUniverses(UNIVERSES_DATA, '', null, 'lyn-tea-garden');
  assert.equal(lynUniverses.length, 3);
  assert.deepEqual(
    lynUniverses.map((u) => u.id),
    ['my-beloved', 'descendants-ow', 'lestate-italiana-you-and-i']
  );

  // 1. "My beloved..."
  const myBeloved = lynUniverses[0];
  assert.equal(myBeloved.name, '"My beloved..."');
  assert.equal(myBeloved.categoryLabel, 'Góc Vườn Trà Của Lyn');
  assert.equal(myBeloved.imageUrl, '/assets/aistudio/moodboard_for_Valdemar_998eb46a.png');
  assert.equal(myBeloved.youtubeId, 'DeumyOzKqgI');
  assert.equal(myBeloved.themeSongUrl, 'https://youtu.be/DeumyOzKqgI?si=KFDJpJVRfZHSmAdb');
  assert.equal(
    myBeloved.teleportUrl,
    'https://aistudio.google.com/app/u/6/prompts/1A5flEgqZsq8trXLrFeFj9rlEufo54eMa'
  );
  assert.deepEqual(myBeloved.tags, [
    '#Fantasy',
    '#DarkRomance',
    '#Bạolực',
    '#Slowburn',
    '#Usercóthểthuộcbấtkìgiớitínhnào',
    '#Charlẻ',
  ]);
  assert.ok(myBeloved.description.includes('Valdemar Ødegaard'));

  // 2. DESCENDANTS OW
  const descendants = lynUniverses[1];
  assert.equal(descendants.name, 'DESCENDANTS OW');
  assert.equal(descendants.imageUrl, '/assets/aistudio/descendants_2d5cedc0.png');
  assert.equal(descendants.youtubeId, 'lX6g_cm2rM4');
  assert.equal(descendants.themeSongUrl, 'https://youtu.be/lX6g_cm2rM4?si=hc43bWfVdygi8085');
  assert.equal(
    descendants.teleportUrl,
    'https://aistudio.google.com/app/u/6/prompts/1TWWqlxDccRXqfphsNZ_Z-yJGHTjIHHL4'
  );
  assert.deepEqual(descendants.tags, ['#Openworld', '#Fantasy', '#Họcđường', '#Đờithường']);
  assert.ok(descendants.description.includes('Auradon Prep'));

  // 3. L'estate Italiana, You And I
  const italiana = lynUniverses[2];
  assert.equal(italiana.name, "L'estate Italiana, You And I");
  assert.equal(italiana.imageUrl, '/assets/aistudio/Italian_guy_and_girl_9a33558e.png');
  assert.equal(italiana.youtubeId, 'IZNvM8QZ2q8');
  assert.equal(italiana.themeSongUrl, 'https://youtu.be/IZNvM8QZ2q8?si=ndE-7SAr6Jq7NeN4');
  assert.equal(
    italiana.teleportUrl,
    'https://aistudio.google.com/app/u/6/prompts/1y2md7HMwuN938srgm3U1uoJDdtVTAqsA'
  );
  assert.deepEqual(italiana.tags, [
    '#Usercóthểthuộcbấtkìgiớitínhnào',
    '#Gàbôngđángyêu',
    '#Đờithường',
    '#Hiệnđại',
    '#Healing',
    '#MùahètạinướcÝ',
    '#Charlẻ',
  ]);
  assert.ok(italiana.description.includes('Isaaco Sivestri'));

  // Search and tag filtering inside lyn-tea-garden
  assert.equal(filterUniverses(UNIVERSES_DATA, 'Valdemar', null, 'lyn-tea-garden').length, 1);
  assert.equal(filterUniverses(UNIVERSES_DATA, '', '#DarkRomance', 'all')[0]?.id, 'my-beloved');
  assert.equal(
    filterUniverses(UNIVERSES_DATA, '', '#MùahètạinướcÝ', 'all')[0]?.id,
    'lestate-italiana-you-and-i'
  );
  assert.deepEqual(
    filterUniverses(UNIVERSES_DATA, '', '#Charlẻ', 'all').map((u) => u.id),
    ['my-beloved', 'lestate-italiana-you-and-i']
  );
});

test('formatUniverseExcerpt strips divider lines and parseNarrativeBlocks handles paired dividers and epigraphs', () => {
  const myBeloved = UNIVERSES_DATA.find((u) => u.id === 'my-beloved')!;
  const excerpt = formatUniverseExcerpt(myBeloved.description);
  assert.equal(excerpt.includes('_____'), false);
  assert.ok(excerpt.startsWith('"Dấu yêu của tôi..."'));

  const myBelovedBlocks = parseNarrativeBlocks(myBeloved.description);
  assert.equal(myBelovedBlocks[0].type, 'divider');
  assert.deepEqual(myBelovedBlocks[1], { type: 'epigraph', text: '"Dấu yêu của tôi..."' });
  assert.equal(myBelovedBlocks[2].type, 'divider');
  assert.equal(myBelovedBlocks[3].type, 'paragraph');
  if (myBelovedBlocks[3].type === 'paragraph') {
    assert.equal(myBelovedBlocks[3].dropCap, true);
    assert.ok(myBelovedBlocks[3].text.startsWith('Gia tộc Ødegaard'));
  }

  const italiana = UNIVERSES_DATA.find((u) => u.id === 'lestate-italiana-you-and-i')!;
  const italianaBlocks = parseNarrativeBlocks(italiana.description);
  assert.equal(italianaBlocks[0].type, 'notice');
  assert.equal(italianaBlocks[1].type, 'divider');
  assert.deepEqual(italianaBlocks[2], {
    type: 'epigraph',
    text: 'Mùa hè nước Ý, mùa hè của đôi ta.',
  });
  assert.equal(italianaBlocks[3].type, 'divider');
  assert.equal(italianaBlocks[4].type, 'paragraph');
  if (italianaBlocks[4].type === 'paragraph') {
    assert.equal(italianaBlocks[4].dropCap, true);
    assert.ok(italianaBlocks[4].text.startsWith('Liguria'));
  }
});


test('TRACKS_DATA has Feel My Rhythm first, Thirsty between Starry Night and Dopamine, Till We Meet Again last, and Nocturne moodTags', () => {
  assert.equal(TRACKS_DATA.length, 19);

  const first = TRACKS_DATA[0];
  assert.equal(first.title, 'Feel My Rhythm');
  assert.equal(first.artist, 'Red Velvet');
  assert.equal(first.youtubeId, '77jO8zNngZY');
  assert.equal(first.youtubeUrl, 'https://youtu.be/77jO8zNngZY?si=WqEfAnOrUM_u0-FH');

  const second = TRACKS_DATA[1];
  assert.equal(second.title, 'Welcome To My World');
  assert.equal(second.artist, 'aespa');

  const starryIdx = TRACKS_DATA.findIndex((t) => t.title === 'Starry Night');
  const thirstyIdx = TRACKS_DATA.findIndex((t) => t.title === 'Thirsty');
  const dopamineIdx = TRACKS_DATA.findIndex((t) => t.title === 'Dopamine');
  assert.ok(starryIdx >= 0);
  assert.equal(thirstyIdx, starryIdx + 1);
  assert.equal(dopamineIdx, thirstyIdx + 1);
  assert.equal(TRACKS_DATA[thirstyIdx].artist, 'aespa');
  assert.equal(TRACKS_DATA[thirstyIdx].youtubeId, 'K8P_p4j9T38');
  assert.equal(TRACKS_DATA[thirstyIdx].youtubeUrl, 'https://youtu.be/K8P_p4j9T38?si=UpGdi7VucPCgzpp2');

  const last = TRACKS_DATA[TRACKS_DATA.length - 1];
  assert.equal(last.title, "'Till We Meet Again");
  assert.equal(last.artist, 'aespa');
  assert.equal(last.youtubeId, 'QeTNjrmsUwc');

  // Verify Celestial was completely replaced by Nocturne
  assert.equal(TRACKS_DATA.some((t) => (t.moodTag as string) === 'Celestial'), false);
  for (const title of ['Imaginary Friend', 'The Chase', 'Anywhere But Home']) {
    const track = TRACKS_DATA.find((t) => t.title === title);
    assert.equal(track?.moodTag, 'Nocturne');
  }

  // Ensure all IDs and youtubeIds are unique
  assert.equal(new Set(TRACKS_DATA.map((t) => t.id)).size, TRACKS_DATA.length);
  assert.equal(new Set(TRACKS_DATA.map((t) => t.youtubeId)).size, TRACKS_DATA.length);
});

test('filterTracks filters by genre, search query, and preserves originalIndex', () => {
  const all = filterTracks(TRACKS_DATA, 'all', '');
  assert.equal(all.length, 19);
  assert.equal(all[0].originalIndex, 0);
  assert.equal(all[18].originalIndex, 18);

  const nocturne = filterTracks(TRACKS_DATA, 'Nocturne', '');
  assert.deepEqual(
    nocturne.map((item) => item.track.title),
    ['Imaginary Friend', 'Thirsty', 'The Chase', 'Anywhere But Home']
  );
  // Thirsty is at originalIndex 8 (#09) in TRACKS_DATA
  const thirstyItem = nocturne.find((item) => item.track.title === 'Thirsty');
  assert.equal(thirstyItem?.originalIndex, 8);

  // Combined genre + artist search
  const aespaNocturne = filterTracks(TRACKS_DATA, 'Nocturne', 'aespa');
  assert.equal(aespaNocturne.length, 1);
  assert.equal(aespaNocturne[0].track.title, 'Thirsty');
  assert.equal(aespaNocturne[0].originalIndex, 8);

  // Search by genre name under 'all'
  const byGenreText = filterTracks(TRACKS_DATA, 'all', 'abyssal');
  assert.equal(byGenreText.length, 4);

  // Non-matching query returns empty array
  assert.equal(filterTracks(TRACKS_DATA, 'all', 'nonexistent_track_xyz').length, 0);
});

test('getTrackGenreCounts sums tracks accurately per genre', () => {
  const counts = getTrackGenreCounts(TRACKS_DATA);
  assert.equal(counts.all, 19);
  assert.equal(counts.Lullaby, 6);
  assert.equal(counts.Abyssal, 4);
  assert.equal(counts.Nocturne, 4);
  assert.equal(counts.Ethereal, 5);
  assert.equal(counts.Lullaby + counts.Abyssal + counts.Nocturne + counts.Ethereal, counts.all);
});

test('shouldTriggerSectionTransition triggers only when moving between different sections', () => {
  assert.equal(shouldTriggerSectionTransition('foyer', 'multiverse'), true);
  assert.equal(shouldTriggerSectionTransition('multiverse', 'music'), true);
  assert.equal(shouldTriggerSectionTransition('music', 'chronicles'), true);
  assert.equal(shouldTriggerSectionTransition('chronicles', 'foyer'), true);
  assert.equal(shouldTriggerSectionTransition('foyer', 'foyer'), false);
  assert.equal(shouldTriggerSectionTransition('music', 'music'), false);
});

test('getSectionTransitionMeta maps each section to distinct Gothic copy and knock/bell audio cue', () => {
  const foyer = getSectionTransitionMeta('foyer');
  const multiverse = getSectionTransitionMeta('multiverse');
  const music = getSectionTransitionMeta('music');
  const chronicles = getSectionTransitionMeta('chronicles');

  assert.equal(foyer.sound, 'knock');
  assert.equal(foyer.romanIndex, 'I');
  assert.equal(multiverse.sound, 'knock');
  assert.equal(multiverse.romanIndex, 'II');
  assert.equal(music.sound, 'bell');
  assert.equal(music.romanIndex, 'III');
  assert.equal(chronicles.sound, 'bell');
  assert.equal(chronicles.romanIndex, 'IV');

  // Every section has non-empty Vietnamese title & mystical whisper subtitle
  for (const meta of [foyer, multiverse, music, chronicles]) {
    assert.ok(meta.title.length > 0);
    assert.ok(meta.subtitle.length > 0);
  }
});





