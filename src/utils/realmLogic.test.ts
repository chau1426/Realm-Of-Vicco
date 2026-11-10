import test from 'node:test';
import assert from 'node:assert/strict';
import {
  filterUniverses,
  getNextTrackIndex,
  getAdaptiveTrackIndex,
  validateWhisper,
  normalizeSearchString,
  UniverseProfile,
  Track,
} from './realmLogic';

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
