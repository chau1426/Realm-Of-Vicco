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
  BackgroundMode,
  BACKGROUND_MODES,
  BACKGROUND_MODE_LABELS,
  parseBackgroundMode,
  getNextBackgroundMode,
  getNextTrackIndex,
  getAdaptiveTrackIndex,
  updateRecentlyVisited,
  clampVolume,
  isYouTubeEndedEvent,
  extractPlaybackInfo,
  decideAutoAdvanceAction,
} from './utils/realmLogic';
import {
  realmAudio,
  syncAllAudioVolume,
  dispatchYouTubeCommand,
  dispatchYouTubeListening,
} from './utils/audioEngine';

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

import bgLullabyDesktop from './assets/images/bg_lullaby_desktop.jpg';
import bgLullabyMobile from './assets/images/bg_lullaby_mobile.jpg';
import bgAbyssalDesktop from './assets/images/bg_abyssal_desktop.jpg';
import bgAbyssalMobile from './assets/images/bg_abyssal_mobile.jpg';
import bgNocturneDesktop from './assets/images/bg_nocturne_desktop.jpg';
import bgNocturneMobile from './assets/images/bg_nocturne_mobile.jpg';
import bgEtherealDesktop from './assets/images/bg_ethereal_desktop.jpg';
import bgEtherealMobile from './assets/images/bg_ethereal_mobile.jpg';

// Background image paths bundled cleanly for both dev & production builds
const BG_IMAGES: Record<
  BackgroundMode,
  { desktop: string; mobile: string; pinterestUrl: string; imgFilterClass: string }
> = {
  lullaby: {
    desktop: bgLullabyDesktop,
    mobile: bgLullabyMobile,
    pinterestUrl: 'https://pin.it/7de9Oe5Fk',
    imgFilterClass: 'brightness-[0.95] contrast-[1.03]',
  },
  abyssal: {
    desktop: bgAbyssalDesktop,
    mobile: bgAbyssalMobile,
    pinterestUrl: 'https://pin.it/4vinWogPI',
    imgFilterClass: 'brightness-[0.80] contrast-[1.06]',
  },
  nocturne: {
    desktop: bgNocturneDesktop,
    mobile: bgNocturneMobile,
    pinterestUrl: 'https://pin.it/540YJErzp',
    imgFilterClass: 'brightness-[0.90] contrast-[1.04]',
  },
  ethereal: {
    desktop: bgEtherealDesktop,
    mobile: bgEtherealMobile,
    pinterestUrl: 'https://pin.it/1AFzLMosI',
    imgFilterClass: 'brightness-[0.76] contrast-[1.05]',
  },
};

