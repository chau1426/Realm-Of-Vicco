import React, { useState, useEffect } from 'react';
import { UniverseProfile, parseNarrativeBlocks } from '../utils/realmLogic';
import {
  VictorianCorner,
  VictorianDivider,
  WaxSealIcon,
  SkeletonKeyIcon,
  PortalGatewayIcon,
  CamelliaBlossomIcon,
} from './VictorianOrnaments';
import { X, ExternalLink, Play, Disc3, Check, Bookmark } from 'lucide-react';

interface PortalModalProps {
  universe: UniverseProfile | null;
  onClose: () => void;
  isBookmarked: boolean;
  onToggleBookmark: (universeId: string) => void;
  onPlayThemeSong: (youtubeId: string, title: string, artist: string) => void;
}

export const PortalModal: React.FC<PortalModalProps> = ({
  universe,
  onClose,
  isBookmarked,
  onToggleBookmark,
  onPlayThemeSong,
}) => {
  const [imageLoaded, setImageLoaded] = useState(true);
  const [showEmbeddedPlayer, setShowEmbeddedPlayer] = useState(false);

  useEffect(() => {
    setImageLoaded(true);
  }, [universe?.id]);

  if (!universe) return null;

  const isLynGarden = universe.category === 'lyn-tea-garden';
  const narrativeBlocks = parseNarrativeBlocks(universe.description);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/80 backdrop-blur-md overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-4xl my-8 bg-[#16131F] border border-[#C1A0AC]/40 rounded-xl shadow-[0_10px_50px_rgba(0,0,0,0.8)] overflow-hidden text-[#D1C5CC] max-h-[90vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Victorian Engraved Corners */}
        <VictorianCorner position="top-left" className="absolute top-2 left-2 z-20 text-[#C1A0AC] opacity-80" />
        <VictorianCorner position="top-right" className="absolute top-2 right-2 z-20 text-[#C1A0AC] opacity-80" />
        <VictorianCorner position="bottom-left" className="absolute bottom-2 left-2 z-20 text-[#C1A0AC] opacity-80" />
        <VictorianCorner position="bottom-right" className="absolute bottom-2 right-2 z-20 text-[#C1A0AC] opacity-80" />

        {/* Top Header Bar */}
        <div className="relative px-6 py-4 border-b border-[#C1A0AC]/25 flex items-center justify-between bg-[#16131F]/95">
          <div className="flex items-center gap-3">
            <PortalGatewayIcon size={16} className="text-[#C1A0AC] hover-portal-resonate" />
            <span className="text-xs uppercase tracking-widest text-[#C1A0AC] font-serif">
              Cánh Cổng Không Gian · {universe.categoryLabel}
            </span>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-full text-[#9A8B91] hover:text-[#F0D9E4] hover:bg-[#C1A0AC]/10 transition-colors cursor-pointer"
            aria-label="Đóng cánh cổng"
          >
            <X size={20} />
          </button>
        </div>

        {/* Scrollable Modal Content */}
        <div className="overflow-y-auto px-6 sm:px-10 py-6 space-y-8">
          {/* Main Grid: Portrait and Information */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
            {/* Square Portrait (16x16 / 1:1) with Victorian Frame */}
            <div className="md:col-span-5 flex flex-col items-center">
              <div className="relative w-full max-w-[280px] sm:max-w-[320px] aspect-square rounded-lg p-2.5 bg-gradient-to-b from-[#C1A0AC]/30 via-[#16131F] to-[#9A8B91]/30 shadow-2xl border border-[#C1A0AC]/50">
                <div className="relative w-full h-full rounded border border-[#C1A0AC]/30 overflow-hidden bg-[#16131F] flex items-center justify-center">
                  {universe.imageUrl && imageLoaded ? (
                    <img
                      src={universe.imageUrl}
                      alt={universe.name}
                      referrerPolicy="no-referrer"
                      onError={() => setImageLoaded(false)}
                      className="w-full h-full object-cover transition-transform duration-700 hover:scale-105"
                    />
                  ) : (
                    /* Elegant Victorian Fallback Frame */
                    <div
                      className={`w-full h-full flex flex-col items-center justify-center p-6 text-center relative ${
                        isLynGarden
                          ? 'bg-gradient-to-b from-[#1f1526] via-[#16131F] to-[#221627]'
                          : 'bg-gradient-to-b from-[#16131F] to-[#1c1827]'
                      }`}
                    >
                      {isLynGarden && (
                        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(217,139,160,0.18)_0%,transparent_70%)] pointer-events-none" />
                      )}
                      {isLynGarden ? (
                        <CamelliaBlossomIcon size={54} className="text-[#E6A4B6] mb-3 opacity-90" />
                      ) : (
                        <SkeletonKeyIcon size={48} className="text-[#C1A0AC] mb-3 opacity-80" />
                      )}
                      <h4 className="font-playfair text-sm font-semibold text-[#F0D9E4]">
                        {universe.name}
                      </h4>
                      <p className="text-[11px] font-lora italic text-[#9A8B91] mt-1.5">
                        Chân dung đang lưu giữ
                      </p>
                    </div>
                  )}

                  {/* Dark overlay vignette */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-black/20 pointer-events-none" />
                </div>
              </div>

              {/* Action Buttons below portrait */}
              <div className="w-full max-w-[320px] mt-4 flex flex-col gap-2.5">
                {/* Teleport Point Link with Portal Icon */}
                {universe.teleportUrl ? (
                  <a
                    href={universe.teleportUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group/teleport w-full py-3 px-4 rounded-lg bg-[#C1A0AC] hover:bg-[#F0D9E4] text-[#16131F] font-serif font-semibold text-sm tracking-wide text-center flex items-center justify-center gap-2 transition-all shadow-md hover:shadow-[0_0_20px_rgba(240,217,228,0.5)] cursor-pointer"
                  >
                    <PortalGatewayIcon
                      size={16}
                      color="#16131F"
                      className="group-hover/teleport:hover-portal-resonate transition-all"
                    />
                    <span>Điểm Dịch Chuyển</span>
                    <ExternalLink size={15} className="group-hover/teleport:translate-x-0.5 transition-transform" />
                  </a>
                ) : (
                  <button
                    type="button"
                    disabled
                    aria-disabled="true"
                    className="w-full py-3 px-4 rounded-lg bg-[#16131F]/80 border border-[#9A8B91]/35 text-[#9A8B91] font-serif font-medium text-sm tracking-wide text-center flex items-center justify-center gap-2 cursor-not-allowed opacity-80"
                  >
                    <PortalGatewayIcon size={16} color="#9A8B91" />
                    <span>Điểm Dịch Chuyển · Đang Cập Nhật</span>
                  </button>
                )}

                {/* Bookmark Seal Button */}
                <button
                  onClick={() => onToggleBookmark(universe.id)}
                  className={`w-full py-2.5 px-4 rounded-lg border text-xs font-serif tracking-wider uppercase flex items-center justify-center gap-2 transition-all cursor-pointer ${
                    isBookmarked
                      ? 'border-[#F0D9E4] bg-[#C1A0AC]/20 text-[#F0D9E4]'
                      : 'border-[#9A8B91]/40 text-[#D1C5CC] hover:border-[#C1A0AC] hover:text-[#F0D9E4]'
                  }`}
                >
                  <WaxSealIcon size={18} color={isBookmarked ? '#F0D9E4' : '#C1A0AC'} />
                  <span>{isBookmarked ? 'Đã Khắc Dấu Ghi Nhớ' : 'Khắc Dấu Ghi Nhớ'}</span>
                </button>
              </div>
            </div>

            {/* Universe Narrative Information */}
            <div className="md:col-span-7 flex flex-col">
              {/* Category label & Tags as clean unboxed text */}
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#C1A0AC] mb-3">
                <span className="uppercase tracking-widest font-serif">{universe.categoryLabel}</span>
                <span aria-hidden="true">·</span>
                <span className="text-[#9A8B91]">{universe.keyLabel || 'Khóa Cổng'}</span>
              </div>

              <h2 className="font-playfair text-2xl sm:text-3xl font-bold text-[#F0D9E4] tracking-wide mb-4">
                {universe.name}
              </h2>

              {/* Tags list as clean unboxed text with separators */}
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1.5 text-xs text-[#9A8B91] font-mono mb-6 pb-4 border-b border-[#C1A0AC]/20">
                {universe.tags.map((tag, idx) => (
                  <React.Fragment key={tag}>
                    <span className="hover:text-[#F0D9E4] transition-colors">{tag}</span>
                    {idx < universe.tags.length - 1 && <span className="opacity-40">·</span>}
                  </React.Fragment>
                ))}
              </div>

              {/* Theme Song Player Bar */}
              <div className="p-4 rounded-lg bg-[#16131F]/90 border border-[#C1A0AC]/30 mb-6 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full border border-[#C1A0AC] flex items-center justify-center text-[#C1A0AC] bg-[#16131F]">
                    <Disc3 size={20} className="animate-spin-slow" />
                  </div>
                  <div>
                    <span className="text-[11px] uppercase tracking-wider text-[#9A8B91] font-serif block">
                      Nhạc Chủ Đề (Theme Song)
                    </span>
                    <span className="text-xs font-serif text-[#F0D9E4]">
                      Giai điệu định mệnh của thế giới
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      onPlayThemeSong(universe.youtubeId, universe.name, universe.categoryLabel);
                    }}
                    className="px-3.5 py-1.5 rounded-md bg-[#C1A0AC]/20 hover:bg-[#C1A0AC] text-[#F0D9E4] hover:text-[#16131F] text-xs font-serif transition-colors flex items-center gap-1.5 cursor-pointer"
                  >
                    <Play size={13} fill="currentColor" />
                    <span>Phát Trong Phòng Nhạc</span>
                  </button>

                  <button
                    onClick={() => setShowEmbeddedPlayer(!showEmbeddedPlayer)}
                    className="px-3 py-1.5 rounded-md border border-[#9A8B91]/40 text-xs text-[#D1C5CC] hover:text-[#F0D9E4] transition-colors cursor-pointer"
                  >
                    {showEmbeddedPlayer ? 'Ẩn Trình Xem' : 'Xem Video'}
                  </button>
                </div>
              </div>

              {/* YouTube Embed Player (if toggled) */}
              {showEmbeddedPlayer && (
                <div className="relative aspect-video w-full rounded-lg overflow-hidden border border-[#C1A0AC]/40 mb-6 bg-black">
                  <iframe
                    src={`https://www.youtube-nocookie.com/embed/${universe.youtubeId}?autoplay=1`}
                    title="Theme Song Player"
                    className="w-full h-full"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                </div>
              )}

              {/* Introduction Story with Editorial Drop Caps, Epigraphs, Author Notices, and Poetic Stanzas */}
              <div className="prose prose-invert max-w-none text-sm text-[#D1C5CC] space-y-5 font-lora leading-relaxed">
                {narrativeBlocks.map((block, i) => {
                  if (block.type === 'divider') {
                    return <VictorianDivider key={i} className="w-36 max-w-full mx-auto my-5" />;
                  }

                  if (block.type === 'notice') {
                    return (
                      <div
                        key={i}
                        className={`p-3.5 sm:p-4 rounded-lg border ${
                          block.isWarning
                            ? 'bg-[#C1A0AC]/12 border-[#C1A0AC]/45 text-[#F0D9E4] font-serif text-center tracking-wide'
                            : 'bg-[#16131F]/80 border-[#9A8B91]/30 text-[#D1C5CC] italic'
                        }`}
                      >
                        <p className="whitespace-pre-line text-xs sm:text-sm leading-relaxed m-0">
                          {block.text}
                        </p>
                      </div>
                    );
                  }

                  if (block.type === 'epigraph') {
                    return (
                      <p
                        key={i}
                        className="text-center font-playfair italic text-[#F0D9E4] text-base sm:text-lg tracking-wide py-1"
                      >
                        {block.text}
                      </p>
                    );
                  }

                  if (block.type === 'poem') {
                    return (
                      <div
                        key={i}
                        className="p-4 sm:p-5 rounded-r-xl bg-[#16131F]/90 border-l-2 border-[#C1A0AC] shadow-[inset_0_0_20px_rgba(193,160,172,0.1)] my-4"
                      >
                        <p className="whitespace-pre-line font-serif italic text-[#F0D9E4] text-sm sm:text-base leading-relaxed tracking-wide">
                          {block.text}
                        </p>
                      </div>
                    );
                  }

                  return (
                    <p
                      key={i}
                      className={
                        block.dropCap
                          ? 'first-letter:text-4xl first-letter:font-playfair first-letter:font-bold first-letter:float-left first-letter:mr-2.5 first-letter:text-[#F0D9E4] first-letter:leading-none'
                          : ''
                      }
                    >
                      {block.text}
                    </p>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="px-6 py-3.5 border-t border-[#C1A0AC]/20 bg-[#16131F]/90 flex items-center justify-between text-xs text-[#9A8B91]">
          <span className="font-serif italic">Realm of Vicco — Kho Tàng Lưu Trữ Văn Học Gothic</span>
          <button
            onClick={onClose}
            className="hover:text-[#F0D9E4] transition-colors cursor-pointer"
          >
            Đóng cánh cổng [Esc]
          </button>
        </div>
      </div>
    </div>
  );
};
