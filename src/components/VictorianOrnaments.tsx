import React from 'react';

/**
 * Victorian Corner Engraving Ornament
 */
export const VictorianCorner: React.FC<{
  position: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';
  className?: string;
  color?: string;
}> = ({ position, className = '', color = '#C1A0AC' }) => {
  const getTransform = () => {
    switch (position) {
      case 'top-right':
        return 'scaleX(-1)';
      case 'bottom-left':
        return 'scaleY(-1)';
      case 'bottom-right':
        return 'scale(-1, -1)';
      default:
        return 'none';
    }
  };

  return (
    <svg
      viewBox="0 0 40 40"
      width="36"
      height="36"
      className={`pointer-events-none select-none ${className}`}
      style={{ transform: getTransform() }}
      fill="none"
      stroke={color}
      strokeWidth="1.2"
    >
      <path d="M2 38 V 14 C 2 6, 6 2, 14 2 H 38" opacity="0.8" />
      <path d="M6 34 V 16 C 6 10, 10 6, 16 6 H 34" strokeWidth="0.8" opacity="0.5" />
      <circle cx="10" cy="10" r="2.5" fill={color} fillOpacity="0.4" />
      <path d="M2 14 C 8 14, 14 8, 14 2" opacity="0.6" />
      <circle cx="2" cy="2" r="1.5" fill={color} />
      <path d="M18 2 C 18 8, 22 10, 26 10" strokeWidth="0.8" opacity="0.4" />
      <path d="M2 18 C 8 18, 10 22, 10 26" strokeWidth="0.8" opacity="0.4" />
    </svg>
  );
};

/**
 * Antique Keyhole Emblem
 */
export const AntiqueKeyhole: React.FC<{ className?: string; size?: number }> = ({
  className = '',
  size = 28,
}) => (
  <svg
    viewBox="0 0 24 24"
    width={size}
    height={size}
    className={`inline-block select-none ${className}`}
    fill="currentColor"
  >
    <path
      fillRule="evenodd"
      clipRule="evenodd"
      d="M12 2C8.686 2 6 4.686 6 8C6 9.879 6.866 11.556 8.219 12.656L6.5 21C6.5 21.552 6.948 22 7.5 22H16.5C17.052 22 17.5 21.552 17.5 21L15.781 12.656C17.134 11.556 18 9.879 18 8C18 4.686 15.314 2 12 2ZM12 5.5C10.62 5.5 9.5 6.62 9.5 8C9.5 9.06 10.158 9.96 11.1 10.33V15.5C11.1 15.997 11.503 16.4 12 16.4C12.497 16.4 12.9 15.997 12.9 15.5V10.33C13.842 9.96 14.5 9.06 14.5 8C14.5 6.62 13.38 5.5 12 5.5Z"
    />
  </svg>
);

/**
 * Antique Victorian Skeleton Key
 */
export const SkeletonKeyIcon: React.FC<{ className?: string; size?: number }> = ({
  className = '',
  size = 32,
}) => (
  <svg
    viewBox="0 0 64 64"
    width={size}
    height={size}
    className={`inline-block ${className}`}
    fill="none"
    stroke="currentColor"
    strokeWidth="2.2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    {/* Bow / Handle (elaborate gothic double loop) */}
    <circle cx="20" cy="20" r="12" />
    <circle cx="20" cy="20" r="6" strokeWidth="1.5" />
    <path d="M20 8 V 14" strokeWidth="1.5" />
    <path d="M20 26 V 32" strokeWidth="1.5" />
    <path d="M8 20 H 14" strokeWidth="1.5" />
    <path d="M26 20 H 32" strokeWidth="1.5" />
    {/* Key shaft */}
    <path d="M29 29 L 52 52" strokeWidth="3" />
    {/* Collar ring */}
    <path d="M36 33 L 33 36" strokeWidth="2.5" />
    {/* Key Bit / Wards */}
    <path d="M47 47 L 55 39" strokeWidth="2.5" />
    <path d="M51 51 L 57 45" strokeWidth="2.5" />
    <path d="M54 40 L 52 42" strokeWidth="2" />
  </svg>
);

/**
 * Victorian Filigree Hairline Divider
 */
export const VictorianDivider: React.FC<{ className?: string }> = ({ className = '' }) => (
  <div className={`flex items-center justify-center gap-3 my-8 opacity-75 ${className}`}>
    <div className="h-px bg-gradient-to-r from-transparent via-[#C1A0AC]/50 to-[#C1A0AC] flex-1 max-w-[140px]" />
    <div className="flex items-center gap-1.5 text-[#C1A0AC]">
      <span className="text-[10px]">❖</span>
      <span className="text-sm">✦</span>
      <span className="text-[10px]">❖</span>
    </div>
    <div className="h-px bg-gradient-to-l from-transparent via-[#C1A0AC]/50 to-[#C1A0AC] flex-1 max-w-[140px]" />
  </div>
);

