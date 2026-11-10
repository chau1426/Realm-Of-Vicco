/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { UNIVERSES_DATA, TRACKS_DATA, INITIAL_WHISPERS } from './data/universeData';
import {
  UniverseProfile,
  Track,
  VoidWhisper,
  getNextTrackIndex,
  getAdaptiveTrackIndex,
} from './utils/realmLogic';
import { realmAudio } from './utils/audioEngine';

// Components
import { Navbar } from './components/Navbar';
import { HeroFoyer } from './components/HeroFoyer';
import { MultiverseSection } from './components/MultiverseSection';
import { PortalModal } from './components/PortalModal';
import { GramophonePlayer } from './components/GramophonePlayer';
import { MiniPlayer } from './components/MiniPlayer';
import { ChroniclesVoidSection } from './components/ChroniclesVoidSection';
import { VictorianDivider, VictorianCorner, AntiqueKeyhole } from './components/VictorianOrnaments';
import { ExternalLink, Sparkles, Moon, ArrowUp } from 'lucide-react';

// Background image paths generated
const BG_IMAGES = {
  lullaby: {
    desktop: '/src/assets/images/bg_lullaby_desktop_1794315802926.jpg',
    mobile: '/src/assets/images/bg_lullaby_mobile_1794315805699.jpg',
    pinterestUrl: 'https://pin.it/7de9Oe5Fk',
  },
  abyssal: {
    desktop: '/src/assets/images/bg_abyssal_desktop_1794315805081.jpg',
    mobile: '/src/assets/images/bg_abyssal_mobile_1794315805432.jpg',
    pinterestUrl: 'https://pin.it/4vinWogPI',
  },
};

