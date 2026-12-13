import React, { useMemo, useState } from 'react';
import {
  Track,
  TrackMoodTag,
  TRACK_GENRES,
  TRACK_GENRE_DESCRIPTIONS,
  filterTracks,
  getTrackGenreCounts,
  getVolumePresetLabel,
  formatAudioTime,
  calcAudioProgressPercent,
  buildYouTubeEmbedUrl,
} from '../utils/realmLogic';
import { VictorianCorner, VictorianDivider } from './VictorianOrnaments';
import { realmAudio } from '../utils/audioEngine';
import {
  Play,
  Pause,
  SkipForward,
  SkipBack,
  Shuffle,
  Repeat,
  Volume2,
  VolumeX,
  Radio,
  Sliders,
  ExternalLink,
  Disc3,
  Sparkles,
  Search,
  X,
} from 'lucide-react';

interface GramophonePlayerProps {
  tracks: Track[];
  currentTrackIndex: number;
  isPlaying: boolean;
  onTogglePlay: () => void;
  onNextTrack: () => void;
  onPrevTrack: () => void;
  onSelectTrack: (index: number) => void;
  isShuffle: boolean;
  onToggleShuffle: () => void;
  isLooping: boolean;
  onToggleLoop: () => void;
  isAutoAdvance: boolean;
  onToggleAutoAdvance: () => void;
  isAdaptiveNav: boolean;
  onToggleAdaptiveNav: () => void;
  isVinylCrackle: boolean;
  onToggleVinylCrackle: () => void;
  crackleVolume: number;
  onChangeCrackleVolume: (vol: number) => void;
  volume: number;
  onChangeVolume: (vol: number) => void;
  currentTime?: number;
  duration?: number;
  onSeek?: (seconds: number) => void;
  playbackStatus?: 'idle' | 'loading' | 'playing' | 'paused' | 'buffering' | 'error';
  currentSection: 'foyer' | 'multiverse' | 'music' | 'chronicles';
}

