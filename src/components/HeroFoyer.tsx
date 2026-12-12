import React from 'react';
import { SkeletonKeyIcon, VictorianCorner, VictorianDivider, PortalGatewayIcon } from './VictorianOrnaments';
import { Compass, Disc3, KeyRound, Sparkles } from 'lucide-react';

interface HeroFoyerProps {
  onNavigateToMultiverse: () => void;
  onOpenMusicRoom: () => void;
  onSelectKeyUniverse: (universeId: string) => void;
  onNavigateToVoid: () => void;
  onOpenRandomUniverse: () => void;
}

export const HeroFoyer: React.FC<HeroFoyerProps> = ({
  onNavigateToMultiverse,
  onOpenMusicRoom,
  onSelectKeyUniverse,
  onNavigateToVoid,
  onOpenRandomUniverse,
}) => {
  const signatureKeys = [
    {
      id: 'gutheford-inheritance',
      name: 'Chìa Khóa Huyết Tộc Gutheford',
      subtitle: 'Dinh thự tuyết trắng & Lời nguyền thừa kế',
      universeTitle: 'THE GUTHERFORD INHERITANCE',
      metal: 'Bạc cổ xỉn & Vết ố sáp nến',
      type: 'exclusive',
      action: () => onSelectKeyUniverse('gutheford-inheritance'),
    },
    {
      id: 'twisted-wonderland',
      name: 'Chìa Khóa Quạ Đêm',
      subtitle: 'Học viện Night Ravens & Giao ước hắc ám',
      universeTitle: 'TWISTED WONDERLAND OPEN WORLD',
      metal: 'Thau đen mạ vàng & Lông vũ quạ',
      type: 'derivative',
      action: () => onSelectKeyUniverse('twisted-wonderland'),
    },
    {
      id: 'modeling-industry-ow',
      name: 'Chìa Khóa Ánh Đèn Runway',
      subtitle: 'Hào quang sàn diễn & Áp lực đỉnh cao',
      universeTitle: 'MODELING INDUSTRY OW',
      metal: 'Bạch kim gương & Pha lê cắt giác',
      type: 'exclusive',
      action: () => onSelectKeyUniverse('modeling-industry-ow'),
    },
    {
      id: 'void-chronicles',
      name: 'Chìa Khóa Vực Sâu Hư Vô',
      subtitle: 'Nơi lưu giữ những mẩu tâm tư vô danh',
      universeTitle: 'VỀ ĐỊA VỰC & HƯ VÔ',
      metal: 'Obsidian nhung & Mực tím cổ',
      type: 'void',
      action: onNavigateToVoid,
    },
  ];

  return (
    <section className="relative min-h-[90vh] flex flex-col justify-center items-center text-center px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
      {/* Background ethereal light aura */}
      <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
        <div className="w-[600px] h-[600px] rounded-full bg-gradient-radial from-[#C1A0AC]/10 via-[#9A8B91]/5 to-transparent blur-3xl opacity-70" />
      </div>

      <div className="relative z-10 max-w-4xl mx-auto flex flex-col items-center">
        {/* Subtle Victorian arch crest */}
        <div className="inline-flex flex-wrap items-center justify-center gap-2 sm:gap-3 px-3 sm:px-4 py-1.5 mb-6 text-[10px] sm:text-xs tracking-[0.14em] sm:tracking-[0.25em] uppercase text-[#C1A0AC] border-b border-[#C1A0AC]/30 bg-[#16131F]/55 rounded-md backdrop-blur-[2px]">
          <span>Tiền Sảnh Hoàng Gia</span>
          <span className="text-[10px]">❖</span>
          <span>Victorian Literary Archive</span>
        </div>

        {/* Grand Realm Title */}
        <h1 className="font-playfair text-4xl sm:text-6xl lg:text-7xl font-bold tracking-tight text-[#F0D9E4] mb-6 drop-shadow-[0_4px_20px_rgba(12,10,18,0.95)]">
          REALM OF VICCO
        </h1>

        {/* Calligraphic dreamy quote - Exactly requested by user */}
        <div className="my-3 px-4 sm:px-6 max-w-3xl">
          <p className="font-script text-2xl sm:text-4xl text-[#F0D9E4] tracking-wide leading-relaxed drop-shadow-[0_2px_12px_rgba(12,10,18,0.95)]">
            “Rời bỏ thực tại cũ, đắm mình vào Địa Vực. Chào mừng đàn thiên nga xinh đẹp đã bước vào Địa Vực Của Vicco”
          </p>
        </div>

        <VictorianDivider className="w-64 max-w-full my-6" />

        {/* Primary Navigation & Random Universe Actions */}
        <div className="flex flex-wrap items-center justify-center gap-3.5 sm:gap-5 my-6">
          <button
            type="button"
            onClick={onNavigateToMultiverse}
            className="group relative px-7 sm:px-8 py-3.5 rounded-lg border border-[#C1A0AC] bg-[#16131F]/90 text-[#F0D9E4] text-sm font-medium tracking-wider uppercase transition-all duration-300 hover:bg-[#C1A0AC] hover:text-[#16131F] hover:shadow-[0_0_24px_rgba(193,160,172,0.45)] flex items-center gap-3 cursor-pointer whitespace-nowrap"
          >
            {/* Portal gateway icon that gently shudders and shifts color on hover */}
            <PortalGatewayIcon
              size={20}
              className="text-[#C1A0AC] group-hover:text-[#16131F] group-hover:hover-portal-resonate transition-colors duration-300"
            />
            <span className="font-serif font-semibold">ĐA VŨ TRỤ</span>
            <span className="text-xs opacity-60 font-sans tracking-normal group-hover:translate-x-1 transition-transform">→</span>
          </button>

          <button
            type="button"
            onClick={onOpenRandomUniverse}
            className="group relative px-7 sm:px-8 py-3.5 rounded-lg border border-[#C1A0AC]/60 bg-[#16131F]/90 text-[#F0D9E4] text-sm font-medium tracking-wider uppercase transition-all duration-300 hover:border-[#F0D9E4] hover:bg-[#C1A0AC]/20 hover:shadow-[0_0_22px_rgba(240,217,228,0.3)] flex items-center gap-3 cursor-pointer whitespace-nowrap"
            title="Để Địa Vực chọn và mở ngẫu nhiên một cánh cổng vũ trụ cho bạn"
          >
            <Sparkles size={18} className="text-[#C1A0AC] group-hover:rotate-12 group-hover:text-[#F0D9E4] transition-all duration-500" />
            <span className="font-serif font-semibold">VŨ TRỤ NGẪU NHIÊN</span>
            <span className="text-xs opacity-70 font-sans tracking-normal text-[#C1A0AC] group-hover:text-[#F0D9E4]">✦</span>
          </button>

          <button
            type="button"
            onClick={onOpenMusicRoom}
            className="group relative px-7 sm:px-8 py-3.5 rounded-lg border border-[#9A8B91]/50 bg-[#16131F]/90 text-[#D1C5CC] text-sm font-medium tracking-wider uppercase transition-all duration-300 hover:border-[#F0D9E4] hover:text-[#F0D9E4] hover:shadow-[0_0_20px_rgba(240,217,228,0.25)] flex items-center gap-3 cursor-pointer whitespace-nowrap"
          >
            <Disc3 size={18} className="text-[#C1A0AC] group-hover:rotate-90 group-hover:text-[#F0D9E4] transition-all duration-500" />
            <span className="font-serif font-semibold">PHÒNG NHẠC</span>
            <span className="text-xs opacity-60 font-sans tracking-normal">♫</span>
          </button>
        </div>

        {/* Curated Collection of Signature Keys (Bộ sưu tập chìa khóa tiêu biểu) */}
        <div className="w-full mt-14 pt-8 border-t border-[#C1A0AC]/20">
          <div className="flex items-center justify-center gap-2 mb-8">
            <KeyRound size={16} className="text-[#C1A0AC]" />
            <h2 className="font-serif text-sm tracking-[0.2em] uppercase text-[#D1C5CC]">
              Bộ Sưu Tập Chìa Khóa Tiêu Biểu
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 text-left">
            {signatureKeys.map((item) => (
              <div
                key={item.id}
                onClick={item.action}
                className="group relative p-5 rounded-lg bg-[#16131F]/80 border border-[#9A8B91]/30 hover:border-[#F0D9E4] hover:bg-[#16131F] transition-all duration-500 cursor-pointer flex flex-col justify-between shadow-lg hover:shadow-[0_6px_28px_rgba(193,160,172,0.25)]"
              >
                {/* Victorian corner ornaments */}
                <VictorianCorner position="top-left" className="absolute top-1 left-1 opacity-40 group-hover:opacity-95 transition-opacity" />
                <VictorianCorner position="bottom-right" className="absolute bottom-1 right-1 opacity-40 group-hover:opacity-95 transition-opacity" />

                <div>
                  {/* Key emblem with soft glow halo & subtle rotation on hover */}
                  <div className="relative mb-4 inline-block">
                    {/* Atmospheric soft light bloom behind the key */}
                    <div className="absolute inset-0 rounded-full bg-[#F0D9E4] opacity-0 group-hover:opacity-30 blur-md transition-opacity duration-500" />

                    <div className="relative w-12 h-12 rounded-full border border-[#C1A0AC]/40 bg-[#16131F] flex items-center justify-center text-[#C1A0AC] group-hover:text-[#F0D9E4] group-hover:border-[#F0D9E4] transition-all duration-500 group-hover:shadow-[0_0_24px_rgba(240,217,228,0.7),inset_0_0_12px_rgba(193,160,172,0.4)] group-hover:-rotate-12 group-hover:scale-110">
                      <SkeletonKeyIcon
                        size={26}
                        className="transition-transform duration-500 group-hover:rotate-6 drop-shadow-[0_0_2px_transparent] group-hover:drop-shadow-[0_0_8px_rgba(240,217,228,0.85)]"
                      />
                    </div>
                  </div>

                  <h3 className="font-playfair text-base font-semibold text-[#F0D9E4] mb-1.5 group-hover:text-white transition-colors">
                    {item.name}
                  </h3>

                  <p className="text-xs text-[#9A8B91] font-lora italic mb-3 line-clamp-2">
                    {item.subtitle}
                  </p>
                </div>

                {/* Portal marker with subtle vibration & color shift */}
                <div className="pt-3 border-t border-[#9A8B91]/20 flex items-center justify-between text-[11px] text-[#D1C5CC]/80">
                  <span className="font-mono tracking-tight">{item.metal}</span>
                  <span className="text-[#C1A0AC] group-hover:text-[#F0D9E4] transition-colors inline-flex items-center gap-1.5 font-serif">
                    <PortalGatewayIcon
                      size={13}
                      className="group-hover:hover-portal-resonate group-hover:drop-shadow-[0_0_6px_rgba(240,217,228,0.7)] transition-all"
                    />
                    <span>Mở Cổng ✦</span>
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