/**
 * Wax Seal Icon
 */
export const WaxSealIcon: React.FC<{ className?: string; size?: number; color?: string }> = ({
  className = '',
  size = 28,
  color = '#C1A0AC',
}) => (
  <svg
    viewBox="0 0 32 32"
    width={size}
    height={size}
    className={`inline-block select-none ${className}`}
    fill={color}
  >
    <path d="M16 2 C19 1, 23 3, 26 6 C29 9, 31 13, 30 16 C31 20, 28 24, 25 27 C22 30, 18 31, 15 30 C12 31, 8 29, 5 26 C2 23, 1 19, 2 16 C1 12, 3 8, 6 5 C9 2, 13 1, 16 2 Z" opacity="0.9" />
    <circle cx="16" cy="16" r="9" fill="#16131F" opacity="0.8" />
    <path d="M16 10 V 22 M10 16 H 22 M12 12 L 20 20 M20 12 L 12 20" stroke={color} strokeWidth="1.2" strokeLinecap="round" />
  </svg>
);

/**
 * Gothic Victorian Portal Gateway Icon (Biểu Tượng Cánh Cổng)
 * Resonant shudder & color shift on hover
 */
export const PortalGatewayIcon: React.FC<{
  className?: string;
  size?: number;
  color?: string;
}> = ({ className = '', size = 24, color = 'currentColor' }) => (
  <svg
    viewBox="0 0 32 32"
    width={size}
    height={size}
    className={`inline-block select-none transition-all duration-300 ${className}`}
    fill="none"
    stroke={color}
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    {/* Outer gothic pointed arch gate */}
    <path
      d="M6 30 V 16 C 6 8, 11 3, 16 2 C 21 3, 26 8, 26 16 V 30"
      strokeWidth="1.8"
    />
    {/* Inner decorative arch */}
    <path
      d="M10 30 V 17 C 10 11, 13 8, 16 7 C 19 8, 22 11, 22 17 V 30"
      strokeWidth="1.2"
      strokeOpacity="0.7"
    />
    {/* Threshold step */}
    <path d="M4 30 H 28" strokeWidth="2" />
    {/* Central portal vortex / diamond nexus */}
    <circle cx="16" cy="18" r="3.5" strokeWidth="1.4" strokeOpacity="0.9" />
    <circle cx="16" cy="18" r="1.2" fill={color} />
    {/* Mystical astral ray accents */}
    <path d="M16 11 V 13" strokeWidth="1.2" />
    <path d="M16 23 V 25" strokeWidth="1.2" />
    <path d="M11 18 H 13" strokeWidth="1.2" />
    <path d="M19 18 H 21" strokeWidth="1.2" />
    {/* Arch keystone flourish */}
    <circle cx="16" cy="2" r="1.5" fill={color} />
  </svg>
);

/**
 * Mysterious Antique Victorian Lock & Keyhole (Ổ Khóa Bí Ẩn)
 * Emits ethereal mist aura & subtle concentric water-like ripple waves on hover
 */
