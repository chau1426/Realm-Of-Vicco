import React, { useState } from 'react';
import { UniverseProfile, filterUniverses } from '../utils/realmLogic';
import { VictorianCorner, VictorianDivider, WaxSealIcon, SkeletonKeyIcon } from './VictorianOrnaments';
import { Search, X, Sparkles, Compass, ShieldCheck } from 'lucide-react';

interface MultiverseSectionProps {
  universes: UniverseProfile[];
  onSelectUniverse: (universe: UniverseProfile) => void;
  bookmarkedIds: string[];
}

export const MultiverseSection: React.FC<MultiverseSectionProps> = ({
  universes,
  onSelectUniverse,
  bookmarkedIds,
}) => {
  const [activeCategory, setActiveCategory] = useState<'all' | 'exclusive' | 'derivative'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTag, setSelectedTag] = useState<string | null>(null);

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

  return (
    <section id="multiverse-section" className="relative py-16 sm:py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      {/* Section Header */}
      <div className="text-center max-w-3xl mx-auto mb-12">
        <div className="inline-flex items-center gap-2 px-3 py-1 text-xs uppercase tracking-widest text-[#C1A0AC] border-b border-[#C1A0AC]/30 mb-3">
          <Compass size={14} />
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

      {/* Classification & Filtering Controls */}
      <div className="space-y-6 mb-12">
        {/* Category Tabs (Segmented Control) */}
        <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-4 p-1.5 rounded-xl bg-[#16131F]/90 border border-[#9A8B91]/30 max-w-xl mx-auto">
          <button
            onClick={() => setActiveCategory('all')}
            className={`px-4 sm:px-6 py-2 rounded-lg text-xs sm:text-sm font-serif tracking-wider uppercase transition-all cursor-pointer whitespace-nowrap shrink-0 ${
              activeCategory === 'all'
                ? 'bg-[#C1A0AC] text-[#16131F] font-semibold shadow-md'
                : 'text-[#D1C5CC] hover:text-[#F0D9E4]'
            }`}
          >
            Tất Cả ({universes.length})
          </button>

          <button
            onClick={() => setActiveCategory('exclusive')}
            className={`px-4 sm:px-6 py-2 rounded-lg text-xs sm:text-sm font-serif tracking-wider uppercase transition-all cursor-pointer whitespace-nowrap shrink-0 ${
              activeCategory === 'exclusive'
                ? 'bg-[#C1A0AC] text-[#16131F] font-semibold shadow-md'
                : 'text-[#D1C5CC] hover:text-[#F0D9E4]'
            }`}
          >
            Vũ Trụ Độc Quyền ({universes.filter((u) => u.category === 'exclusive').length})
          </button>

          <button
            onClick={() => setActiveCategory('derivative')}
            className={`px-4 sm:px-6 py-2 rounded-lg text-xs sm:text-sm font-serif tracking-wider uppercase transition-all cursor-pointer whitespace-nowrap shrink-0 ${
              activeCategory === 'derivative'
                ? 'bg-[#C1A0AC] text-[#16131F] font-semibold shadow-md'
                : 'text-[#D1C5CC] hover:text-[#F0D9E4]'
            }`}
          >
            Vũ Trụ Phái Sinh ({universes.filter((u) => u.category === 'derivative').length})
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

      {/* Universe Profiles Showcase Cards */}
      {filteredUniverses.length === 0 ? (
        <div className="text-center py-16 px-4 rounded-xl border border-dashed border-[#9A8B91]/30 max-w-lg mx-auto bg-[#16131F]/60">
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
            className="px-4 py-1.5 rounded-lg border border-[#C1A0AC] text-xs font-serif text-[#F0D9E4] hover:bg-[#C1A0AC] hover:text-[#16131F] transition-all"
          >
            Đặt lại bộ lọc
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {filteredUniverses.map((universe) => {
            const isBookmarked = bookmarkedIds.includes(universe.id);

            return (
              <div
                key={universe.id}
                onClick={() => onSelectUniverse(universe)}
                className="group relative rounded-xl bg-[#16131F]/90 border border-[#9A8B91]/35 hover:border-[#C1A0AC] transition-all duration-500 overflow-hidden shadow-xl hover:shadow-[0_8px_32px_rgba(193,160,172,0.22)] cursor-pointer flex flex-col justify-between"
              >
                {/* Victorian Corner Embellishments */}
                <VictorianCorner position="top-left" className="absolute top-2 left-2 z-20 opacity-40 group-hover:opacity-90 transition-opacity" />
                <VictorianCorner position="top-right" className="absolute top-2 right-2 z-20 opacity-40 group-hover:opacity-90 transition-opacity" />
                <VictorianCorner position="bottom-left" className="absolute bottom-2 left-2 z-20 opacity-40 group-hover:opacity-90 transition-opacity" />
                <VictorianCorner position="bottom-right" className="absolute bottom-2 right-2 z-20 opacity-40 group-hover:opacity-90 transition-opacity" />

                <div>
                  {/* Card Portrait Header (1:1 / Square aspect) */}
                  <div className="relative aspect-square w-full overflow-hidden bg-[#16131F] p-4">
                    <div className="relative w-full h-full rounded-lg overflow-hidden border border-[#C1A0AC]/30">
                      <img
                        src={universe.imageUrl}
                        alt={universe.name}
                        referrerPolicy="no-referrer"
                        onError={(e) => {
                          // Styled fallback
                          (e.target as HTMLElement).style.display = 'none';
                        }}
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#16131F] via-[#16131F]/30 to-transparent" />

                      {/* Bookmark wax seal badge if remembered */}
                      {isBookmarked && (
                        <div className="absolute top-3 right-3 z-10 flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#16131F]/90 border border-[#F0D9E4] text-[10px] text-[#F0D9E4] font-serif shadow-lg">
                          <WaxSealIcon size={12} color="#F0D9E4" />
                          <span>Đã Khắc Dấu</span>
                        </div>
                      )}

                      {/* Key badge */}
                      <div className="absolute bottom-3 left-3 z-10 text-[11px] font-serif text-[#F0D9E4] tracking-wide flex items-center gap-1.5 drop-shadow-md">
                        <SkeletonKeyIcon size={14} className="text-[#C1A0AC]" />
                        <span>{universe.keyLabel || 'Cánh Cổng'}</span>
                      </div>
                    </div>
                  </div>

                  {/* Body Content */}
                  <div className="p-6">
                    {/* Category Label as clean unboxed text */}
                    <div className="text-xs uppercase tracking-widest text-[#C1A0AC] font-serif mb-2 flex items-center gap-2">
                      <span>{universe.categoryLabel}</span>
                      <span className="text-[#9A8B91]">•</span>
                      <span className="text-[#9A8B91] capitalize">{universe.tags[0]?.replace('#', '')}</span>
                    </div>

                    <h3 className="font-playfair text-xl font-bold text-[#F0D9E4] group-hover:text-white transition-colors line-clamp-2 mb-3">
                      {universe.name}
                    </h3>

                    {/* Excerpt */}
                    <p className="font-lora text-xs sm:text-sm text-[#9A8B91] line-clamp-3 leading-relaxed mb-4">
                      {universe.description}
                    </p>

                    {/* Clean unboxed tags with typographic separators */}
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-[#9A8B91]/80 font-mono">
                      {universe.tags.slice(0, 4).map((tag, idx) => (
                        <React.Fragment key={tag}>
                          <span>{tag}</span>
                          {idx < 3 && <span className="opacity-40">·</span>}
                        </React.Fragment>
                      ))}
                      {universe.tags.length > 4 && (
                        <span className="text-[#C1A0AC] font-serif">+{universe.tags.length - 4}</span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Card Action Footer */}
                <div className="px-6 py-4 border-t border-[#9A8B91]/25 flex items-center justify-between bg-[#16131F]/95">
                  <span className="text-xs font-serif text-[#C1A0AC] flex items-center gap-1.5 group-hover:text-[#F0D9E4] transition-colors">
                    <span>Mở Cánh Cổng Chi Tiết</span>
                    <span>→</span>
                  </span>

                  <span className="text-[11px] font-mono text-[#9A8B91]">
                    Theme: {universe.youtubeId ? 'YouTube' : 'N/A'}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
};
