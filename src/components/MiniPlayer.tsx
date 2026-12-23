import React, { useState } from 'react';
import { Track, calcAudioProgressPercent, formatAudioTime } from '../utils/realmLogic';
import { Play, Pause, SkipForward, Disc3, Volume2, VolumeX, Maximize2 } from 'lucide-react';

interface MiniPlayerProps {
  track: Track;
  isPlaying: boolean;
  onTogglePlay: () => void;
  onNextTrack: () => void;
  onOpenMusicRoom: () => void;
  volume: number;
  onChangeVolume: (val: number) => void;
  currentTime?: number;
  duration?: number;
}

export const MiniPlayer: React.FC<MiniPlayerProps> = ({
  track,
  isPlaying,
  onTogglePlay,
  onNextTrack,
  onOpenMusicRoom,
  volume,
  onChangeVolume,
  currentTime = 0,
  duration = 200,
}) => {
  const [showVolumePopup, setShowVolumePopup] = useState(false);
  const progressPercent = calcAudioProgressPercent(currentTime, duration);

  return (
    <div className="fixed bottom-4 left-4 z-40 max-w-xs w-[calc(100vw-2rem)] sm:w-80 backdrop-blur-xl bg-[#16131F]/95 border border-[#C1A0AC]/40 rounded-xl p-3 shadow-[0_8px_32px_rgba(0,0,0,0.8)] transition-all overflow-hidden group/mini">
      {/* Micro Progress Bar across bottom */}
      <div className="absolute bottom-0 left-0 right-0 h-1 bg-[#16131F]/60">
        <div
          className="h-full bg-gradient-to-r from-[#9A8B91] via-[#C1A0AC] to-[#F0D9E4] transition-all duration-200"
          style={{ width: `${progressPercent}%` }}
        />
      </div>
      <div className="flex items-center justify-between gap-3">
        {/* Disc Icon / Spin */}
        <button
          onClick={onOpenMusicRoom}
          className="group relative w-10 h-10 rounded-full border border-[#C1A0AC]/50 bg-[#16131F] flex items-center justify-center shrink-0 cursor-pointer overflow-hidden"
          title="Mở Thính Phòng Nhạc"
          aria-label="Mở Thính Phòng Nhạc"
        >
          <Disc3
            size={22}
            className={`text-[#C1A0AC] group-hover:text-[#F0D9E4] transition-colors ${
              isPlaying ? 'animate-spin-slow' : ''
            }`}
          />
        </button>

        {/* Track Title & Artist */}
        <div
          onClick={onOpenMusicRoom}
          className="min-w-0 flex-1 cursor-pointer"
          title="Nhấp để mở toàn bộ Thính Phòng Nhạc"
        >
          <h5 className="font-serif text-xs font-semibold text-[#F0D9E4] truncate">
            {track.title}
          </h5>
          <div className="flex items-center gap-1.5 text-[10px] text-[#9A8B91] font-mono min-w-0">
            <span className="font-lora italic truncate min-w-0">{track.artist}</span>
            <span className="shrink-0">·</span>
            <span className="whitespace-nowrap shrink-0 tabular-nums">
              {formatAudioTime(currentTime)} / {formatAudioTime(duration)}
            </span>
          </div>
        </div>

        {/* Quick Audio Controls */}
        <div className="flex items-center gap-1.5 shrink-0">
          {/* Volume Mini Toggle */}
          <div className="relative">
            <button
              onClick={() => setShowVolumePopup(!showVolumePopup)}
              className="p-1.5 text-[#9A8B91] hover:text-[#F0D9E4] cursor-pointer"
              title="Âm lượng"
              aria-label="Điều chỉnh âm lượng"
            >
              {volume === 0 ? <VolumeX size={15} /> : <Volume2 size={15} />}
            </button>

            {showVolumePopup && (
              <div className="absolute bottom-9 right-0 p-2.5 rounded-lg bg-[#16131F] border border-[#C1A0AC]/40 shadow-xl w-32 flex flex-col gap-1.5 z-50">
                <span className="text-[10px] text-[#9A8B91] font-serif uppercase tracking-wider">
                  Âm lượng ({Math.round(volume * 100)}%)
                </span>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.05"
                  value={volume}
                  onChange={(e) => onChangeVolume(parseFloat(e.target.value))}
                  className="w-full accent-[#C1A0AC] h-1 bg-[#231e30] rounded cursor-pointer"
                />
              </div>
            )}
          </div>

          {/* Play/Pause */}
          <button
            onClick={onTogglePlay}
            className="w-8 h-8 rounded-full bg-[#C1A0AC] hover:bg-[#F0D9E4] text-[#16131F] flex items-center justify-center transition-transform hover:scale-105 cursor-pointer shadow-sm"
            aria-label={isPlaying ? 'Tạm dừng nhạc nền' : 'Bật nhạc nền'}
          >
            {isPlaying ? <Pause size={14} fill="#16131F" /> : <Play size={14} fill="#16131F" className="ml-0.5" />}
          </button>

          {/* Next Track */}
          <button
            onClick={onNextTrack}
            className="p-1.5 text-[#9A8B91] hover:text-[#F0D9E4] cursor-pointer"
            title="Bài tiếp theo"
            aria-label="Bài kế tiếp"
          >
            <SkipForward size={16} />
          </button>

          {/* Expand to Music Room */}
          <button
            onClick={onOpenMusicRoom}
            className="p-1.5 text-[#9A8B91] hover:text-[#C1A0AC] cursor-pointer"
            title="Mở rộng Phòng Nhạc"
            aria-label="Mở rộng"
          >
            <Maximize2 size={14} />
          </button>
        </div>
      </div>
    </div>
  );
};