export default function App() {
  // Navigation section
  const [currentSection, setCurrentSection] = useState<'foyer' | 'multiverse' | 'music' | 'chronicles'>('foyer');

  // Background Theme Mode (Lullaby vs Abyssal)
  const [backgroundMode, setBackgroundMode] = useState<'lullaby' | 'abyssal'>(() => {
    const saved = localStorage.getItem('vicco_bg_mode');
    return saved === 'abyssal' ? 'abyssal' : 'lullaby';
  });

  // Selected Universe for Portal Modal
  const [activePortalUniverse, setActivePortalUniverse] = useState<UniverseProfile | null>(null);

  // Bookmarks (Khắc Dấu Ghi Nhớ)
  const [bookmarkedIds, setBookmarkedIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('vicco_bookmarks');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Music Player State
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isShuffle, setIsShuffle] = useState(false);
  const [isAdaptiveNav, setIsAdaptiveNav] = useState(true);
  const [isVinylCrackle, setIsVinylCrackle] = useState(false);
  const [volume, setVolume] = useState(0.7);

  // Whispers (Không Gian Hư Vô)
  const [whispers, setWhispers] = useState<VoidWhisper[]>(() => {
    try {
      const saved = localStorage.getItem('vicco_void_whispers');
      return saved ? JSON.parse(saved) : INITIAL_WHISPERS;
    } catch {
      return INITIAL_WHISPERS;
    }
  });

  const [resonatedIds, setResonatedIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('vicco_resonated');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Save changes to localStorage
  useEffect(() => {
    localStorage.setItem('vicco_bg_mode', backgroundMode);
  }, [backgroundMode]);

  useEffect(() => {
    localStorage.setItem('vicco_bookmarks', JSON.stringify(bookmarkedIds));
  }, [bookmarkedIds]);

  useEffect(() => {
    localStorage.setItem('vicco_void_whispers', JSON.stringify(whispers));
  }, [whispers]);

  useEffect(() => {
    localStorage.setItem('vicco_resonated', JSON.stringify(resonatedIds));
  }, [resonatedIds]);

  // Handle Vinyl Crackle audio toggling
  useEffect(() => {
    if (isVinylCrackle && isPlaying) {
      realmAudio.startVinylCrackle(0.25 * volume);
    } else {
      realmAudio.stopVinylCrackle();
    }
  }, [isVinylCrackle, isPlaying, volume]);

  // Handle Adaptive Navigation: update track when navigating if enabled
  const handleNavigate = (section: 'foyer' | 'multiverse' | 'music' | 'chronicles') => {
    setCurrentSection(section);
    if (isAdaptiveNav) {
      const suitedTrackIndex = getAdaptiveTrackIndex(section, TRACKS_DATA);
      setCurrentTrackIndex(suitedTrackIndex);
    }

    // Scroll to section smoothly
    const elementId =
      section === 'foyer'
        ? 'root'
        : section === 'multiverse'
        ? 'multiverse-section'
        : section === 'music'
        ? 'music-room-section'
        : 'chronicles-section';

    const el = document.getElementById(elementId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  // Toggle Background Mode
  const handleToggleBackgroundMode = () => {
    setBackgroundMode((prev) => (prev === 'lullaby' ? 'abyssal' : 'lullaby'));
  };

  // Toggle Bookmark
  const handleToggleBookmark = (id: string) => {
    setBookmarkedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  // Audio Playback Handlers
  const handleTogglePlay = () => {
    setIsPlaying((prev) => !prev);
  };

  const handleNextTrack = () => {
    const nextIdx = getNextTrackIndex(currentTrackIndex, TRACKS_DATA.length, isShuffle);
    setCurrentTrackIndex(nextIdx);
    setIsPlaying(true);
  };

  const handlePrevTrack = () => {
    const prevIdx =
      (currentTrackIndex - 1 + TRACKS_DATA.length) % TRACKS_DATA.length;
    setCurrentTrackIndex(prevIdx);
    setIsPlaying(true);
  };

  const handleSelectTrack = (index: number) => {
    setCurrentTrackIndex(index);
    setIsPlaying(true);
  };

  const handlePlayThemeSong = (youtubeId: string, title: string, artist: string) => {
    // Look for track in playlist or play it
    const existingIndex = TRACKS_DATA.findIndex((t) => t.youtubeId === youtubeId);
    if (existingIndex >= 0) {
      setCurrentTrackIndex(existingIndex);
    }
    setIsPlaying(true);
  };

  // Void Whispers Handlers
  const handleAddWhisper = (newWhisper: VoidWhisper) => {
    setWhispers((prev) => [newWhisper, ...prev]);
  };

  const handleResonate = (whisperId: string) => {
    if (resonatedIds.includes(whisperId)) {
      // Un-resonate
      setResonatedIds((prev) => prev.filter((id) => id !== whisperId));
      setWhispers((prev) =>
        prev.map((w) =>
          w.id === whisperId ? { ...w, resonances: Math.max(0, w.resonances - 1) } : w
        )
      );
    } else {
      // Resonate
      setResonatedIds((prev) => [...prev, whisperId]);
      setWhispers((prev) =>
        prev.map((w) =>
          w.id === whisperId ? { ...w, resonances: w.resonances + 1 } : w
        )
      );
    }
  };

  // Selected key in Hero jumps to universe
  const handleSelectKeyUniverse = (universeId: string) => {
    const universe = UNIVERSES_DATA.find((u) => u.id === universeId);
    if (universe) {
      setActivePortalUniverse(universe);
    }
  };

  const currentTrack = TRACKS_DATA[currentTrackIndex] || TRACKS_DATA[0];

  return (
    <div className="relative min-h-screen text-[#D1C5CC] font-lora">
      {/* 
        Responsive Background Architecture:
        - Landscape/Horizontal image on Laptop/PC (hidden on mobile, visible on sm/md/lg/xl)
        - Portrait/Vertical image on Phone/Mobile (visible on mobile, hidden on sm+)
      */}
      <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
        {/* Desktop Landscape Background */}
        <div
          className="hidden sm:block absolute inset-0 bg-cover bg-center transition-all duration-1000 ease-in-out"
          style={{
            backgroundImage: `url(${BG_IMAGES[backgroundMode].desktop})`,
          }}
        />

        {/* Mobile Portrait Background */}
        <div
          className="block sm:hidden absolute inset-0 bg-cover bg-center transition-all duration-1000 ease-in-out"
          style={{
            backgroundImage: `url(${BG_IMAGES[backgroundMode].mobile})`,
          }}
        />

        {/* Velvet Gothic Scrim & Vignette for WCAG AA readability */}
        <div
          className={`absolute inset-0 transition-colors duration-1000 ${
            backgroundMode === 'lullaby'
              ? 'bg-gradient-to-b from-[#16131F]/90 via-[#16131F]/80 to-[#16131F]/95'
              : 'bg-gradient-to-b from-[#0e0c14]/92 via-[#16131F]/85 to-[#0e0c14]/96'
          }`}
        />

        {/* Subtle antique parchment noise overlay */}
        <div className="absolute inset-0 opacity-[0.03] mix-blend-overlay pointer-events-none bg-repeat bg-[radial-gradient(#F0D9E4_1px,transparent_1px)] [background-size:16px_16px]" />
      </div>

      {/* Main Content Surface */}
      <div className="relative z-10 flex flex-col min-h-screen">
        {/* Navigation Bar */}
        <Navbar
          currentSection={currentSection}
          onNavigate={handleNavigate}
          backgroundMode={backgroundMode}
          onToggleBackgroundMode={handleToggleBackgroundMode}
          isPlayingMusic={isPlaying}
          onOpenMusicRoom={() => handleNavigate('music')}
        />

        {/* Section 1: TIỀN SẢNH (Grand Foyer) */}
        <main className="flex-1">
          <HeroFoyer
            onNavigateToMultiverse={() => handleNavigate('multiverse')}
            onOpenMusicRoom={() => handleNavigate('music')}
            onSelectKeyUniverse={handleSelectKeyUniverse}
            onNavigateToVoid={() => handleNavigate('chronicles')}
          />

          <VictorianDivider className="max-w-2xl mx-auto" />

          {/* Section 2: ĐA VŨ TRỤ (Multiverse Archives) */}
          <MultiverseSection
            universes={UNIVERSES_DATA}
            onSelectUniverse={(universe) => setActivePortalUniverse(universe)}
            bookmarkedIds={bookmarkedIds}
          />

          <VictorianDivider className="max-w-2xl mx-auto" />

          {/* Section 3: PHÒNG NHẠC (Music Room / Gramophone Player) */}
          <GramophonePlayer
            tracks={TRACKS_DATA}
            currentTrackIndex={currentTrackIndex}
            isPlaying={isPlaying}
            onTogglePlay={handleTogglePlay}
            onNextTrack={handleNextTrack}
            onPrevTrack={handlePrevTrack}
            onSelectTrack={handleSelectTrack}
            isShuffle={isShuffle}
            onToggleShuffle={() => setIsShuffle((prev) => !prev)}
            isAdaptiveNav={isAdaptiveNav}
            onToggleAdaptiveNav={() => setIsAdaptiveNav((prev) => !prev)}
            isVinylCrackle={isVinylCrackle}
            onToggleVinylCrackle={() => setIsVinylCrackle((prev) => !prev)}
            volume={volume}
            onChangeVolume={(val) => setVolume(val)}
          />

          <VictorianDivider className="max-w-2xl mx-auto" />

          {/* Section 4: VỀ ĐỊA VỰC (Chronicles & Void Whispers) */}
          <ChroniclesVoidSection
            whispers={whispers}
            onAddWhisper={handleAddWhisper}
            onResonate={handleResonate}
            resonatedIds={resonatedIds}
          />
        </main>

        {/* Portal Modal (Cánh Cổng) */}
        {activePortalUniverse && (
          <PortalModal
            universe={activePortalUniverse}
            onClose={() => setActivePortalUniverse(null)}
            isBookmarked={bookmarkedIds.includes(activePortalUniverse.id)}
            onToggleBookmark={handleToggleBookmark}
            onPlayThemeSong={handlePlayThemeSong}
          />
        )}

        {/* Floating Mini Player in Corner */}
        <MiniPlayer
          track={currentTrack}
          isPlaying={isPlaying}
          onTogglePlay={handleTogglePlay}
          onNextTrack={handleNextTrack}
          onOpenMusicRoom={() => handleNavigate('music')}
          volume={volume}
          onChangeVolume={(val) => setVolume(val)}
        />

        {/* Hidden or Clean Background Audio YouTube Player */}
        <div className="sr-only">
          <iframe
            id="hidden-youtube-audio-player"
            src={`https://www.youtube-nocookie.com/embed/${currentTrack.youtubeId}?enablejsapi=1&autoplay=${
              isPlaying ? '1' : '0'
            }&playsinline=1`}
            title="Realm Background Audio"
            allow="autoplay; encrypted-media"
          />
        </div>

        {/* Victorian Gothic Colophon Footer */}
        <footer className="relative mt-20 border-t border-[#C1A0AC]/20 bg-[#16131F]/95 backdrop-blur-md py-12 px-4 sm:px-6 lg:px-8 text-center text-xs text-[#9A8B91]">
          <div className="max-w-4xl mx-auto space-y-4">
            <div className="flex items-center justify-center gap-2 text-[#C1A0AC]">
              <AntiqueKeyhole size={18} />
              <span className="font-playfair font-semibold tracking-widest text-[#F0D9E4]">
                REALM OF VICCO
              </span>
            </div>

            <p className="font-script text-xl text-[#F0D9E4]/80">
              “Nơi lưu giữ những mảnh hồn giữa muôn ngàn vũ trụ”
            </p>

            {/* Pinterest Background Reference Links */}
            <div className="pt-2 flex flex-wrap items-center justify-center gap-4 text-[11px] text-[#9A8B91]">
              <span>Ảnh nền tham chiếu:</span>
              <a
                href={BG_IMAGES.lullaby.pinterestUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[#F0D9E4] underline decoration-[#C1A0AC]/40 flex items-center gap-1"
              >
                <span>Pinterest Lullaby</span>
                <ExternalLink size={10} />
              </a>
              <span>·</span>
              <a
                href={BG_IMAGES.abyssal.pinterestUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[#F0D9E4] underline decoration-[#C1A0AC]/40 flex items-center gap-1"
              >
                <span>Pinterest Abyssal</span>
                <ExternalLink size={10} />
              </a>
            </div>

            <div className="pt-4 border-t border-[#9A8B91]/15 text-[11px] text-[#9A8B91]/70 font-mono flex flex-wrap items-center justify-between gap-4">
              <span>Bản quyền © 2026 REALM OF VICCO · Victorian Gothic Multiverse Archive</span>
              <button
                onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                className="hover:text-[#F0D9E4] flex items-center gap-1 cursor-pointer font-serif"
              >
                <span>Trở về đỉnh Tiền Sảnh</span>
                <ArrowUp size={12} />
              </button>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}