export default function App() {
  // Navigation section
  const [currentSection, setCurrentSection] = useState<'foyer' | 'multiverse' | 'music' | 'chronicles'>('foyer');

  // Background Theme Mode (Lullaby · Abyssal · Nocturne · Ethereal)
  const [backgroundMode, setBackgroundMode] = useState<BackgroundMode>(() => {
    const saved = localStorage.getItem('vicco_bg_mode');
    return parseBackgroundMode(saved);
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

  // Recently Visited Universes (Vũ Trụ Vừa Mở - tối đa 5)
  const [recentlyVisitedIds, setRecentlyVisitedIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('vicco_recently_visited');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Music Player State
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isShuffle, setIsShuffle] = useState(false);
  const [isLooping, setIsLooping] = useState(false);
  const [isAutoAdvance, setIsAutoAdvance] = useState(true);
  const [isAdaptiveNav, setIsAdaptiveNav] = useState(true);
  const [isVinylCrackle, setIsVinylCrackle] = useState(false);
  const [crackleVolume, setCrackleVolume] = useState(0.25);
  const [volume, setVolume] = useState(() => {
    try {
      const saved = localStorage.getItem('vicco_volume');
      return saved ? clampVolume(parseFloat(saved)) : 0.7;
    } catch {
      return 0.7;
    }
  });

  const currentTrack = TRACKS_DATA[currentTrackIndex] || TRACKS_DATA[0];
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(() => currentTrack.defaultDuration || 200);
  const prevTrackIdRef = useRef(currentTrack.youtubeId);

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
    localStorage.setItem('vicco_recently_visited', JSON.stringify(recentlyVisitedIds));
  }, [recentlyVisitedIds]);

  useEffect(() => {
    localStorage.setItem('vicco_void_whispers', JSON.stringify(whispers));
  }, [whispers]);

  useEffect(() => {
    localStorage.setItem('vicco_resonated', JSON.stringify(resonatedIds));
  }, [resonatedIds]);

  // Synchronize master volume across all players (YouTube iframe & Web Audio)
  const handleChangeVolume = (newVal: number, withChime = false) => {
    const clamped = clampVolume(newVal);
    setVolume(clamped);
    try {
      localStorage.setItem('vicco_volume', clamped.toString());
    } catch {
      // safe ignore
    }
    syncAllAudioVolume(clamped, crackleVolume, withChime);
  };

  useEffect(() => {
    syncAllAudioVolume(volume, crackleVolume);
  }, [volume, crackleVolume]);

  // Handle Vinyl Crackle audio toggling with intensity
  useEffect(() => {
    if (isVinylCrackle && isPlaying) {
      realmAudio.startVinylCrackle(crackleVolume * volume);
    } else {
      realmAudio.stopVinylCrackle();
    }
  }, [isVinylCrackle, isPlaying, volume, crackleVolume]);

  // Handle Play / Pause command dispatch to YouTube iframe
  useEffect(() => {
    dispatchYouTubeCommand('hidden-youtube-audio-player', isPlaying ? 'playVideo' : 'pauseVideo');
    dispatchYouTubeCommand('inline-youtube-audio-player', isPlaying ? 'playVideo' : 'pauseVideo');
    if (isPlaying) {
      setTimeout(() => syncAllAudioVolume(volume, crackleVolume), 200);
      setTimeout(() => syncAllAudioVolume(volume, crackleVolume), 800);
    }
  }, [isPlaying, volume, crackleVolume]);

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

  // Cycle Background Mode (Lullaby -> Abyssal -> Nocturne -> Ethereal -> Lullaby)
  const handleToggleBackgroundMode = () => {
    setBackgroundMode((prev) => getNextBackgroundMode(prev));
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
    setCurrentTime(0);
    setIsPlaying(true);
  };

  const handlePrevTrack = () => {
    const prevIdx =
      (currentTrackIndex - 1 + TRACKS_DATA.length) % TRACKS_DATA.length;
    setCurrentTrackIndex(prevIdx);
    setCurrentTime(0);
    setIsPlaying(true);
  };

  const handleSelectTrack = (index: number) => {
    setCurrentTrackIndex(index);
    setCurrentTime(0);
    setIsPlaying(true);
  };

  const handlePlayThemeSong = (youtubeId: string, title: string, artist: string) => {
    const existingIndex = TRACKS_DATA.findIndex((t) => t.youtubeId === youtubeId);
    if (existingIndex >= 0) {
      setCurrentTrackIndex(existingIndex);
    }
    setCurrentTime(0);
    setIsPlaying(true);
  };

  // Scrub or jump to specific timestamp in track
  const handleSeek = (newTime: number) => {
    const clamped = Math.max(0, Math.min(duration, newTime));
    setCurrentTime(clamped);
    dispatchYouTubeCommand('hidden-youtube-audio-player', 'seekTo', [clamped, true]);
    dispatchYouTubeCommand('inline-youtube-audio-player', 'seekTo', [clamped, true]);
  };

  // Void Whispers Handlers
  const handleAddWhisper = (newWhisper: VoidWhisper) => {
    setWhispers((prev) => [newWhisper, ...prev]);
  };

  const handleResonate = (whisperId: string) => {
    if (resonatedIds.includes(whisperId)) {
      setResonatedIds((prev) => prev.filter((id) => id !== whisperId));
      setWhispers((prev) =>
        prev.map((w) =>
          w.id === whisperId ? { ...w, resonances: Math.max(0, w.resonances - 1) } : w
        )
      );
    } else {
      setResonatedIds((prev) => [...prev, whisperId]);
      setWhispers((prev) =>
        prev.map((w) =>
          w.id === whisperId ? { ...w, resonances: w.resonances + 1 } : w
        )
      );
    }
  };

  // Open Universe Portal and record to Recently Visited (max 5)
  const handleOpenUniverse = (universe: UniverseProfile) => {
    setActivePortalUniverse(universe);
    setRecentlyVisitedIds((prev) => updateRecentlyVisited(prev, universe.id, 5));
  };

  // Selected key in Hero jumps to universe
  const handleSelectKeyUniverse = (universeId: string) => {
    const universe = UNIVERSES_DATA.find((u) => u.id === universeId);
    if (universe) {
      handleOpenUniverse(universe);
    }
  };

  // Seamless track transitions: load new track into active iframe without remounting DOM
  useEffect(() => {
    if (prevTrackIdRef.current !== currentTrack.youtubeId) {
      prevTrackIdRef.current = currentTrack.youtubeId;
      setCurrentTime(0);
      setDuration(currentTrack.defaultDuration || 200);

      const cmd = isPlaying ? 'loadVideoById' : 'cueVideoById';
      dispatchYouTubeCommand('hidden-youtube-audio-player', cmd, [currentTrack.youtubeId]);
      dispatchYouTubeCommand('inline-youtube-audio-player', cmd, [currentTrack.youtubeId]);

      setTimeout(() => {
        dispatchYouTubeListening('hidden-youtube-audio-player');
        syncAllAudioVolume(volume, crackleVolume);
      }, 350);
      setTimeout(() => {
        syncAllAudioVolume(volume, crackleVolume);
      }, 950);
    }
  }, [currentTrack.youtubeId, isPlaying, volume, crackleVolume, currentTrack.defaultDuration]);

  // Smooth playback clock (synchronizes UI, never stops or cuts off song prematurely)
  useEffect(() => {
    if (!isPlaying) return;
    const interval = setInterval(() => {
      setCurrentTime((prev) => {
        if (duration > 0 && prev >= duration) {
          return duration; // wait for natural YouTube onStateChange ended event
        }
        return prev + 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [isPlaying, duration]);

  // Handle YouTube Iframe API postMessages (real timestamps & legitimate ENDED events)
  useEffect(() => {
    const handleYouTubeMessage = (event: MessageEvent) => {
      try {
        let data = event.data;
        if (typeof data === 'string') {
          try {
            data = JSON.parse(data);
          } catch {
            return;
          }
        }

        // 1. Capture real timestamps and total duration emitted by YouTube API
        const pb = extractPlaybackInfo(data);
        if (pb) {
          if (typeof pb.currentTime === 'number') {
            setCurrentTime(pb.currentTime);
          }
          if (typeof pb.duration === 'number' && pb.duration > 0) {
            setDuration(pb.duration);
          }
        }

        // 2. Only advance when track truly ended
        if (isYouTubeEndedEvent(data)) {
          const action = decideAutoAdvanceAction(isLooping, isAutoAdvance);
          if (action === 'loop') {
            setCurrentTime(0);
            dispatchYouTubeCommand('hidden-youtube-audio-player', 'seekTo', [0, true]);
            dispatchYouTubeCommand('hidden-youtube-audio-player', 'playVideo');
            setIsPlaying(true);
          } else if (action === 'next') {
            const nextIdx = getNextTrackIndex(currentTrackIndex, TRACKS_DATA.length, isShuffle);
            setCurrentTrackIndex(nextIdx);
            setCurrentTime(0);
            setIsPlaying(true);
          } else {
            // Naturally finished song without auto-advance
            setIsPlaying(false);
            setCurrentTime(0);
          }
        }
      } catch {
        // Safe ignore non-player messages
      }
    };

    window.addEventListener('message', handleYouTubeMessage);
    return () => window.removeEventListener('message', handleYouTubeMessage);
  }, [currentTrackIndex, isShuffle, isLooping, isAutoAdvance]);

  return (
    <div className="relative min-h-screen text-[#D1C5CC] font-lora">
      {/*
        Responsive Background Architecture:
        - Landscape/Horizontal image (1920x1080) on Laptop/PC (orientation: landscape)
        - Portrait/Vertical image (1152x2048) on Phone/Mobile (orientation: portrait)
      */}
      <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden bg-[#16131F]">
        {BACKGROUND_MODES.map((mode) => {
          const isActive = backgroundMode === mode;
          return (
            <picture
              key={mode}
              aria-hidden={!isActive}
              data-bg-mode={mode}
              data-active={isActive ? 'true' : 'false'}
              className={`absolute inset-0 w-full h-full transition-opacity duration-1000 ease-in-out ${
                isActive ? 'opacity-100' : 'opacity-0'
              }`}
            >
              <source
                media="(orientation: landscape)"
                srcSet={BG_IMAGES[mode].desktop}
              />
              <img
                src={BG_IMAGES[mode].mobile}
                alt={`Ảnh nền chế độ ${BACKGROUND_MODE_LABELS[mode]}`}
                className={`w-full h-full object-cover object-center ${BG_IMAGES[mode].imgFilterClass}`}
              />
            </picture>
          );
        })}

        {/* Velvet Gothic Scrim & Vignette for WCAG AA readability while keeping Pinterest artwork visible */}
        <div
          className={`absolute inset-0 transition-colors duration-1000 ${
            backgroundMode === 'lullaby' || backgroundMode === 'nocturne'
              ? 'bg-gradient-to-b from-[#16131F]/62 via-[#16131F]/48 to-[#16131F]/72'
              : 'bg-gradient-to-b from-[#16131F]/72 via-[#16131F]/58 to-[#16131F]/78'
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
            onSelectUniverse={handleOpenUniverse}
            bookmarkedIds={bookmarkedIds}
            recentlyVisitedIds={recentlyVisitedIds}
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
            isLooping={isLooping}
            onToggleLoop={() => setIsLooping((prev) => !prev)}
            isAutoAdvance={isAutoAdvance}
            onToggleAutoAdvance={() => setIsAutoAdvance((prev) => !prev)}
            isAdaptiveNav={isAdaptiveNav}
            onToggleAdaptiveNav={() => setIsAdaptiveNav((prev) => !prev)}
            isVinylCrackle={isVinylCrackle}
            onToggleVinylCrackle={() => setIsVinylCrackle((prev) => !prev)}
            crackleVolume={crackleVolume}
            onChangeCrackleVolume={(val) => setCrackleVolume(val)}
            volume={volume}
            onChangeVolume={(val) => handleChangeVolume(val, true)}
            currentTime={currentTime}
            duration={duration}
            onSeek={handleSeek}
            currentSection={currentSection}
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
          onChangeVolume={(val) => handleChangeVolume(val, false)}
          currentTime={currentTime}
          duration={duration}
        />

        {/*
          Robust YouTube Audio Engine:
          Placed off-screen with standard non-zero dimensions (240x160) and tiny opacity,
          preventing modern browsers / YouTube from throttling or pausing audio.
          Maintains persistent iframe instance across track switches via loadVideoById.
        */}
        <div
          className="fixed -bottom-48 -right-48 w-60 h-40 opacity-[0.002] pointer-events-none z-[-50] overflow-hidden"
          aria-hidden="true"
        >
          <iframe
            id="hidden-youtube-audio-player"
            src={`https://www.youtube-nocookie.com/embed/${currentTrack.youtubeId}?enablejsapi=1&autoplay=0&playsinline=1&controls=0&disablekb=1&fs=0&rel=0`}
            title="Realm Background Audio"
            className="w-full h-full"
            allow="autoplay; encrypted-media"
            onLoad={() => {
              dispatchYouTubeListening('hidden-youtube-audio-player');
              setTimeout(() => {
                dispatchYouTubeListening('hidden-youtube-audio-player');
                syncAllAudioVolume(volume, crackleVolume);
                if (isPlaying) {
                  dispatchYouTubeCommand('hidden-youtube-audio-player', 'playVideo');
                }
              }, 400);
              setTimeout(() => {
                syncAllAudioVolume(volume, crackleVolume);
              }, 1200);
            }}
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
            <div className="pt-2 flex flex-wrap items-center justify-center gap-3 sm:gap-4 text-[11px] text-[#9A8B91]">
              <span>Ảnh nền tham chiếu:</span>
              {BACKGROUND_MODES.map((mode, idx) => (
                <React.Fragment key={mode}>
                  {idx > 0 && <span>·</span>}
                  <a
                    href={BG_IMAGES[mode].pinterestUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-[#F0D9E4] underline decoration-[#C1A0AC]/40 flex items-center gap-1"
                  >
                    <span>Pinterest {BACKGROUND_MODE_LABELS[mode]}</span>
                    <ExternalLink size={10} />
                  </a>
                </React.Fragment>
              ))}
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
