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
  shouldAdvancePlaybackClock,
  reconcilePlayerState,
  buildYouTubeEmbedUrl,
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
  const [ytPlayerState, setYtPlayerState] = useState<number | null>(null);
  const [playbackStatus, setPlaybackStatus] = useState<
    'idle' | 'loading' | 'playing' | 'paused' | 'buffering' | 'error'
  >('idle');
  const [isShuffle, setIsShuffle] = useState(false);
  const [isLooping, setIsLooping] = useState(false);
  const [isAutoAdvance, setIsAutoAdvance] = useState(true);
  const [isAdaptiveNav, setIsAdaptiveNav] = useState(false);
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
  const initialTrackIdRef = useRef(currentTrack.youtubeId);
  const prevTrackIdRef = useRef(currentTrack.youtubeId);
  const isPlayingRef = useRef(isPlaying);
  const ytPlayerStateRef = useRef<number | null>(ytPlayerState);
  const volumeRef = useRef(volume);
  const crackleVolumeRef = useRef(crackleVolume);
  const currentTrackRef = useRef(currentTrack);
  const hasHandshakeRef = useRef(false);
  const startupGraceUntilRef = useRef(0);
  const lastTrackSwitchAtRef = useRef(0);
  const lastPlaybackHeartbeatRef = useRef(0);
  const hasMountedPlaybackRef = useRef(false);

  isPlayingRef.current = isPlaying;
  ytPlayerStateRef.current = ytPlayerState;
  volumeRef.current = volume;
  crackleVolumeRef.current = crackleVolume;
  currentTrackRef.current = currentTrack;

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

  // Handle Vinyl Crackle audio toggling with intensity (only while audio is actively playing or starting)
  useEffect(() => {
    if (isVinylCrackle && isPlaying && ytPlayerState !== 2 && playbackStatus !== 'error') {
      realmAudio.startVinylCrackle(crackleVolume * volume);
    } else {
      realmAudio.stopVinylCrackle();
    }
  }, [isVinylCrackle, isPlaying, ytPlayerState, playbackStatus, volume, crackleVolume]);

  // Unified track transition & Play/Pause command dispatch (prevents playVideo/loadVideoById race conditions)
  useEffect(() => {
    const trackChanged = prevTrackIdRef.current !== currentTrack.youtubeId;
    if (trackChanged) {
      prevTrackIdRef.current = currentTrack.youtubeId;
      lastTrackSwitchAtRef.current = Date.now();
      hasMountedPlaybackRef.current = true;
      setCurrentTime(0);
      setDuration(currentTrack.defaultDuration || 200);
      setYtPlayerState(null);

      if (isPlaying) {
        startupGraceUntilRef.current = Date.now() + 5000;
        setPlaybackStatus('loading');
        dispatchYouTubeListening('hidden-youtube-audio-player');
        dispatchYouTubeCommand('hidden-youtube-audio-player', 'loadVideoById', [
          currentTrack.youtubeId,
        ]);
        dispatchYouTubeCommand('inline-youtube-audio-player', 'loadVideoById', [
          currentTrack.youtubeId,
        ]);
      } else {
        startupGraceUntilRef.current = 0;
        setPlaybackStatus('idle');
        dispatchYouTubeCommand('hidden-youtube-audio-player', 'cueVideoById', [
          currentTrack.youtubeId,
        ]);
        dispatchYouTubeCommand('inline-youtube-audio-player', 'cueVideoById', [
          currentTrack.youtubeId,
        ]);
      }

      const t1 = setTimeout(() => {
        dispatchYouTubeListening('hidden-youtube-audio-player');
        syncAllAudioVolume(volumeRef.current, crackleVolumeRef.current);
      }, 300);
      const t2 = setTimeout(() => {
        syncAllAudioVolume(volumeRef.current, crackleVolumeRef.current);
      }, 850);
      return () => {
        clearTimeout(t1);
        clearTimeout(t2);
      };
    }

    if (!hasMountedPlaybackRef.current) {
      hasMountedPlaybackRef.current = true;
      return;
    }

    if (isPlaying) {
      startupGraceUntilRef.current = Date.now() + 5000;
      setPlaybackStatus((prev) => (prev === 'playing' ? 'playing' : 'loading'));
      dispatchYouTubeListening('hidden-youtube-audio-player');
      dispatchYouTubeCommand('hidden-youtube-audio-player', 'playVideo');
      dispatchYouTubeCommand('inline-youtube-audio-player', 'playVideo');
      const t1 = setTimeout(() => syncAllAudioVolume(volumeRef.current, crackleVolumeRef.current), 200);
      const t2 = setTimeout(() => syncAllAudioVolume(volumeRef.current, crackleVolumeRef.current), 800);
      return () => {
        clearTimeout(t1);
        clearTimeout(t2);
      };
    } else {
      startupGraceUntilRef.current = 0;
      setPlaybackStatus((prev) => (prev === 'error' ? 'error' : 'paused'));
      dispatchYouTubeCommand('hidden-youtube-audio-player', 'pauseVideo');
      dispatchYouTubeCommand('inline-youtube-audio-player', 'pauseVideo');
    }
  }, [currentTrack.youtubeId, currentTrack.defaultDuration, isPlaying]);

  // Startup / autoplay block watchdog: if Play was clicked but YouTube never enters PLAYING/BUFFERING, stop gracefully
  useEffect(() => {
    if (!isPlaying) return;
    if (ytPlayerState === 1 || ytPlayerState === 3) return;

    const watchdog = setTimeout(() => {
      if (isPlayingRef.current && ytPlayerStateRef.current !== 1 && ytPlayerStateRef.current !== 3) {
        setIsPlaying(false);
        setPlaybackStatus('paused');
      }
    }, 6000);

    return () => clearTimeout(watchdog);
  }, [isPlaying, ytPlayerState, currentTrack.youtubeId]);

  // Periodic handshake retry until YouTube IFrame API confirms listening registration
  useEffect(() => {
    if (hasHandshakeRef.current) return;
    const interval = setInterval(() => {
      if (hasHandshakeRef.current) {
        clearInterval(interval);
        return;
      }
      dispatchYouTubeListening('hidden-youtube-audio-player');
    }, 450);

    return () => clearInterval(interval);
  }, []);

  // Handle Adaptive Navigation: update track when navigating if enabled (never interrupt when opening Music Room)
  const handleNavigate = (section: 'foyer' | 'multiverse' | 'music' | 'chronicles') => {
    setCurrentSection(section);
    if (isAdaptiveNav && section !== 'music') {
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
    setIsPlaying((prev) => {
      const next = !prev;
      if (next) {
        startupGraceUntilRef.current = Date.now() + 5000;
        setPlaybackStatus('loading');
      } else {
        startupGraceUntilRef.current = 0;
        setPlaybackStatus('paused');
      }
      return next;
    });
  };

  const handleNextTrack = () => {
    const nextIdx = getNextTrackIndex(currentTrackIndex, TRACKS_DATA.length, isShuffle);
    startupGraceUntilRef.current = Date.now() + 5000;
    setCurrentTrackIndex(nextIdx);
    setCurrentTime(0);
    setIsPlaying(true);
  };

  const handlePrevTrack = () => {
    const prevIdx =
      (currentTrackIndex - 1 + TRACKS_DATA.length) % TRACKS_DATA.length;
    startupGraceUntilRef.current = Date.now() + 5000;
    setCurrentTrackIndex(prevIdx);
    setCurrentTime(0);
    setIsPlaying(true);
  };

  const handleSelectTrack = (index: number) => {
    startupGraceUntilRef.current = Date.now() + 5000;
    setCurrentTrackIndex(index);
    setCurrentTime(0);
    setIsPlaying(true);
  };

  const handlePlayThemeSong = (youtubeId: string, _title: string, _artist: string) => {
    const existingIndex = TRACKS_DATA.findIndex((t) => t.youtubeId === youtubeId);
    if (existingIndex >= 0) {
      setCurrentTrackIndex(existingIndex);
    }
    startupGraceUntilRef.current = Date.now() + 5000;
    setCurrentTime(0);
    setIsPlaying(true);
  };

  // Scrub or jump to specific timestamp in track
  const handleSeek = (newTime: number) => {
    const clamped = Math.max(0, Math.min(duration, newTime));
    setCurrentTime(clamped);
    lastPlaybackHeartbeatRef.current = Date.now();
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



  // Sync browser/OS MediaSession metadata & actions so media keys stay aligned
  useEffect(() => {
    if (typeof navigator === 'undefined' || !('mediaSession' in navigator)) return;
    try {
      if (typeof MediaMetadata !== 'undefined') {
        navigator.mediaSession.metadata = new MediaMetadata({
          title: currentTrack.title,
          artist: currentTrack.artist,
          album: 'Realm of Vicco — Gramophone Archive',
        });
      }
      navigator.mediaSession.playbackState =
        isPlaying && ytPlayerState === 1 ? 'playing' : 'paused';
      navigator.mediaSession.setActionHandler('play', () => setIsPlaying(true));
      navigator.mediaSession.setActionHandler('pause', () => setIsPlaying(false));
      navigator.mediaSession.setActionHandler('nexttrack', () => {
        const nextIdx = getNextTrackIndex(currentTrackIndex, TRACKS_DATA.length, isShuffle);
        startupGraceUntilRef.current = Date.now() + 5000;
        setCurrentTrackIndex(nextIdx);
        setCurrentTime(0);
        setIsPlaying(true);
      });
      navigator.mediaSession.setActionHandler('previoustrack', () => {
        const prevIdx = (currentTrackIndex - 1 + TRACKS_DATA.length) % TRACKS_DATA.length;
        startupGraceUntilRef.current = Date.now() + 5000;
        setCurrentTrackIndex(prevIdx);
        setCurrentTime(0);
        setIsPlaying(true);
      });
    } catch {
      // Safe ignore if browser restricts MediaSession
    }
  }, [currentTrack.title, currentTrack.artist, currentTrackIndex, isPlaying, ytPlayerState, isShuffle]);

  // Playback progress clock: ONLY runs when YouTube confirms audio is actively PLAYING (playerState === 1)
  useEffect(() => {
    if (!shouldAdvancePlaybackClock(isPlaying, ytPlayerState)) return;
    const interval = setInterval(() => {
      // Stop advancing if YouTube stopped sending playback heartbeats for > 3.5s
      if (
        lastPlaybackHeartbeatRef.current > 0 &&
        Date.now() - lastPlaybackHeartbeatRef.current > 3500
      ) {
        return;
      }
      setCurrentTime((prev) => {
        if (duration > 0 && prev >= duration) {
          return duration; // wait for natural YouTube onStateChange ended event
        }
        return prev + 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [isPlaying, ytPlayerState, duration]);

  // Handle YouTube Iframe API postMessages (real timestamps, playerState sync, & legitimate ENDED events)
  useEffect(() => {
    const handleYouTubeMessage = (event: MessageEvent) => {
      try {
        // Ignore messages from inline preview or PortalModal iframes so they never corrupt master playback
        const hiddenIframe = document.getElementById(
          'hidden-youtube-audio-player'
        ) as HTMLIFrameElement | null;
        if (hiddenIframe?.contentWindow && event.source && event.source !== hiddenIframe.contentWindow) {
          return;
        }

        let data = event.data;
        if (typeof data === 'string') {
          try {
            data = JSON.parse(data);
          } catch {
            return;
          }
        }

        const pb = extractPlaybackInfo(data);
        if (!pb) return;

        hasHandshakeRef.current = true;

        if (pb.isReady) {
          syncAllAudioVolume(volumeRef.current, crackleVolumeRef.current);
          if (isPlayingRef.current && ytPlayerStateRef.current !== 1) {
            if (currentTrackRef.current.youtubeId !== initialTrackIdRef.current) {
              dispatchYouTubeCommand('hidden-youtube-audio-player', 'loadVideoById', [
                currentTrackRef.current.youtubeId,
              ]);
            } else {
              dispatchYouTubeCommand('hidden-youtube-audio-player', 'playVideo');
            }
          }
        }

        if (pb.errorCode !== undefined) {
          setYtPlayerState(-1);
          setPlaybackStatus('error');
          setIsPlaying(false);
          return;
        }

        // Ignore stale currentTime from previous track immediately after track switch
        const justSwitched = Date.now() - lastTrackSwitchAtRef.current < 700;
        if (typeof pb.currentTime === 'number') {
          if (!justSwitched || pb.currentTime < 3) {
            setCurrentTime(pb.currentTime);
            if (pb.playerState === 1 || ytPlayerStateRef.current === 1) {
              lastPlaybackHeartbeatRef.current = Date.now();
            }
          }
        }
        if (typeof pb.duration === 'number' && pb.duration > 0) {
          setDuration(pb.duration);
        }

        if (typeof pb.playerState === 'number') {
          setYtPlayerState(pb.playerState);

          if (pb.playerState === 1) {
            lastPlaybackHeartbeatRef.current = Date.now();
            startupGraceUntilRef.current = 0;
            setPlaybackStatus('playing');
          } else if (pb.playerState === 3) {
            setPlaybackStatus('buffering');
          } else if (pb.playerState === 0) {
            // Handled below via isYouTubeEndedEvent
          } else {
            const inGrace = Date.now() < startupGraceUntilRef.current;
            const reconciled = reconcilePlayerState({
              isPlaying: isPlayingRef.current,
              playerState: pb.playerState,
              inStartupGrace: inGrace,
            });
            if (!reconciled.nextIsPlaying && isPlayingRef.current) {
              setIsPlaying(false);
              setPlaybackStatus('paused');
            }
          }
        }

        // Only advance when track truly ended
        if (isYouTubeEndedEvent(data)) {
          const action = decideAutoAdvanceAction(isLooping, isAutoAdvance);
          if (action === 'loop') {
            startupGraceUntilRef.current = Date.now() + 5000;
            setCurrentTime(0);
            setYtPlayerState(3);
            setPlaybackStatus('loading');
            dispatchYouTubeCommand('hidden-youtube-audio-player', 'seekTo', [0, true]);
            dispatchYouTubeCommand('hidden-youtube-audio-player', 'playVideo');
            setIsPlaying(true);
          } else if (action === 'next') {
            const nextIdx = getNextTrackIndex(currentTrackIndex, TRACKS_DATA.length, isShuffle);
            startupGraceUntilRef.current = Date.now() + 5000;
            setCurrentTrackIndex(nextIdx);
            setCurrentTime(0);
            setIsPlaying(true);
          } else {
            // Naturally finished song without auto-advance
            setIsPlaying(false);
            setPlaybackStatus('idle');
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
            playbackStatus={playbackStatus}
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
          Persistent Master YouTube Audio Engine:
          Kept inside the viewport with >= 200x113 dimensions and non-zero opacity (0.01) behind z-40 UI,
          preventing modern browsers / YouTube from suspending off-screen media iframes.
          Immutable src ensures the iframe NEVER reloads across track switches (uses loadVideoById).
        */}
        <div
          className="fixed bottom-4 left-4 w-[200px] h-[113px] opacity-[0.01] pointer-events-none z-0 overflow-hidden"
          aria-hidden="true"
        >
          <iframe
            id="hidden-youtube-audio-player"
            src={buildYouTubeEmbedUrl(initialTrackIdRef.current, {
              autoplay: false,
              mute: false,
              controls: false,
              origin: typeof window !== 'undefined' ? window.location.origin : undefined,
            })}
            title="Realm Background Audio"
            className="w-full h-full"
            allow="autoplay; encrypted-media"
            onLoad={() => {
              hasHandshakeRef.current = false;
              dispatchYouTubeListening('hidden-youtube-audio-player');
              setTimeout(() => {
                dispatchYouTubeListening('hidden-youtube-audio-player');
                syncAllAudioVolume(volumeRef.current, crackleVolumeRef.current);
                if (isPlayingRef.current) {
                  if (currentTrackRef.current.youtubeId !== initialTrackIdRef.current) {
                    dispatchYouTubeCommand('hidden-youtube-audio-player', 'loadVideoById', [
                      currentTrackRef.current.youtubeId,
                    ]);
                  } else {
                    dispatchYouTubeCommand('hidden-youtube-audio-player', 'playVideo');
                  }
                }
              }, 400);
              setTimeout(() => {
                syncAllAudioVolume(volumeRef.current, crackleVolumeRef.current);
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
