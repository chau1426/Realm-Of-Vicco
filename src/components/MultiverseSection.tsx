import React, { useState } from 'react';
import {
  UniverseProfile,
  UniverseCategory,
  filterUniverses,
  formatUniverseExcerpt,
} from '../utils/realmLogic';
import { LYN_TEA_GARDEN_META } from '../data/universeData';
import {
  VictorianCorner,
  VictorianDivider,
  WaxSealIcon,
  SkeletonKeyIcon,
  PortalGatewayIcon,
  CamelliaBlossomIcon,
} from './VictorianOrnaments';
import { Search, X, Sparkles, Compass } from 'lucide-react';

interface MultiverseSectionProps {
  universes: UniverseProfile[];
  onSelectUniverse: (universe: UniverseProfile) => void;
  bookmarkedIds: string[];
  recentlyVisitedIds: string[];
}

export const MultiverseSection: React.FC<MultiverseSectionProps> = ({
  universes,
  onSelectUniverse,
  bookmarkedIds,
  recentlyVisitedIds,
}) => {
  const [activeCategory, setActiveCategory] = useState<'all' | UniverseCategory>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const [failedImageIds, setFailedImageIds] = useState<Record<string, boolean>>({});

  // Map recently visited IDs to universe profiles
  const recentUniverses = recentlyVisitedIds
    .map((id) => universes.find((u) => u.id === id))
    .filter((u): u is UniverseProfile => Boolean(u));

  // Extract all unique tags
  const allTags = Array.from(
    new Set(universes.flatMap((u) => u.tags))
  );

  const filteredUniverses = filterUniverses(
    universes,
    searchQuery,
    selectedTag,
    activeCategory
  );

  const primaryFilteredUniverses = filteredUniverses.filter(
    (u) => u.category !== 'lyn-tea-garden'
  );
  const lynGardenFilteredUniverses = filteredUniverses.filter(
    (u) => u.category === 'lyn-tea-garden'
  );
  const lynGardenTotalCount = universes.filter(
    (u) => u.category === 'lyn-tea-garden'
  ).length;

  return (
    <section id="multiverse-section" className="relative py-16 sm:py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      {/* Section Header */}
      <div className="text-center max-w-3xl mx-auto mb-12">
        <div className="inline-flex items-center gap-2 px-3 py-1 text-xs uppercase tracking-widest text-[#C1A0AC] border-b border-[#C1A0AC]/30 mb-3">
          <Compass size={14} className="hover-portal-resonate" />
          <span>Biên Niên Sử Không Gian</span>
        </div>
        <h2 className="font-playfair text-3xl sm:text-5xl font-bold text-[#F0D9E4] tracking-tight mb-4">
          ĐA VŨ TRỤ
        </h2>
        <p className="font-lora text-sm sm:text-base text-[#9A8B91] italic max-w-xl mx-auto">
          Mỗi cánh cổng lưu trữ một thế giới riêng biệt được dệt nên từ bóng tối, dục vọng và ánh sáng hoài niệm.
        </p>
        <VictorianDivider className="w-48 max-w-full my-6" />
      </div>

      {/* Phân Khu: VŨ TRỤ VỪA MỞ (RECENTLY VISITED) */}
      <div className="mb-14 p-6 sm:p-8 rounded-2xl bg-[#16131F]/90 border border-[#C1A0AC]/30 shadow-xl relative overflow-hidden backdrop-blur-sm">
        <VictorianCorner position="top-left" className="absolute top-2 left-2 text-[#C1A0AC] opacity-50" />
        <VictorianCorner position="top-right" className="absolute top-2 right-2 text-[#C1A0AC] opacity-50" />

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6 pb-3 border-b border-[#9A8B91]/20">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-full border border-[#C1A0AC]/50 flex items-center justify-center text-[#C1A0AC] bg-[#16131F]">
              <Sparkles size={14} />
            </div>
            <div>
              <h3 className="font-playfair text-lg sm:text-xl font-bold text-[#F0D9E4] flex items-center gap-2">
                <span>Vũ Trụ Vừa Mở</span>
                <span className="text-xs font-mono font-normal text-[#9A8B91] tracking-normal">
                  ({recentUniverses.length}/5)
                </span>
              </h3>
              <p className="text-xs text-[#9A8B91] font-lora italic">
                Lưu giữ 5 cánh cổng không gian bạn đã mở gần đây nhất để truy cập nhanh
              </p>
            </div>
          </div>
          <span className="text-[11px] font-mono text-[#C1A0AC] uppercase tracking-wider hidden sm:block">
            Recently Visited Archive
          </span>
        </div>

        {recentUniverses.length === 0 ? (
          <div className="text-center py-6 px-4 rounded-xl border border-dashed border-[#9A8B91]/25 bg-[#16131F]/40">
            <SkeletonKeyIcon size={26} className="mx-auto text-[#9A8B91] mb-2 opacity-50" />
            <p className="font-serif text-sm text-[#F0D9E4]/80 mb-1">
              Chưa có cánh cổng nào được lưu lại trong ký ức gần đây
            </p>
            <p className="text-xs text-[#9A8B91] font-lora italic">
              Hãy nhấp vào bất kỳ vũ trụ nào bên dưới để mở cánh cổng và tự động lưu dấu hành trình tại đây.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
            {recentUniverses.map((univ) => {
              const isBookmarked = bookmarkedIds.includes(univ.id);
              return (
                <div
                  key={`recent-${univ.id}`}
                  onClick={() => onSelectUniverse(univ)}
                  className="group relative p-3.5 rounded-xl bg-[#16131F] border border-[#9A8B91]/30 hover:border-[#C1A0AC] hover:shadow-[0_4px_20px_rgba(193,160,172,0.25)] transition-all cursor-pointer flex flex-col justify-between"
                >
                  <div>
                    {/* Thumbnail portrait */}
                    <div className="relative aspect-square w-full rounded-lg overflow-hidden border border-[#C1A0AC]/30 mb-2.5 bg-[#110e19]">
                      {univ.imageUrl && !failedImageIds[`recent-${univ.id}`] ? (
                        <img
                          src={univ.imageUrl}
                          alt={univ.name}
                          referrerPolicy="no-referrer"
                          onError={() =>
                            setFailedImageIds((prev) => ({ ...prev, [`recent-${univ.id}`]: true }))
                          }
                          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                      ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center p-2 text-center bg-gradient-to-b from-[#16131F] to-[#1f1626]">
                          {univ.category === 'lyn-tea-garden' ? (
                            <CamelliaBlossomIcon size={28} className="text-[#D98BA0] opacity-85" />
                          ) : (
                            <SkeletonKeyIcon size={24} className="text-[#C1A0AC] opacity-75" />
                          )}
                        </div>
                      )}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent pointer-events-none" />
                      {isBookmarked && (
                        <div className="absolute top-1.5 right-1.5 p-1 rounded-full bg-[#16131F]/80 border border-[#F0D9E4]">
                          <WaxSealIcon size={10} color="#F0D9E4" />
                        </div>
                      )}
                    </div>

                    <span className="text-[10px] uppercase tracking-wider text-[#C1A0AC] font-serif block truncate mb-1">
                      {univ.categoryLabel}
                    </span>

                    <h4 className="font-playfair text-xs font-semibold text-[#F0D9E4] group-hover:text-white transition-colors line-clamp-2 mb-1.5 leading-snug">
                      {univ.name}
                    </h4>
                  </div>

                  <div className="pt-2 border-t border-[#9A8B91]/15 flex items-center justify-between text-[10px] text-[#C1A0AC]">
                    <span className="font-serif flex items-center gap-1 group-hover:text-[#F0D9E4]">
                      <PortalGatewayIcon size={11} className="group-hover:hover-portal-resonate transition-all" />
                      <span>Vào lại cổng</span>
                    </span>
                    <span className="group-hover:translate-x-0.5 transition-transform">→</span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Classification & Filtering Controls */}
      <div className="space-y-6 mb-12">
        {/* Category Tabs (Segmented Control) */}
        <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3 p-1.5 rounded-xl bg-[#16131F]/90 border border-[#9A8B91]/30 max-w-3xl mx-auto">
          <button
            onClick={() => setActiveCategory('all')}
            className={`px-4 sm:px-5 py-2 rounded-lg text-xs sm:text-sm font-serif tracking-wider uppercase transition-all cursor-pointer whitespace-nowrap shrink-0 ${
              activeCategory === 'all'
                ? 'bg-[#C1A0AC] text-[#16131F] font-semibold shadow-md'
                : 'text-[#D1C5CC] hover:text-[#F0D9E4]'
            }`}
          >
            Tất Cả ({universes.length})
          </button>

          <button
            onClick={() => setActiveCategory('exclusive')}
            className={`px-4 sm:px-5 py-2 rounded-lg text-xs sm:text-sm font-serif tracking-wider uppercase transition-all cursor-pointer whitespace-nowrap shrink-0 ${
              activeCategory === 'exclusive'
                ? 'bg-[#C1A0AC] text-[#16131F] font-semibold shadow-md'
                : 'text-[#D1C5CC] hover:text-[#F0D9E4]'
            }`}
          >
            Vũ Trụ Độc Quyền ({universes.filter((u) => u.category === 'exclusive').length})
          </button>

          <button
            onClick={() => setActiveCategory('derivative')}
            className={`px-4 sm:px-5 py-2 rounded-lg text-xs sm:text-sm font-serif tracking-wider uppercase transition-all cursor-pointer whitespace-nowrap shrink-0 ${
              activeCategory === 'derivative'
                ? 'bg-[#C1A0AC] text-[#16131F] font-semibold shadow-md'
                : 'text-[#D1C5CC] hover:text-[#F0D9E4]'
            }`}
          >
            Vũ Trụ Phái Sinh ({universes.filter((u) => u.category === 'derivative').length})
          </button>

          <button
            onClick={() => setActiveCategory('lyn-tea-garden')}
            className={`px-4 sm:px-5 py-2 rounded-lg text-xs sm:text-sm font-serif tracking-wider uppercase transition-all cursor-pointer whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 ${
              activeCategory === 'lyn-tea-garden'
                ? 'bg-[#D98BA0] text-[#16131F] font-semibold shadow-md'
                : 'text-[#E8C5D0] hover:text-[#F0D9E4]'
            }`}
          >
            <CamelliaBlossomIcon
              size={14}
              color={activeCategory === 'lyn-tea-garden' ? '#16131F' : '#D98BA0'}
            />
            <span>{LYN_TEA_GARDEN_META.label} ({lynGardenTotalCount})</span>
          </button>
        </div>

        {/* Search Bar with Gothic Input */}
        <div className="relative max-w-xl mx-auto">
          <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#9A8B91]" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Tìm kiếm theo tên vũ trụ, cốt truyện hoặc từ khóa..."
            className="w-full pl-11 pr-10 py-3 rounded-lg bg-[#16131F]/80 border border-[#9A8B91]/30 text-sm text-[#F0D9E4] placeholder-[#9A8B91]/70 focus:outline-none focus:border-[#C1A0AC] focus:ring-1 focus:ring-[#C1A0AC] font-lora transition-all"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[#9A8B91] hover:text-[#F0D9E4]"
            >
              <X size={16} />
            </button>
          )}
        </div>

        {/* Interactive Tags Filter Bar */}
        <div className="max-w-4xl mx-auto">
          <div className="text-center text-xs text-[#9A8B91] mb-2 font-serif uppercase tracking-wider">
            Lọc theo phân loại chủ đề (Tags)
          </div>
          <div className="flex flex-wrap items-center justify-center gap-1.5 sm:gap-2">
            <button
              onClick={() => setSelectedTag(null)}
              className={`px-3 py-1 rounded-full text-xs font-mono transition-all cursor-pointer ${
                selectedTag === null
                  ? 'border border-[#C1A0AC] bg-[#C1A0AC]/25 text-[#F0D9E4]'
                  : 'border border-[#9A8B91]/30 text-[#9A8B91] hover:text-[#D1C5CC] hover:border-[#9A8B91]'
              }`}
            >
              #TấtCả
            </button>
            {allTags.map((tag) => {
              const isSelected = selectedTag === tag;
              return (
                <button
                  key={tag}
                  onClick={() => setSelectedTag(isSelected ? null : tag)}
                  className={`px-3 py-1 rounded-full text-xs font-mono transition-all cursor-pointer ${
                    isSelected
                      ? 'border border-[#C1A0AC] bg-[#C1A0AC]/25 text-[#F0D9E4]'
                      : 'border border-[#9A8B91]/30 text-[#9A8B91] hover:text-[#D1C5CC] hover:border-[#9A8B91]'
                  }`}
                >
                  {tag}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Active Universe Profiles Showcase Cards */}
      {(() => {
        const renderUniverseCard = (universe: UniverseProfile) => {
          const isBookmarked = bookmarkedIds.includes(universe.id);
          const isLynGarden = universe.category === 'lyn-tea-garden';
          const cleanExcerpt = formatUniverseExcerpt(universe.description);

          return (
            <div
              key={universe.id}
              role="button"
              tabIndex={0}
              aria-label={`Mở hồ sơ ${universe.name}`}
              onClick={() => onSelectUniverse(universe)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onSelectUniverse(universe);
                }
              }}
              className={`group relative rounded-xl bg-[#16131F]/90 border transition-all duration-500 overflow-hidden shadow-xl cursor-pointer flex flex-col justify-between focus:outline-none focus:ring-2 focus:ring-[#C1A0AC] ${
                isLynGarden
                  ? 'border-[#D98BA0]/35 hover:border-[#E8A5B8] hover:shadow-[0_8px_32px_rgba(217,139,160,0.24)]'
                  : 'border-[#9A8B91]/35 hover:border-[#C1A0AC] hover:shadow-[0_8px_32px_rgba(193,160,172,0.22)]'
              }`}
            >
              {/* Victorian Corner Embellishments */}
              <VictorianCorner
                position="top-left"
                color={isLynGarden ? '#D98BA0' : '#C1A0AC'}
                className="absolute top-2 left-2 z-20 opacity-40 group-hover:opacity-95 transition-opacity"
              />
              <VictorianCorner
                position="top-right"
                color={isLynGarden ? '#D98BA0' : '#C1A0AC'}
                className="absolute top-2 right-2 z-20 opacity-40 group-hover:opacity-95 transition-opacity"
              />
              <VictorianCorner
                position="bottom-left"
                color={isLynGarden ? '#D98BA0' : '#C1A0AC'}
                className="absolute bottom-2 left-2 z-20 opacity-40 group-hover:opacity-95 transition-opacity"
              />
              <VictorianCorner
                position="bottom-right"
                color={isLynGarden ? '#D98BA0' : '#C1A0AC'}
                className="absolute bottom-2 right-2 z-20 opacity-40 group-hover:opacity-95 transition-opacity"
              />

              <div>
                {/* Card Portrait Header (1:1 / Square aspect) */}
                <div className="relative aspect-square w-full overflow-hidden bg-[#16131F] p-4">
                  <div
                    className={`relative w-full h-full rounded-lg overflow-hidden border ${
                      isLynGarden
                        ? 'border-[#D98BA0]/35 bg-gradient-to-b from-[#1e1524] via-[#16131F] to-[#211525]'
                        : 'border-[#C1A0AC]/30 bg-gradient-to-b from-[#16131F] to-[#1c1827]'
                    }`}
                  >
                    {universe.imageUrl && !failedImageIds[universe.id] ? (
                      <img
                        src={universe.imageUrl}
                        alt={universe.name}
                        referrerPolicy="no-referrer"
                        onError={() =>
                          setFailedImageIds((prev) => ({ ...prev, [universe.id]: true }))
                        }
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                      />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center relative">
                        {isLynGarden && (
                          <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(217,139,160,0.16)_0%,transparent_70%)] pointer-events-none" />
                        )}
                        <div
                          className={`w-16 h-16 rounded-full border flex items-center justify-center mb-3 transition-transform duration-500 group-hover:scale-105 ${
                            isLynGarden
                              ? 'border-[#D98BA0]/45 bg-[#16131F]/80 text-[#E6A4B6] shadow-[0_0_24px_rgba(217,139,160,0.2)]'
                              : 'border-[#C1A0AC]/40 bg-[#16131F]/80 text-[#C1A0AC]'
                          }`}
                        >
                          {isLynGarden ? (
                            <CamelliaBlossomIcon size={34} />
                          ) : (
                            <SkeletonKeyIcon size={34} />
                          )}
                        </div>
                        <span className="font-playfair text-sm font-semibold text-[#F0D9E4]/95 line-clamp-2 max-w-[85%]">
                          {universe.name}
                        </span>
                        <span className="mt-1.5 text-[11px] font-lora italic text-[#9A8B91]">
                          Chân dung đang lưu giữ
                        </span>
                      </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-[#16131F] via-[#16131F]/30 to-transparent pointer-events-none" />

                    {/* Bookmark wax seal badge if remembered */}
                    {isBookmarked && (
                      <div className="absolute top-3 right-3 z-10 flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#16131F]/90 border border-[#F0D9E4] text-[10px] text-[#F0D9E4] font-serif shadow-lg">
                        <WaxSealIcon size={12} color="#F0D9E4" />
                        <span>Đã Khắc Dấu</span>
                      </div>
                    )}

                    {/* Portal Key badge with subtle shudder and color shift */}
                    <div className="absolute bottom-3 left-3 z-10 text-[11px] font-serif text-[#F0D9E4] tracking-wide flex items-center gap-1.5 drop-shadow-md">
                      <PortalGatewayIcon
                        size={14}
                        className={`${
                          isLynGarden ? 'text-[#D98BA0]' : 'text-[#C1A0AC]'
                        } group-hover:hover-portal-resonate group-hover:text-[#F0D9E4] transition-all`}
                      />
                      <span>{universe.keyLabel || 'Cánh Cổng'}</span>
                    </div>
                  </div>
                </div>

                {/* Body Content */}
                <div className="p-6">
                  {/* Category Label as clean unboxed text */}
                  <div
                    className={`text-xs uppercase tracking-widest font-serif mb-2 flex items-center gap-2 min-w-0 ${
                      isLynGarden ? 'text-[#D98BA0]' : 'text-[#C1A0AC]'
                    }`}
                  >
                    <span className="shrink-0">{universe.categoryLabel}</span>
                    <span className="text-[#9A8B91] shrink-0">•</span>
                    <span className="text-[#9A8B91] capitalize truncate">
                      {universe.tags[0]?.replace('#', '')}
                    </span>
                  </div>

                  <h3 className="font-playfair text-xl font-bold text-[#F0D9E4] group-hover:text-white transition-colors line-clamp-2 mb-3">
                    {universe.name}
                  </h3>

                  {/* Excerpt */}
                  <p className="font-lora text-xs sm:text-sm text-[#9A8B91] line-clamp-3 leading-relaxed mb-4">
                    {cleanExcerpt}
                  </p>

                  {/* Clean unboxed tags with typographic separators */}
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-[#9A8B91]/80 font-mono">
                    {universe.tags.slice(0, 4).map((tag, idx) => (
                      <React.Fragment key={tag}>
                        <span>{tag}</span>
                        {idx < Math.min(universe.tags.length, 4) - 1 && (
                          <span className="opacity-40">·</span>
                        )}
                      </React.Fragment>
                    ))}
                    {universe.tags.length > 4 && (
                      <span className="text-[#C1A0AC] font-serif">+{universe.tags.length - 4}</span>
                    )}
                  </div>
                </div>
              </div>

              {/* Card Action Footer with Portal Gateway Icon (Rung nhẹ & Chuyển màu tinh tế) */}
              <div className="px-6 py-4 border-t border-[#9A8B91]/25 flex items-center justify-between bg-[#16131F]/95">
                <span
                  className={`text-xs font-serif flex items-center gap-2 group-hover:text-[#F0D9E4] transition-colors ${
                    isLynGarden ? 'text-[#D98BA0]' : 'text-[#C1A0AC]'
                  }`}
                >
                  <PortalGatewayIcon
                    size={16}
                    className="group-hover:hover-portal-resonate group-hover:drop-shadow-[0_0_8px_rgba(240,217,228,0.7)] transition-all"
                  />
                  <span>Mở Cánh Cổng Chi Tiết</span>
                  <span className="group-hover:translate-x-1 transition-transform">→</span>
                </span>

                <span className="text-[11px] font-mono text-[#9A8B91]">
                  Theme: {universe.youtubeId ? 'YouTube' : 'N/A'}
                </span>
              </div>
            </div>
          );
        };

        const showLynGardenSection =
          activeCategory === 'lyn-tea-garden' ||
          (activeCategory === 'all' && lynGardenFilteredUniverses.length > 0);

        if (filteredUniverses.length === 0 && activeCategory !== 'lyn-tea-garden') {
          return (
            <div className="text-center py-16 px-4 rounded-xl border border-dashed border-[#9A8B91]/30 max-w-lg mx-auto bg-[#16131F]/60 mb-16">
              <SkeletonKeyIcon size={36} className="mx-auto text-[#9A8B91] mb-3 opacity-60" />
              <p className="font-serif text-[#F0D9E4] text-base mb-1">
                Không tìm thấy cánh cổng tương ứng
              </p>
              <p className="text-xs text-[#9A8B91] font-lora italic mb-4">
                Hãy thử tìm kiếm với từ khóa khác hoặc bỏ chọn bộ lọc tags.
              </p>
              <button
                onClick={() => {
                  setSearchQuery('');
                  setSelectedTag(null);
                  setActiveCategory('all');
                }}
                className="px-4 py-1.5 rounded-lg border border-[#C1A0AC] text-xs font-serif text-[#F0D9E4] hover:bg-[#C1A0AC] hover:text-[#16131F] transition-all cursor-pointer"
              >
                Đặt lại bộ lọc
              </button>
            </div>
          );
        }

        return (
          <>
            {/* Primary Vicco Multiverse Grid (Exclusive & Derivative) */}
            {primaryFilteredUniverses.length > 0 && (
              <div
                className={`grid grid-cols-1 gap-8 ${showLynGardenSection ? 'mb-20' : ''} ${
                  primaryFilteredUniverses.length === 2 || primaryFilteredUniverses.length === 4
                    ? 'md:grid-cols-2 max-w-5xl mx-auto'
                    : 'lg:grid-cols-3'
                }`}
              >
                {primaryFilteredUniverses.map(renderUniverseCard)}
              </div>
            )}

            {/* DEDICATED PHÂN KHU: GÓC VƯỜN TRÀ CỦA LYN */}
            {showLynGardenSection && (
              <div
                id="lyn-tea-garden-section"
                className="relative p-6 sm:p-10 rounded-2xl bg-[#16131F]/88 border border-[#D98BA0]/35 shadow-2xl overflow-hidden backdrop-blur-sm scroll-mt-24"
              >
                {/* Soft crimson-blush camellia ember glow */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 top-0 h-56 bg-[radial-gradient(ellipse_at_top,rgba(217,139,160,0.14)_0%,rgba(193,160,172,0.04)_45%,transparent_75%)]"
                />

                <VictorianCorner
                  position="top-left"
                  color="#D98BA0"
                  className="absolute top-2.5 left-2.5 opacity-65"
                />
                <VictorianCorner
                  position="top-right"
                  color="#D98BA0"
                  className="absolute top-2.5 right-2.5 opacity-65"
                />
                <VictorianCorner
                  position="bottom-left"
                  color="#D98BA0"
                  className="absolute bottom-2.5 left-2.5 opacity-45"
                />
                <VictorianCorner
                  position="bottom-right"
                  color="#D98BA0"
                  className="absolute bottom-2.5 right-2.5 opacity-45"
                />

                {/* Phân khu Editorial Header & Dedication */}
                <div className="relative text-center max-w-3xl mx-auto mb-10">
                  <div className="inline-flex items-center gap-2 px-3 py-1 text-xs uppercase tracking-widest text-[#E6A4B6] border-b border-[#D98BA0]/35 mb-3">
                    <CamelliaBlossomIcon size={15} color="#E6A4B6" />
                    <span>Phân Khu Đặc Biệt · Vườn Hoa Trà</span>
                  </div>

                  <h3 className="font-playfair text-2xl sm:text-4xl font-bold text-[#F0D9E4] tracking-tight mb-5">
                    {LYN_TEA_GARDEN_META.title}
                  </h3>

                  <div className="max-w-2xl mx-auto px-4 sm:px-6 py-4 rounded-xl bg-[#1b1423]/75 border border-[#D98BA0]/25 space-y-2.5">
                    <p className="font-lora text-sm sm:text-base text-[#E6D6DE] leading-relaxed italic">
                      {LYN_TEA_GARDEN_META.introParagraphs[0]}
                    </p>
                    <p className="font-serif text-xs sm:text-sm text-[#E6A4B6] tracking-wide">
                      {LYN_TEA_GARDEN_META.introParagraphs[1]}
                    </p>
                  </div>

                  <VictorianDivider className="w-44 max-w-full mx-auto my-6" />
                </div>

                {/* Lyn's Tea Garden Profiles Grid */}
                {lynGardenFilteredUniverses.length === 0 ? (
                  <div className="relative text-center py-12 px-4 rounded-xl border border-dashed border-[#D98BA0]/30 max-w-lg mx-auto bg-[#16131F]/60">
                    <CamelliaBlossomIcon
                      size={34}
                      className="mx-auto text-[#D98BA0] mb-3 opacity-70"
                    />
                    <p className="font-serif text-[#F0D9E4] text-base mb-1">
                      Không tìm thấy hồ sơ tương ứng trong Góc Vườn Trà Của Lyn
                    </p>
                    <p className="text-xs text-[#9A8B91] font-lora italic mb-4">
                      Hãy thử tìm kiếm với từ khóa khác hoặc đặt lại bộ lọc tags.
                    </p>
                    <button
                      onClick={() => {
                        setSearchQuery('');
                        setSelectedTag(null);
                      }}
                      className="px-4 py-1.5 rounded-lg border border-[#D98BA0] text-xs font-serif text-[#F0D9E4] hover:bg-[#D98BA0] hover:text-[#16131F] transition-all cursor-pointer"
                    >
                      Xóa từ khóa & tags
                    </button>
                  </div>
                ) : (
                  <div
                    className={`relative grid grid-cols-1 gap-7 ${
                      lynGardenFilteredUniverses.length === 2
                        ? 'md:grid-cols-2 max-w-4xl mx-auto'
                        : lynGardenFilteredUniverses.length === 1
                        ? 'max-w-md mx-auto'
                        : 'lg:grid-cols-3'
                    }`}
                  >
                    {lynGardenFilteredUniverses.map(renderUniverseCard)}
                  </div>
                )}
              </div>
            )}
          </>
        );
      })()}
    </section>
  );
};

