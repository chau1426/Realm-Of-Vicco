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