export const MysteriousAntiqueLock: React.FC<{
  className?: string;
  size?: number;
  isLocked?: boolean;
}> = ({ className = '', size = 56, isLocked = true }) => {
  return (
    <div className={`relative inline-flex items-center justify-center group/lock ${className}`}>
      {/* 1. Ethereal Mist Aura (Phát ra ánh sáng mờ ảo khi hover) */}
      <div className="absolute inset-[-14px] rounded-full pointer-events-none transition-all duration-700 opacity-20 group-hover/lock:opacity-100 animate-lock-mist bg-[radial-gradient(circle_at_center,rgba(240,217,228,0.35)_0%,rgba(193,160,172,0.2)_40%,rgba(22,19,31,0)_75%)] blur-md" />

      {/* 2. Concentric Ripple Rings (Gợn sóng nhỏ lan tỏa khi hover) */}
      <div className="absolute inset-[-18px] rounded-full pointer-events-none border border-[#F0D9E4]/40 opacity-0 group-hover/lock:opacity-80 animate-ripple-1" />
      <div className="absolute inset-[-28px] rounded-full pointer-events-none border border-[#C1A0AC]/30 opacity-0 group-hover/lock:opacity-60 animate-ripple-2" />
      <div className="absolute inset-[-38px] rounded-full pointer-events-none border border-[#9A8B91]/20 opacity-0 group-hover/lock:opacity-40 animate-ripple-3" />

      {/* 3. Antique Heavy Iron Victorian Padlock & Keyhole Escutcheon */}
      <svg
        viewBox="0 0 64 64"
        width={size}
        height={size}
        className="relative z-10 transition-transform duration-500 group-hover/lock:scale-105 drop-shadow-[0_4px_12px_rgba(0,0,0,0.8)] group-hover/lock:drop-shadow-[0_0_18px_rgba(240,217,228,0.6)]"
        fill="none"
      >
        {/* Shackle (Càng khóa vòm uốn cong) */}
        <path
          d="M22 28 V 17 C 22 10.5, 26 6, 32 6 C 38 6, 42 10.5, 42 17 V 28"
          stroke="#C1A0AC"
          strokeWidth="4"
          strokeLinecap="round"
          className="transition-colors duration-300 group-hover/lock:stroke-[#F0D9E4]"
        />
        {/* Shackle inner groove */}
        <path
          d="M26 28 V 18 C 26 13, 28 10, 32 10 C 36 10, 38 13, 38 18 V 28"
          stroke="#16131F"
          strokeWidth="1.5"
          strokeLinecap="round"
          opacity="0.8"
        />

        {/* Padlock Body (Thân ổ khóa chạm trổ hoa văn Victorian) */}
        <path
          d="M16 26 H 48 C 50.2 26, 52 27.8, 52 30 V 52 C 52 56, 48 59, 44 59 H 20 C 16 59, 12 56, 12 52 V 30 C 12 27.8, 13.8 26, 16 26 Z"
          fill="#1c1827"
          stroke="#C1A0AC"
          strokeWidth="2"
          className="transition-colors duration-300 group-hover/lock:stroke-[#F0D9E4]"
        />

        {/* Ornamental bevels & rivets */}
        <rect x="16" y="30" width="32" height="25" rx="3" stroke="#9A8B91" strokeWidth="1" opacity="0.4" />
        <circle cx="17" cy="31" r="1.5" fill="#C1A0AC" opacity="0.6" />
        <circle cx="47" cy="31" r="1.5" fill="#C1A0AC" opacity="0.6" />
        <circle cx="17" cy="53" r="1.5" fill="#C1A0AC" opacity="0.6" />
        <circle cx="47" cy="53" r="1.5" fill="#C1A0AC" opacity="0.6" />

        {/* Deep Gothic Keyhole (Lỗ khóa cổ xưa phát ra ánh sáng mờ) */}
        <g className="transition-all duration-300 group-hover/lock:filter group-hover/lock:drop-shadow-[0_0_8px_rgba(240,217,228,0.9)]">
          <circle cx="32" cy="40" r="5" fill="#16131F" stroke="#C1A0AC" strokeWidth="1.2" className="group-hover/lock:stroke-[#F0D9E4]" />
          <path d="M30 42 L 29 48 H 35 L 34 42 Z" fill="#16131F" stroke="#C1A0AC" strokeWidth="1.2" className="group-hover/lock:stroke-[#F0D9E4]" />
          {/* Inner mystical pupil inside keyhole */}
          <circle cx="32" cy="40" r="2" fill="#F0D9E4" className="opacity-40 group-hover/lock:opacity-90 transition-opacity" />
        </g>
      </svg>
    </div>
  );
};

/**
 * Victorian Botanical Camellia Blossom Ornament (Hoa Trà)
 * Delicate layered petals & tea leaves for Góc Vườn Trà Của Lyn
 */
export const CamelliaBlossomIcon: React.FC<{
  className?: string;
  size?: number;
  color?: string;
}> = ({ className = '', size = 24, color = 'currentColor' }) => (
  <svg
    viewBox="0 0 36 36"
    width={size}
    height={size}
    className={`inline-block select-none ${className}`}
    fill="none"
    stroke={color}
    strokeWidth="1.4"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    {/* Subtle tea leaves flanking the bloom */}
    <path d="M7 26 C 4 21, 5 16, 10 15" strokeOpacity="0.65" />
    <path d="M29 26 C 32 21, 31 16, 26 15" strokeOpacity="0.65" />
    {/* Outer layered camellia petals */}
    <path d="M18 5 C 22 7, 24 11, 21 15 C 25 13, 29 15, 29 19 C 29 23, 25 26, 21 24 C 23 28, 20 31, 18 31 C 16 31, 13 28, 15 24 C 11 26, 7 23, 7 19 C 7 15, 11 13, 15 15 C 12 11, 14 7, 18 5 Z" />
    {/* Inner rose-like camellia whorl */}
    <path d="M18 11 C 21 12, 23 15, 22 18 C 21 21, 19 23, 16 22 C 13 21, 12 18, 14 15 C 15 13, 17 12, 19 14 C 20 15, 20 18, 18 19 C 16 19, 15 17, 16.5 16" strokeWidth="1.2" strokeOpacity="0.85" />
    <circle cx="18" cy="17.5" r="1.2" fill={color} stroke="none" />
  </svg>
);