export const GramophonePlayer: React.FC<GramophonePlayerProps> = ({
  tracks,
  currentTrackIndex,
  isPlaying,
  onTogglePlay,
  onNextTrack,
  onPrevTrack,
  onSelectTrack,
  isShuffle,
  onToggleShuffle,
  isLooping,
  onToggleLoop,
  isAutoAdvance,
  onToggleAutoAdvance,
  isAdaptiveNav,
  onToggleAdaptiveNav,
  isVinylCrackle,
  onToggleVinylCrackle,
  crackleVolume,
  onChangeCrackleVolume,
  volume,
  onChangeVolume,
  currentTime = 0,
  duration = 200,
  onSeek,
  playbackStatus = 'idle',
  currentSection,
}) => {
  const [showVideoModal, setShowVideoModal] = useState(false);
  const [selectedGenre, setSelectedGenre] = useState<'all' | TrackMoodTag>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const currentTrack = tracks[currentTrackIndex] || tracks[0];
  const progressPercent = calcAudioProgressPercent(currentTime, duration);
  const origin = typeof window !== 'undefined' ? window.location.origin : undefined;

  const genreCounts = useMemo(() => getTrackGenreCounts(tracks), [tracks]);
  const filteredTracks = useMemo(
    () => filterTracks(tracks, selectedGenre, searchQuery),
    [tracks, selectedGenre, searchQuery]
  );
  const isFiltered = selectedGenre !== 'all' || searchQuery.trim().length > 0;

  const handleResetFilters = () => {
    setSelectedGenre('all');
    setSearchQuery('');
  };

  return (
    <div id="music-room-section" className="relative py-16 sm:py-24 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto scroll-mt-24">
      {/* Header */}
      <div className="text-center max-w-3xl mx-auto mb-12">
        <div className="inline-flex items-center gap-2 px-3 py-1 text-xs uppercase tracking-widest text-[#C1A0AC] border-b border-[#C1A0AC]/30 mb-3">
          <Disc3 size={14} className={isPlaying ? 'animate-spin-slow' : ''} />
          <span>Thính Phòng Cổ Điển</span>
        </div>
        <h2 className="font-playfair text-3xl sm:text-5xl font-bold text-[#F0D9E4] tracking-tight mb-4">
          PHÒNG NHẠC ĐĨA THAN
        </h2>
        <p className="font-lora text-sm sm:text-base text-[#9A8B91] italic max-w-xl mx-auto">
          Chiếc máy hát gramophone cổ xưa ngân vang những giai điệu ru êm qua từng tầng không gian và ký ức.
        </p>
        <VictorianDivider className="w-48 max-w-full my-6" />
      </div>

      {/* Main Gramophone Turntable Console */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center bg-[#16131F]/90 border border-[#C1A0AC]/35 rounded-2xl p-6 sm:p-10 shadow-[0_12px_48px_rgba(0,0,0,0.7)] relative overflow-hidden">
        {/* Victorian Corner Flourishes */}
        <VictorianCorner position="top-left" className="absolute top-2 left-2 z-10 text-[#C1A0AC] opacity-60" />
        <VictorianCorner position="top-right" className="absolute top-2 right-2 z-10 text-[#C1A0AC] opacity-60" />
        <VictorianCorner position="bottom-left" className="absolute bottom-2 left-2 z-10 text-[#C1A0AC] opacity-60" />
        <VictorianCorner position="bottom-right" className="absolute bottom-2 right-2 z-10 text-[#C1A0AC] opacity-60" />

        {/* Left: Vintage Gramophone Vinyl Turntable Visualizer */}
        <div className="lg:col-span-5 flex flex-col items-center justify-center p-4">
          <div className="relative w-64 h-64 sm:w-72 sm:h-72 rounded-full border-4 border-[#16131F] shadow-[0_0_35px_rgba(193,160,172,0.25)] flex items-center justify-center bg-[#110e19]">
            {/* Wooden Gramophone Base Ring */}
            <div className="absolute inset-[-14px] rounded-full border border-[#C1A0AC]/40 pointer-events-none" />

            {/* Rotating Vinyl Record */}
            <div
              className={`relative w-full h-full rounded-full bg-gradient-to-tr from-[#0d0b13] via-[#1a1625] to-[#0a080f] flex items-center justify-center transition-transform duration-300 ${
                isPlaying ? 'animate-spin-slow' : 'animate-spin-slow-paused'
              }`}
              style={{
                boxShadow:
                  'inset 0 0 40px rgba(0,0,0,0.9), 0 0 15px rgba(240,217,228,0.1)',
              }}
            >
              {/* Concentric Vinyl Grooves */}
              <div className="absolute inset-4 rounded-full border border-white/5 pointer-events-none" />
              <div className="absolute inset-8 rounded-full border border-white/5 pointer-events-none" />
              <div className="absolute inset-12 rounded-full border border-white/5 pointer-events-none" />
              <div className="absolute inset-16 rounded-full border border-white/5 pointer-events-none" />
              <div className="absolute inset-20 rounded-full border border-white/5 pointer-events-none" />

              {/* Light Sheen / Specular reflection reflection wedge */}
              <div
                className="absolute inset-0 rounded-full pointer-events-none opacity-20"
                style={{
                  background:
                    'conic-gradient(from 45deg, transparent 0deg, rgba(240,217,228,0.4) 60deg, transparent 120deg, transparent 180deg, rgba(240,217,228,0.4) 240deg, transparent 300deg)',
                }}
              />

              {/* Center Record Label */}
              <div className="w-24 h-24 rounded-full bg-[#16131F] border-2 border-[#C1A0AC] flex flex-col items-center justify-center text-center p-2 z-10 shadow-inner">
                <span className="text-[9px] uppercase tracking-widest text-[#C1A0AC] font-serif">
                  VICCO GRAMOPHONE
                </span>
                <span className="text-[10px] font-bold text-[#F0D9E4] font-playfair truncate max-w-[80px]">
                  {currentTrack.title}
                </span>
                <span className="text-[8px] text-[#9A8B91] italic font-lora">
                  {currentTrack.artist}
                </span>
                {/* Spindle hole */}
                <div className="w-2.5 h-2.5 rounded-full bg-[#0a080f] border border-[#C1A0AC]/60 mt-1" />
              </div>
            </div>

            {/* Tonearm & Needle Overhanging Vinyl */}
            <div
              className={`absolute -top-3 -right-3 w-28 h-32 pointer-events-none transition-transform duration-700 origin-top-right ${
                isPlaying ? 'rotate-12' : '-rotate-12'
              }`}
            >
              <svg viewBox="0 0 100 120" className="w-full h-full drop-shadow-md">
                {/* Pivot base */}
                <circle cx="85" cy="15" r="10" fill="#9A8B91" stroke="#C1A0AC" strokeWidth="2" />
                <circle cx="85" cy="15" r="4" fill="#16131F" />
                {/* Arm shaft */}
                <path d="M85 15 L 45 75 L 30 95" fill="none" stroke="#D1C5CC" strokeWidth="3" strokeLinecap="round" />
                {/* Cartridge head & needle */}
                <rect x="20" y="93" width="16" height="10" rx="2" fill="#C1A0AC" transform="rotate(-30 28 98)" />
                <line x1="23" y1="102" x2="20" y2="108" stroke="#F0D9E4" strokeWidth="2" />
              </svg>
            </div>
          </div>

          {/* Current track mood tag */}
          <div className="mt-4 flex items-center gap-2 text-xs font-serif text-[#C1A0AC]">
            <Sparkles size={12} />
            <span>Âm sắc: {currentTrack.moodTag}</span>
            <span className="opacity-40">•</span>
            <span>Đĩa than #{(currentTrackIndex + 1).toString().padStart(2, '0')}</span>
          </div>
        </div>

        {/* Right: Master Control Deck & Feature Toggles */}
        <div className="lg:col-span-7 flex flex-col justify-between space-y-6">
          <div>
            {/* Now Playing Header */}
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs uppercase tracking-widest text-[#9A8B91] font-serif">
                Đang ngân vang · Track {currentTrackIndex + 1} / {tracks.length}
              </span>
              <button
                onClick={() => setShowVideoModal(!showVideoModal)}
                className="text-xs text-[#C1A0AC] hover:text-[#F0D9E4] flex items-center gap-1 font-serif underline decoration-[#C1A0AC]/40 cursor-pointer"
              >
                <span>{showVideoModal ? 'Ẩn màn hình YouTube' : 'Mở màn hình YouTube'}</span>
                <ExternalLink size={12} />
              </button>
            </div>

            <h3 className="font-playfair text-2xl sm:text-3xl font-bold text-[#F0D9E4] mb-1">
              {currentTrack.title}
            </h3>
            <p className="font-lora text-sm sm:text-base text-[#D1C5CC] italic">
              Nghệ sĩ: {currentTrack.artist}
            </p>
          </div>

          {/* Optional inline video player iframe (muted visual companion; master audio plays uninterrupted) */}
          {showVideoModal && (
            <div className="relative aspect-video w-full rounded-lg overflow-hidden border border-[#C1A0AC]/40 bg-black">
              <iframe
                id="inline-youtube-audio-player"
                src={buildYouTubeEmbedUrl(currentTrack.youtubeId, {
                  autoplay: isPlaying,
                  mute: true,
                  controls: true,
                  origin,
                })}
                title={currentTrack.title}
                className="w-full h-full"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
          )}

          {/* Primary Audio Controls (Play/Pause, Skip, Shuffle, Repeat) */}
          <div className="flex items-center justify-center gap-4 sm:gap-6 py-2">
            {/* Shuffle Button */}
            <button
              onClick={onToggleShuffle}
              className={`p-2.5 rounded-full transition-colors cursor-pointer ${
                isShuffle
                  ? 'bg-[#C1A0AC]/30 text-[#F0D9E4] border border-[#C1A0AC]'
                  : 'text-[#9A8B91] hover:text-[#D1C5CC]'
              }`}
              title="Chế độ trộn bài ngẫu nhiên"
              aria-label="Trộn bài"
            >
              <Shuffle size={18} />
            </button>

            {/* Prev Track */}
            <button
              onClick={onPrevTrack}
              className="p-3 rounded-full text-[#D1C5CC] hover:text-[#F0D9E4] hover:bg-[#C1A0AC]/10 transition-colors cursor-pointer"
              title="Bài trước đó"
              aria-label="Bài trước"
            >
              <SkipBack size={22} />
            </button>

            {/* Play / Pause Primary Button */}
            <button
              onClick={onTogglePlay}
              className="w-14 h-14 rounded-full bg-[#C1A0AC] hover:bg-[#F0D9E4] text-[#16131F] flex items-center justify-center shadow-[0_0_20px_rgba(193,160,172,0.4)] transition-all transform hover:scale-105 cursor-pointer"
              title={isPlaying ? 'Tạm dừng giai điệu' : 'Phát giai điệu'}
              aria-label={isPlaying ? 'Tạm dừng' : 'Phát'}
            >
              {isPlaying ? <Pause size={24} fill="#16131F" /> : <Play size={24} fill="#16131F" className="ml-1" />}
            </button>

            {/* Next Track */}
            <button
              onClick={onNextTrack}
              className="p-3 rounded-full text-[#D1C5CC] hover:text-[#F0D9E4] hover:bg-[#C1A0AC]/10 transition-colors cursor-pointer"
              title="Bài kế tiếp (Tự động chuyển bài)"
              aria-label="Bài kế tiếp"
            >
              <SkipForward size={22} />
            </button>

            {/* Repeat Button */}
            <button
              onClick={onToggleLoop}
              className={`p-2.5 rounded-full transition-colors cursor-pointer ${
                isLooping
                  ? 'bg-[#C1A0AC]/30 text-[#F0D9E4] border border-[#C1A0AC]'
                  : 'text-[#9A8B91] hover:text-[#D1C5CC]'
              }`}
              title="Lặp lại bài hát hiện tại"
              aria-label="Lặp lại"
            >
              <Repeat size={18} />
            </button>
          </div>

          {/* Progress Bar & Real Playback Time Display */}
          <div className="space-y-1.5 pt-2">
            <div className="flex items-center justify-between text-[11px] font-mono text-[#9A8B91]">
              <span className="text-[#F0D9E4] font-semibold">
                {formatAudioTime(currentTime)}
              </span>
              <span className="font-serif text-[10px] text-[#C1A0AC]">
                {playbackStatus === 'loading' || playbackStatus === 'buffering'
                  ? '✦ Đang kết nối giai điệu...'
                  : playbackStatus === 'error'
                  ? '✦ Không thể phát video nhúng này — thử bài khác'
                  : isLooping
                  ? '✦ Đang lặp lại bài hát này'
                  : isAutoAdvance
                  ? '✦ Tự động chuyển bài khi kết thúc'
                  : 'Tự chuyển: Tắt'}
              </span>
              <span>{formatAudioTime(duration)}</span>
            </div>

            {/* Interactive Progress Bar */}
            <div
              role="slider"
              aria-label="Thanh tiến trình bài hát"
              aria-valuemin={0}
              aria-valuemax={duration}
              aria-valuenow={Math.round(currentTime)}
              tabIndex={0}
              onClick={(e) => {
                if (!onSeek || duration <= 0) return;
                const rect = e.currentTarget.getBoundingClientRect();
                const clickX = e.clientX - rect.left;
                const ratio = Math.max(0, Math.min(1, clickX / rect.width));
                onSeek(ratio * duration);
              }}
              className="relative w-full bg-[#110e19] h-2 rounded-full overflow-hidden border border-[#9A8B91]/30 cursor-pointer group/bar hover:h-2.5 transition-all shadow-inner"
              title="Nhấp để chuyển đoạn giai điệu"
            >
              <div
                className="bg-gradient-to-r from-[#9A8B91] via-[#C1A0AC] to-[#F0D9E4] h-full transition-all duration-150 relative"
                style={{ width: `${progressPercent}%` }}
              >
                <div className="absolute right-0 top-0 bottom-0 w-1 bg-white/70 shadow-[0_0_6px_#F0D9E4]" />
              </div>
            </div>
          </div>

          {/* Dedicated Section: TÍNH NĂNG ÂM THANH ĐẶC BIỆT */}
          <div className="space-y-4 pt-5 border-t border-[#C1A0AC]/25">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sparkles size={15} className="text-[#C1A0AC]" />
                <h4 className="font-playfair text-xs sm:text-sm font-bold uppercase tracking-wider text-[#F0D9E4]">
                  Tính Năng Âm Thanh Đặc Biệt
                </h4>
              </div>
              <button
                onClick={onNextTrack}
                className="text-[11px] px-2.5 py-1 rounded border border-[#C1A0AC]/40 text-[#C1A0AC] hover:text-[#F0D9E4] hover:border-[#F0D9E4] transition-colors font-serif cursor-pointer"
                title="Kiểm tra chuyển sang bài kế tiếp ngay lập tức"
              >
                Thử Chuyển Bài Tự Động ❯
              </button>
            </div>

            {/* 1. Tự Động Chuyển Bài & Chế Độ Trộn/Lặp */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {/* Auto Advance Toggle */}
              <button
                onClick={onToggleAutoAdvance}
                className={`p-3 rounded-lg border text-xs text-left transition-all flex items-start gap-2.5 cursor-pointer ${
                  isAutoAdvance
                    ? 'border-[#C1A0AC] bg-[#C1A0AC]/20 text-[#F0D9E4]'
                    : 'border-[#9A8B91]/30 bg-[#16131F]/50 text-[#9A8B91] hover:text-[#D1C5CC]'
                }`}
                title="Tự động chuyển sang bài tiếp theo khi kết thúc bản nhạc trước đó"
              >
                <Disc3 size={16} className={`mt-0.5 shrink-0 ${isAutoAdvance ? 'text-[#C1A0AC] animate-spin-slow' : ''}`} />
                <div>
                  <div className="font-serif font-semibold flex items-center gap-2">
                    <span>Tự Động Chuyển Bài</span>
                    <span className="text-[10px] px-1.5 py-0.2 rounded font-mono border border-current">
                      {isAutoAdvance ? 'BẬT' : 'TẮT'}
                    </span>
                  </div>
                  <div className="text-[11px] font-lora opacity-80 mt-0.5">
                    Tự chuyển tiếp bài khi kết thúc bản nhạc
                  </div>
                </div>
              </button>

              {/* Shuffle & Repeat Status Control */}
              <div className="p-3 rounded-lg border border-[#9A8B91]/30 bg-[#16131F]/50 flex items-center justify-between text-xs">
                <div>
                  <div className="font-serif font-semibold text-[#D1C5CC]">Trộn & Lặp Lại</div>
                  <div className="text-[11px] font-lora text-[#9A8B91] mt-0.5">
                    {isShuffle ? 'Trộn ngẫu nhiên' : 'Thứ tự lưu trữ'} · {isLooping ? 'Lặp bài này' : 'Toàn playlist'}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={onToggleShuffle}
                    className={`p-2 rounded-md transition-colors cursor-pointer ${
                      isShuffle ? 'bg-[#C1A0AC]/30 text-[#F0D9E4]' : 'text-[#9A8B91] hover:text-[#D1C5CC]'
                    }`}
                    title="Trộn bài ngẫu nhiên"
                  >
                    <Shuffle size={14} />
                  </button>
                  <button
                    onClick={onToggleLoop}
                    className={`p-2 rounded-md transition-colors cursor-pointer ${
                      isLooping ? 'bg-[#C1A0AC]/30 text-[#F0D9E4]' : 'text-[#9A8B91] hover:text-[#D1C5CC]'
                    }`}
                    title="Lặp lại bài hát hiện tại"
                  >
                    <Repeat size={14} />
                  </button>
                </div>
              </div>
            </div>

            {/* 2. Thanh Trượt Điều Chỉnh Âm Lượng */}
            <div className="p-3.5 rounded-lg border border-[#9A8B91]/30 bg-[#16131F]/50">
              <div className="flex items-center justify-between text-xs font-serif text-[#D1C5CC] mb-2.5">
                <span className="flex items-center gap-2">
                  <Volume2 size={15} className="text-[#C1A0AC]" />
                  <span className="font-semibold">Thanh Trượt Điều Chỉnh Âm Lượng</span>
                </span>
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-lora italic text-[#C1A0AC] hidden sm:inline">
                    {getVolumePresetLabel(volume)}
                  </span>
                  <span className="font-mono text-xs text-[#F0D9E4] px-1.5 py-0.5 rounded bg-[#110e19] border border-[#C1A0AC]/30 min-w-10 text-center">
                    {Math.round(volume * 100)}%
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <button
                  onClick={() => onChangeVolume(volume > 0 ? 0 : 0.7)}
                  className="p-1 text-[#9A8B91] hover:text-[#F0D9E4] transition-colors cursor-pointer"
                  aria-label={volume > 0 ? 'Tắt tiếng' : 'Bật tiếng'}
                  title={volume > 0 ? 'Tắt tiếng' : 'Khôi phục âm lượng'}
                >
                  {volume === 0 ? <VolumeX size={17} className="text-[#9A8B91]" /> : <Volume2 size={17} className="text-[#C1A0AC]" />}
                </button>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.01"
                  value={volume}
                  onChange={(e) => onChangeVolume(parseFloat(e.target.value))}
                  className="w-full accent-[#C1A0AC] bg-[#110e19] h-2 rounded-lg cursor-pointer"
                  aria-label="Thanh trượt điều chỉnh âm lượng"
                />
              </div>

              {/* Quick Preset Buttons */}
              <div className="flex items-center justify-between gap-1.5 mt-2.5 pt-2 border-t border-[#9A8B91]/15 text-[10px] font-serif">
                <span className="text-[#9A8B91]">Mức đặt nhanh:</span>
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => onChangeVolume(0)}
                    className={`px-2 py-0.5 rounded border transition-colors cursor-pointer ${
                      volume === 0
                        ? 'border-[#C1A0AC] bg-[#C1A0AC]/25 text-[#F0D9E4]'
                        : 'border-[#9A8B91]/30 text-[#9A8B91] hover:text-[#D1C5CC]'
                    }`}
                  >
                    0% (Tắt)
                  </button>
                  <button
                    onClick={() => onChangeVolume(0.3)}
                    className={`px-2 py-0.5 rounded border transition-colors cursor-pointer ${
                      Math.abs(volume - 0.3) < 0.05
                        ? 'border-[#C1A0AC] bg-[#C1A0AC]/25 text-[#F0D9E4]'
                        : 'border-[#9A8B91]/30 text-[#9A8B91] hover:text-[#D1C5CC]'
                    }`}
                  >
                    30% (Êm)
                  </button>
                  <button
                    onClick={() => onChangeVolume(0.7)}
                    className={`px-2 py-0.5 rounded border transition-colors cursor-pointer ${
                      Math.abs(volume - 0.7) < 0.05
                        ? 'border-[#C1A0AC] bg-[#C1A0AC]/25 text-[#F0D9E4]'
                        : 'border-[#9A8B91]/30 text-[#9A8B91] hover:text-[#D1C5CC]'
                    }`}
                  >
                    70% (Chuẩn)
                  </button>
                  <button
                    onClick={() => onChangeVolume(1.0)}
                    className={`px-2 py-0.5 rounded border transition-colors cursor-pointer ${
                      volume >= 0.98
                        ? 'border-[#C1A0AC] bg-[#C1A0AC]/25 text-[#F0D9E4]'
                        : 'border-[#9A8B91]/30 text-[#9A8B91] hover:text-[#D1C5CC]'
                    }`}
                  >
                    100% (Tối đa)
                  </button>
                </div>
              </div>
            </div>

            {/* 3. Tự Thích Ứng Theo Vũ Trụ & 4. Hiệu Ứng Đĩa Than (Vinyl Crackle) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {/* Adaptive Navigation Toggle */}
              <button
                onClick={onToggleAdaptiveNav}
                className={`p-3 rounded-lg border text-xs text-left transition-all flex items-start gap-2.5 cursor-pointer ${
                  isAdaptiveNav
                    ? 'border-[#C1A0AC] bg-[#C1A0AC]/20 text-[#F0D9E4]'
                    : 'border-[#9A8B91]/30 bg-[#16131F]/50 text-[#9A8B91] hover:text-[#D1C5CC]'
                }`}
                title="Tự động đổi giai điệu nhẹ nhàng phù hợp với từng phân khu"
              >
                <Radio size={16} className={`mt-0.5 shrink-0 ${isAdaptiveNav ? 'text-[#C1A0AC]' : ''}`} />
                <div>
                  <div className="font-serif font-semibold flex items-center gap-2">
                    <span>Tự Thích Ứng Vũ Trụ</span>
                    <span className="text-[10px] px-1.5 py-0.2 rounded font-mono border border-current">
                      {isAdaptiveNav ? 'BẬT' : 'TẮT'}
                    </span>
                  </div>
                  <div className="text-[11px] font-lora opacity-80 mt-0.5">
                    Đổi giai điệu êm ái khi đổi phân khu ({currentSection})
                  </div>
                </div>
              </button>

              {/* Vinyl Crackle Effect Toggle with Intensity */}
              <div
                className={`p-3 rounded-lg border text-xs text-left transition-all flex flex-col justify-between ${
                  isVinylCrackle
                    ? 'border-[#C1A0AC] bg-[#C1A0AC]/20 text-[#F0D9E4]'
                    : 'border-[#9A8B91]/30 bg-[#16131F]/50 text-[#9A8B91]'
                }`}
              >
                <div className="flex items-center justify-between mb-1.5">
                  <div className="flex items-center gap-2">
                    <Sliders size={16} className={isVinylCrackle ? 'text-[#C1A0AC]' : ''} />
                    <span className="font-serif font-semibold">Hiệu Ứng Đĩa Than</span>
                  </div>
                  <button
                    onClick={onToggleVinylCrackle}
                    className="text-[10px] px-2 py-0.5 rounded font-mono border border-current hover:bg-[#C1A0AC]/20 cursor-pointer"
                  >
                    {isVinylCrackle ? 'ĐANG BẬT' : 'BẬT HIỆU ỨNG'}
                  </button>
                </div>
                <div className="text-[11px] font-lora opacity-80 mb-2">
                  Mô phỏng tiếng xước kim đĩa than cổ xưa (Web Audio API)
                </div>
                {isVinylCrackle && (
                  <div className="flex items-center gap-2 pt-1 border-t border-[#C1A0AC]/30">
                    <span className="text-[10px] font-mono">Độ xước:</span>
                    <input
                      type="range"
                      min="0.05"
                      max="1"
                      step="0.05"
                      value={crackleVolume}
                      onChange={(e) => onChangeCrackleVolume(parseFloat(e.target.value))}
                      className="w-full accent-[#C1A0AC] h-1 bg-[#110e19] rounded cursor-pointer"
                    />
                    <span className="text-[10px] font-mono w-8 text-right">
                      {Math.round(crackleVolume * 100)}%
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Complete Playlist Library Table */}
      <div className="mt-12 bg-[#16131F]/90 border border-[#9A8B91]/30 rounded-xl overflow-hidden shadow-xl">
        <div className="p-4 sm:p-6 border-b border-[#9A8B91]/25 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="font-playfair text-lg font-bold text-[#F0D9E4]">
              Danh Mục {tracks.length} Bản Nhạc Lưu Trữ
            </span>
            <span className="text-xs text-[#9A8B91] font-mono tabular-nums">
              ({isFiltered ? `${filteredTracks.length}/${tracks.length}` : tracks.length} tracks)
            </span>
          </div>
          <span className="text-xs text-[#C1A0AC] font-serif hidden sm:inline">
            Tự động phát tiếp khi kết thúc
          </span>
        </div>

        {/* Genre Filter & Search Toolbar */}
        <div className="px-4 sm:px-6 py-4 border-b border-[#9A8B91]/20 bg-[#110e19]/60 space-y-3">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            {/* Genre Segmented Filter Buttons */}
            <div
              role="group"
              aria-label="Bộ lọc thể loại nhạc"
              className="flex flex-wrap items-center gap-1.5"
            >
              <button
                type="button"
                onClick={() => setSelectedGenre('all')}
                aria-pressed={selectedGenre === 'all'}
                className={`px-3.5 py-2 rounded-lg text-xs font-serif tracking-wide transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C1A0AC] tabular-nums ${
                  selectedGenre === 'all'
                    ? 'bg-[#C1A0AC] text-[#16131F] font-semibold shadow-sm'
                    : 'bg-[#16131F]/80 border border-[#9A8B91]/25 text-[#D1C5CC] hover:text-[#F0D9E4] hover:border-[#C1A0AC]/50'
                }`}
              >
                Tất Cả ({genreCounts.all})
              </button>

              {TRACK_GENRES.map((genre) => {
                const isActive = selectedGenre === genre;
                return (
                  <button
                    key={genre}
                    type="button"
                    onClick={() => setSelectedGenre(genre)}
                    aria-pressed={isActive}
                    className={`px-3.5 py-2 rounded-lg text-xs font-serif tracking-wide transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C1A0AC] tabular-nums ${
                      isActive
                        ? 'bg-[#C1A0AC] text-[#16131F] font-semibold shadow-sm'
                        : 'bg-[#16131F]/80 border border-[#9A8B91]/25 text-[#D1C5CC] hover:text-[#F0D9E4] hover:border-[#C1A0AC]/50'
                    }`}
                  >
                    {genre} ({genreCounts[genre]})
                  </button>
                );
              })}
            </div>

            {/* Search Input */}
            <div className="relative w-full lg:w-72 shrink-0">
              <Search
                size={15}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#9A8B91] pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                aria-label="Tìm kiếm bài hát theo tên, nghệ sĩ hoặc thể loại"
                placeholder="Tìm tên bài hát, nghệ sĩ, chủ đề..."
                className="w-full pl-9 pr-9 py-2 rounded-lg bg-[#16131F] border border-[#9A8B91]/30 text-xs sm:text-sm text-[#F0D9E4] placeholder-[#9A8B91]/70 focus:outline-none focus:border-[#C1A0AC] focus:ring-1 focus:ring-[#C1A0AC] font-lora transition-colors"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Xóa tìm kiếm"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#9A8B91] hover:text-[#F0D9E4] cursor-pointer"
                >
                  <X size={14} />
                </button>
              )}
            </div>
          </div>

          {/* Active Genre / Filter Status Line */}
          {isFiltered && (
            <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs text-[#9A8B91]">
              <div className="font-lora italic">
                {selectedGenre !== 'all' ? (
                  <>
                    <span className="font-serif not-italic text-[#C1A0AC] font-medium">
                      {selectedGenre}
                    </span>
                    <span aria-hidden="true"> · </span>
                    <span>{TRACK_GENRE_DESCRIPTIONS[selectedGenre]}</span>
                    <span aria-hidden="true"> · </span>
                  </>
                ) : null}
                <span className="font-mono not-italic tabular-nums text-[#D1C5CC]">
                  Hiển thị {filteredTracks.length} / {tracks.length} bản nhạc
                </span>
              </div>
              <button
                type="button"
                onClick={handleResetFilters}
                className="text-xs font-serif text-[#C1A0AC] hover:text-[#F0D9E4] underline decoration-[#C1A0AC]/40 cursor-pointer whitespace-nowrap"
              >
                Xóa bộ lọc
              </button>
            </div>
          )}
        </div>

        <div className="divide-y divide-[#9A8B91]/15 max-h-96 overflow-y-auto">
          {filteredTracks.length === 0 ? (
            <div className="px-6 py-12 text-center space-y-3">
              <p className="font-serif text-sm text-[#D1C5CC]">
                Không tìm thấy bản nhạc phù hợp với bộ lọc hiện tại.
              </p>
              <button
                type="button"
                onClick={handleResetFilters}
                className="px-4 py-2 rounded-lg border border-[#C1A0AC]/50 text-xs font-serif text-[#F0D9E4] hover:bg-[#C1A0AC]/15 transition-colors cursor-pointer"
              >
                Hiển thị tất cả bản nhạc
              </button>
            </div>
          ) : (
            filteredTracks.map(({ track, originalIndex }) => {
              const isCurrent = originalIndex === currentTrackIndex;
              return (
                <div
                  key={track.id}
                  className={`flex items-center justify-between px-4 sm:px-6 transition-colors ${
                    isCurrent
                      ? 'bg-[#C1A0AC]/20 text-[#F0D9E4]'
                      : 'hover:bg-[#C1A0AC]/5 text-[#D1C5CC]'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => onSelectTrack(originalIndex)}
                    className="flex-1 flex items-center gap-4 min-w-0 py-3.5 text-left cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#C1A0AC] rounded"
                  >
                    <span className="font-mono text-xs text-[#9A8B91] w-6 shrink-0 tabular-nums">
                      {isCurrent && isPlaying ? (
                        <span className="text-[#F0D9E4] animate-pulse">▶</span>
                      ) : (
                        (originalIndex + 1).toString().padStart(2, '0')
                      )}
                    </span>

                    <div className="min-w-0">
                      <h4
                        className={`font-serif text-sm truncate ${
                          isCurrent ? 'font-bold text-[#F0D9E4]' : 'text-[#D1C5CC]'
                        }`}
                      >
                        {track.title}
                      </h4>
                      <p className="text-xs text-[#9A8B91] font-lora italic truncate">
                        <span>{track.artist}</span>
                        <span className="sm:hidden not-italic font-mono text-[11px]">
                          {' · '}
                          {track.moodTag}
                        </span>
                      </p>
                    </div>
                  </button>

                  <div className="flex items-center gap-4 shrink-0 pl-3">
                    <span className="text-[11px] font-mono text-[#9A8B91] hidden sm:inline">
                      {track.moodTag}
                    </span>
                    <a
                      href={track.youtubeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-2 text-[#9A8B91] hover:text-[#F0D9E4] rounded focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#C1A0AC]"
                      title="Mở trên YouTube"
                      aria-label={`Mở ${track.title} trên YouTube`}
                    >
                      <ExternalLink size={14} />
                    </a>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
