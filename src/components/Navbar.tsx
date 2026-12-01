import React, { useState } from 'react';
import { AntiqueKeyhole, PortalGatewayIcon } from './VictorianOrnaments';
import { Disc3, Moon, Sparkles, CloudMoon, Feather, BookOpen, Menu, X } from 'lucide-react';
import { BackgroundMode, BACKGROUND_MODE_LABELS } from '../utils/realmLogic';

interface NavbarProps {
  currentSection: 'foyer' | 'multiverse' | 'music' | 'chronicles';
  onNavigate: (section: 'foyer' | 'multiverse' | 'music' | 'chronicles') => void;
  backgroundMode: BackgroundMode;
  onToggleBackgroundMode: () => void;
  isPlayingMusic: boolean;
  onOpenMusicRoom: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentSection,
  onNavigate,
  backgroundMode,
  onToggleBackgroundMode,
  isPlayingMusic,
  onOpenMusicRoom,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems: { id: 'foyer' | 'multiverse' | 'music' | 'chronicles'; label: string; icon: React.ReactNode }[] = [
    { id: 'foyer', label: 'Tiền Sảnh', icon: <AntiqueKeyhole size={14} className="text-[#C1A0AC] transition-colors" /> },
    {
      id: 'multiverse',
      label: 'Đa Vũ Trụ',
      icon: <PortalGatewayIcon size={14} className="text-[#C1A0AC] group-hover:hover-portal-resonate transition-colors" />,
    },
    { id: 'music', label: 'Phòng Nhạc', icon: <Disc3 size={14} className={`text-[#C1A0AC] ${isPlayingMusic ? 'animate-spin-slow' : ''}`} /> },
    { id: 'chronicles', label: 'Về Địa Vực', icon: <BookOpen size={14} className="text-[#C1A0AC]" /> },
  ];

  const renderModeIcon = (mode: BackgroundMode) => {
    switch (mode) {
      case 'lullaby':
        return <Sparkles size={13} className="text-[#C1A0AC]" />;
      case 'abyssal':
        return <Moon size={13} className="text-[#9A8B91]" />;
      case 'nocturne':
        return <CloudMoon size={13} className="text-[#B8C4D8]" />;
      case 'ethereal':
        return <Feather size={13} className="text-[#F0D9E4]" />;
    }
  };

  const currentModeLabel = BACKGROUND_MODE_LABELS[backgroundMode];

  return (
    <header className="sticky top-0 z-40 w-full backdrop-blur-md bg-[#16131F]/85 border-b border-[#C1A0AC]/20 transition-all duration-300">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-18 flex items-center justify-between gap-2 md:gap-8">
        {/* Zone 1: Brand wordmark (single text element) */}
        <button
          onClick={() => onNavigate('foyer')}
          className="group flex items-center gap-2 sm:gap-3 text-left focus:outline-none whitespace-nowrap shrink-0"
        >
          <div className="w-8 h-8 rounded-full border border-[#C1A0AC]/40 flex items-center justify-center bg-[#16131F] group-hover:border-[#F0D9E4] transition-colors">
            <AntiqueKeyhole size={16} className="text-[#C1A0AC] group-hover:text-[#F0D9E4] transition-colors" />
          </div>
          <span className="font-playfair text-base sm:text-xl font-semibold tracking-wider text-[#F0D9E4] group-hover:text-white transition-colors">
            REALM OF VICCO
          </span>
        </button>

        {/* Zone 2: 4 clean single-line text nav links */}
        <nav className="hidden md:flex items-center gap-8 text-sm font-medium">
          {navItems.map((item) => {
            const isActive = currentSection === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  if (item.id === 'music') {
                    onOpenMusicRoom();
                  } else {
                    onNavigate(item.id);
                  }
                }}
                className={`relative py-1 font-lora tracking-wide transition-colors whitespace-nowrap shrink-0 flex items-center gap-2 ${
                  isActive
                    ? 'text-[#F0D9E4] font-medium'
                    : 'text-[#9A8B91] hover:text-[#D1C5CC]'
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
                {isActive && (
                  <span className="absolute -bottom-1.5 left-0 w-full h-[1.5px] bg-gradient-to-r from-transparent via-[#C1A0AC] to-transparent" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary action - Ambient Theme Switcher */}
        <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
          <button
            onClick={onToggleBackgroundMode}
            className="flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3.5 py-1.5 rounded-lg border border-[#C1A0AC]/30 bg-[#16131F]/90 text-[11px] sm:text-xs text-[#D1C5CC] hover:text-[#F0D9E4] hover:border-[#C1A0AC] hover:shadow-[0_0_12px_rgba(193,160,172,0.25)] transition-all whitespace-nowrap shrink-0 cursor-pointer"
            title="Chuyển đổi giao diện cảnh nền (Lullaby · Abyssal · Nocturne · Ethereal)"
            aria-label={`Chuyển chế độ nền (Hiện tại: ${currentModeLabel})`}
          >
            {renderModeIcon(backgroundMode)}
            <span className="font-serif">Cảnh: {currentModeLabel}</span>
          </button>

          {/* Mobile hamburger button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-1.5 sm:p-2 text-[#C1A0AC] hover:text-[#F0D9E4] focus:outline-none"
            aria-label="Mở danh mục định hướng"
          >
            {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {/* Mobile drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-[#C1A0AC]/20 bg-[#16131F]/98 px-4 pt-3 pb-6 space-y-2 backdrop-blur-xl">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => {
                setMobileMenuOpen(false);
                if (item.id === 'music') {
                  onOpenMusicRoom();
                } else {
                  onNavigate(item.id);
                }
              }}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-left transition-colors ${
                currentSection === item.id
                  ? 'bg-[#C1A0AC]/15 text-[#F0D9E4] font-medium'
                  : 'text-[#D1C5CC] hover:bg-[#16131F]'
              }`}
            >
              {item.icon}
              <span className="font-lora">{item.label}</span>
            </button>
          ))}
        </div>
      )}
    </header>
  );
};
