import React, { useState, useEffect, useRef } from 'react';
import { Track, getNextTrackIndex } from '../utils/realmLogic';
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
  isAdaptiveNav: boolean;
  onToggleAdaptiveNav: () => void;
  isVinylCrackle: boolean;
  onToggleVinylCrackle: () => void;
  volume: number;
  onChangeVolume: (vol: number) => void;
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
  isAdaptiveNav,
  onToggleAdaptiveNav,
  isVinylCrackle,
  onToggleVinylCrackle,
  volume,
  onChangeVolume,
}) => {
  const [isLooping, setIsLooping] = useState(false);
  const [showVideoModal, setShowVideoModal] = useState(false);
  const currentTrack = tracks[currentTrackIndex] || tracks[0];

  return (
    <div id="music-room-section" className="relative py-16 sm:py-24 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto">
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

          {/* Optional inline video player iframe */}
          {showVideoModal && (
            <div className="relative aspect-video w-full rounded-lg overflow-hidden border border-[#C1A0AC]/40 bg-black">
              <iframe
                src={`https://www.youtube-nocookie.com/embed/${currentTrack.youtubeId}?autoplay=${isPlaying ? '1' : '0'}`}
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
              onClick={() => setIsLooping(!isLooping)}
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

          {/* Volume Slider & Atmospheric Features */}
          <div className="space-y-4 pt-4 border-t border-[#9A8B91]/25">
            {/* Volume Control */}
            <div className="flex items-center gap-3">
              <button
                onClick={() => onChangeVolume(volume > 0 ? 0 : 0.7)}
                className="text-[#9A8B91] hover:text-[#F0D9E4]"
                aria-label={volume > 0 ? 'Tắt tiếng' : 'Bật tiếng'}
              >
                {volume === 0 ? <VolumeX size={18} /> : <Volume2 size={18} />}
              </button>
              <input
                type="range"
                min="0"
                max="1"
                step="0.01"
                value={volume}
                onChange={(e) => onChangeVolume(parseFloat(e.target.value))}
                className="w-full accent-[#C1A0AC] bg-[#16131F] h-1.5 rounded-lg cursor-pointer"
                aria-label="Âm lượng bài hát"
              />
              <span className="text-xs font-mono text-[#9A8B91] w-10 text-right">
                {Math.round(volume * 100)}%
              </span>
            </div>

            {/* Two Special Atmospheric Toggles requested by user:
                1. Adaptive Navigation (Tự thích ứng theo vũ trụ)
                2. Vinyl Crackle (Hiệu ứng đĩa than xước kim cổ xưa) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              {/* Adaptive Navigation Toggle */}
              <button
                onClick={onToggleAdaptiveNav}
                className={`p-3 rounded-lg border text-xs text-left transition-all flex items-start gap-2.5 cursor-pointer ${
                  isAdaptiveNav
                    ? 'border-[#C1A0AC] bg-[#C1A0AC]/15 text-[#F0D9E4]'
                    : 'border-[#9A8B91]/30 bg-[#16131F]/50 text-[#9A8B91] hover:text-[#D1C5CC]'
                }`}
              >
                <Radio size={16} className={`mt-0.5 shrink-0 ${isAdaptiveNav ? 'text-[#C1A0AC]' : ''}`} />
                <div>
                  <div className="font-serif font-semibold">Tự thích ứng vũ trụ</div>
                  <div className="text-[11px] font-lora opacity-80 mt-0.5">
                    Giai điệu tự chuyển đổi êm ái khi đổi phân khu
                  </div>
                </div>
              </button>

              {/* Vinyl Crackle Effect Toggle */}
              <button
                onClick={onToggleVinylCrackle}
                className={`p-3 rounded-lg border text-xs text-left transition-all flex items-start gap-2.5 cursor-pointer ${
                  isVinylCrackle
                    ? 'border-[#C1A0AC] bg-[#C1A0AC]/15 text-[#F0D9E4]'
                    : 'border-[#9A8B91]/30 bg-[#16131F]/50 text-[#9A8B91] hover:text-[#D1C5CC]'
                }`}
              >
                <Sliders size={16} className={`mt-0.5 shrink-0 ${isVinylCrackle ? 'text-[#C1A0AC]' : ''}`} />
                <div>
                  <div className="font-serif font-semibold">Hiệu ứng đĩa than (Crackle)</div>
                  <div className="text-[11px] font-lora opacity-80 mt-0.5">
                    Mô phỏng tiếng xước kim đĩa than cổ xưa
                  </div>
                </div>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Complete 16-Song Playlist Library Table */}
      <div className="mt-12 bg-[#16131F]/90 border border-[#9A8B91]/30 rounded-xl overflow-hidden shadow-xl">
        <div className="p-4 sm:p-6 border-b border-[#9A8B91]/25 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="font-playfair text-lg font-bold text-[#F0D9E4]">
              Danh Mục 16 Bản Nhạc Lưu Trữ
            </span>
            <span className="text-xs text-[#9A8B91] font-mono">({tracks.length} tracks)</span>
          </div>
          <span className="text-xs text-[#C1A0AC] font-serif hidden sm:inline">
            Tự động phát tiếp khi kết thúc
          </span>
        </div>

        <div className="divide-y divide-[#9A8B91]/15 max-h-96 overflow-y-auto">
          {tracks.map((track, idx) => {
            const isCurrent = idx === currentTrackIndex;
            return (
              <div
                key={track.id}
                onClick={() => onSelectTrack(idx)}
                className={`flex items-center justify-between px-4 sm:px-6 py-3.5 transition-colors cursor-pointer ${
                  isCurrent
                    ? 'bg-[#C1A0AC]/20 text-[#F0D9E4]'
                    : 'hover:bg-[#C1A0AC]/5 text-[#D1C5CC]'
                }`}
              >
                <div className="flex items-center gap-4 min-w-0">
                  <span className="font-mono text-xs text-[#9A8B91] w-6 shrink-0">
                    {isCurrent && isPlaying ? (
                      <span className="text-[#F0D9E4] animate-pulse">▶</span>
                    ) : (
                      (idx + 1).toString().padStart(2, '0')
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
                      {track.artist}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-4 shrink-0">
                  <span className="text-[11px] font-mono text-[#9A8B91] hidden sm:inline">
                    {track.moodTag}
                  </span>
                  <a
                    href={track.youtubeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    className="p-1.5 text-[#9A8B91] hover:text-[#F0D9E4]"
                    title="Mở trên YouTube"
                  >
                    <ExternalLink size={14} />
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
