import React from 'react';
import { SectionTransitionMeta } from '../utils/realmLogic';
import { AntiqueKeyhole, PortalGatewayIcon, VictorianCorner } from './VictorianOrnaments';

export type TransitionPhase = 'idle' | 'entering' | 'exiting';

interface RealmTransitionOverlayProps {
  phase: TransitionPhase;
  meta: SectionTransitionMeta | null;
}

/**
 * Mystical Victorian Gothic scene-transition veil triggered when crossing
 * between Realm sections (Tiền Sảnh, Đa Vũ Trụ, Phòng Nhạc, Về Địa Vực).
 * Uses parting velvet mist curtains, an engraved keyhole/portal seal,
 * and compositor-only transforms so transitions remain silky and non-blocking.
 */
export const RealmTransitionOverlay: React.FC<RealmTransitionOverlayProps> = ({
  phase,
  meta,
}) => {
  if (phase === 'idle' || !meta) return null;

  const isEntering = phase === 'entering';

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label={`Đang chuyển tới ${meta.title}`}
      data-testid="realm-transition-overlay"
      data-transition-phase={phase}
      data-transition-section={meta.section}
      data-transition-sound={meta.sound}
      className={`fixed inset-0 z-[70] pointer-events-none overflow-hidden flex items-center justify-center transition-opacity duration-500 ease-out ${
        isEntering ? 'opacity-100 animate-realm-veil-in' : 'opacity-0'
      }`}
    >
      {/* Left & Right Parting Velvet Obsidian Curtains */}
      <div
        className={`absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-[#0c0913] via-[#141020] to-[#16131F]/98 border-r border-[#C1A0AC]/20 transition-transform duration-500 ease-in-out ${
          isEntering ? 'translate-x-0' : '-translate-x-full'
        }`}
      />
      <div
        className={`absolute inset-y-0 right-0 w-1/2 bg-gradient-to-l from-[#0c0913] via-[#141020] to-[#16131F]/98 border-l border-[#C1A0AC]/20 transition-transform duration-500 ease-in-out ${
          isEntering ? 'translate-x-0' : 'translate-x-full'
        }`}
      />

      {/* Ethereal Silver-Heather Mist Aura */}
      <div
        className="absolute inset-0 animate-realm-mist"
        style={{
          background:
            'radial-gradient(circle at 50% 48%, rgba(240,217,228,0.12) 0%, rgba(193,160,172,0.06) 28%, rgba(12,9,19,0.75) 72%)',
        }}
      />

      {/* Delicate Full-Viewport Archival Hairline Frame */}
      <div className="absolute inset-4 sm:inset-8 border border-[#C1A0AC]/20 rounded-xl pointer-events-none">
        <VictorianCorner position="top-left" className="absolute top-1.5 left-1.5 text-[#C1A0AC]/60" />
        <VictorianCorner position="top-right" className="absolute top-1.5 right-1.5 text-[#C1A0AC]/60" />
        <VictorianCorner position="bottom-left" className="absolute bottom-1.5 left-1.5 text-[#C1A0AC]/60" />
        <VictorianCorner position="bottom-right" className="absolute bottom-1.5 right-1.5 text-[#C1A0AC]/60" />
      </div>

      {/* Central Mystical Seal & Destination Chamber Title */}
      <div
        className={`relative z-10 flex flex-col items-center text-center px-6 max-w-lg animate-realm-crest transition-transform duration-500 ${
          isEntering ? 'scale-100' : 'scale-105'
        }`}
      >
        {/* Rotating Celestial Filigree Ring + Keyhole/Portal Crest */}
        <div className="relative w-24 h-24 sm:w-28 sm:h-28 flex items-center justify-center mb-6">
          {/* Outer faint mist halo */}
          <div className="absolute inset-0 rounded-full bg-[#F0D9E4]/10 blur-xl" />

          {/* Slowly rotating Victorian astrolabe SVG */}
          <svg
            viewBox="0 0 120 120"
            className="absolute inset-0 w-full h-full animate-astrolabe-slow"
            fill="none"
            aria-hidden="true"
          >
            <circle cx="60" cy="60" r="54" stroke="#C1A0AC" strokeOpacity="0.4" strokeWidth="0.9" />
            <circle
              cx="60"
              cy="60"
              r="45"
              stroke="#F0D9E4"
              strokeOpacity="0.25"
              strokeWidth="0.8"
              strokeDasharray="3 5"
            />
            <polygon points="60,2 63,9 60,12 57,9" fill="#F0D9E4" fillOpacity="0.8" />
            <polygon points="60,118 63,111 60,108 57,111" fill="#C1A0AC" fillOpacity="0.65" />
            <polygon points="2,60 9,57 12,60 9,63" fill="#C1A0AC" fillOpacity="0.65" />
            <polygon points="118,60 111,57 108,60 111,63" fill="#C1A0AC" fillOpacity="0.65" />
          </svg>

          {/* Inner Seal Medallion */}
          <div className="relative w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-[#16131F] border border-[#C1A0AC]/60 shadow-[0_0_24px_rgba(240,217,228,0.22)] flex items-center justify-center text-[#F0D9E4]">
            {meta.sound === 'knock' ? (
              <PortalGatewayIcon size={28} className="text-[#F0D9E4]" />
            ) : (
              <AntiqueKeyhole size={26} className="text-[#F0D9E4]" />
            )}
          </div>
        </div>

        {/* Unboxed Archival Chapter Metadata */}
        <div className="font-mono text-[11px] uppercase tracking-[0.28em] text-[#C1A0AC] mb-2">
          Chương {meta.romanIndex} · {meta.sound === 'knock' ? 'Nhịp Gõ Cửa Cổ' : 'Hồi Chuông Cổ'}
        </div>

        {/* Destination Chamber Title */}
        <h2 className="font-playfair text-2xl sm:text-4xl font-bold tracking-wider text-[#F0D9E4] drop-shadow-[0_2px_16px_rgba(0,0,0,0.9)]">
          {meta.title}
        </h2>

        {/* Thin ornamental divider */}
        <div className="w-28 h-px bg-gradient-to-r from-transparent via-[#C1A0AC]/70 to-transparent my-3.5" />

        {/* Atmospheric Whisper */}
        <p className="font-lora text-xs sm:text-sm italic text-[#D1C5CC]/90 leading-relaxed">
          {meta.subtitle}
        </p>
      </div>
    </div>
  );
};
