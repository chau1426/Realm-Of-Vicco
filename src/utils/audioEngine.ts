/**
 * Web Audio API Engine for REALM OF VICCO
 * Provides authentic vintage vinyl needle crackle simulation and volume chime feedback.
 */

class RealmAudioEngine {
  private ctx: AudioContext | null = null;
  private crackleNode: AudioNode | null = null;
  private crackleGain: GainNode | null = null;
  private isCracklePlaying = false;
  private crackleVolume = 0.25;

  private initContext() {
    if (typeof window === 'undefined') return;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  /**
   * Generates continuous authentic vintage vinyl needle noise:
   * subtle surface hiss (pink/brown noise) + occasional soft needle pops/clicks.
   */
  public startVinylCrackle(volume = 0.25) {
    this.initContext();
    if (!this.ctx) return;
    if (this.isCracklePlaying) {
      this.setCrackleVolume(volume);
      return;
    }

    this.crackleVolume = volume;

    // Buffer length: 4 seconds of procedural surface texture
    const bufferSize = this.ctx.sampleRate * 4;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);

    let lastOut = 0.0;
    for (let i = 0; i < bufferSize; i++) {
      // 1. Soft brownian surface dust hiss
      const white = Math.random() * 2 - 1;
      lastOut = (lastOut + 0.02 * white) / 1.02;
      let sample = lastOut * 0.12;

      // 2. Micro needle clicks and dust pops (occasional impulse spikes)
      if (Math.random() < 0.0018) {
        const popStrength = (Math.random() * 0.4 + 0.1) * (Math.random() > 0.5 ? 1 : -1);
        sample += popStrength;
      }

      data[i] = sample;
    }

    const noiseSource = this.ctx.createBufferSource();
    noiseSource.buffer = buffer;
    noiseSource.loop = true;

    // Highpass to eliminate heavy sub-rumble, keeping vintage turntable resonance
    const highpass = this.ctx.createBiquadFilter();
    highpass.type = 'highpass';
    highpass.frequency.value = 350;

    // Bandpass warmth
    const bandpass = this.ctx.createBiquadFilter();
    bandpass.type = 'lowpass';
    bandpass.frequency.value = 4200;

    const gain = this.ctx.createGain();
    gain.gain.value = this.crackleVolume;

    noiseSource.connect(highpass);
    highpass.connect(bandpass);
    bandpass.connect(gain);
    gain.connect(this.ctx.destination);

    noiseSource.start();

    this.crackleNode = noiseSource;
    this.crackleGain = gain;
    this.isCracklePlaying = true;
  }

  public stopVinylCrackle() {
    if (this.crackleNode) {
      try {
        (this.crackleNode as AudioBufferSourceNode).stop();
        this.crackleNode.disconnect();
      } catch {
        // Safe disconnect
      }
      this.crackleNode = null;
    }
    this.isCracklePlaying = false;
  }

  public setCrackleVolume(val: number) {
    this.crackleVolume = Math.max(0, Math.min(1, val));
    if (this.crackleGain && this.ctx) {
      try {
        this.crackleGain.gain.setValueAtTime(this.crackleVolume, this.ctx.currentTime);
      } catch {
        // Safe gain update
      }
    }
  }

  public isCrackleActive() {
    return this.isCracklePlaying;
  }

  /**
   * Plays a delicate celestial music-box chime when adjusting volume
   * Providing instant tactile audio feedback.
   */
  public playVolumeFeedbackChime(volume: number) {
    if (volume <= 0) return;
    try {
      this.initContext();
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const now = this.ctx.currentTime;
      // Soft gothic pentatonic frequency
      const freq = 440 + volume * 440;
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(Math.min(0.06, 0.08 * volume), now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.28);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.3);
    } catch {
      // safe fallback
    }
  }

  /**
   * Synthesizes 3 resonant knocks on a heavy Victorian oak manor door
   * using layered low-frequency wood resonance, dry knuckle noise bursts,
   * and a faint stone-corridor echo.
   */
  public playAntiqueDoorKnock(volume = 0.7) {
    const masterGain = Math.max(0, Math.min(1, volume));
    if (masterGain <= 0.01) return;

    try {
      this.initContext();
      if (!this.ctx) return;
      const ctx = this.ctx;
      const now = ctx.currentTime + 0.02;

      // 3 organic knocks with slight human timing & tonal variation
      const knocks = [
        { offset: 0.0, pitch: 148, gain: 0.95 },
        { offset: 0.23, pitch: 136, gain: 0.88 },
        { offset: 0.48, pitch: 142, gain: 1.0 },
      ];

      // Shared short white-noise buffer for knuckle impact
      const noiseLen = Math.floor(ctx.sampleRate * 0.06);
      const noiseBuffer = ctx.createBuffer(1, noiseLen, ctx.sampleRate);
      const noiseData = noiseBuffer.getChannelData(0);
      for (let i = 0; i < noiseLen; i++) {
        noiseData[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.012));
      }

      const triggerSingleKnock = (startTime: number, basePitch: number, level: number) => {
        // 1. Deep hollow oak body thud
        const bodyOsc = ctx.createOscillator();
        const bodyFilter = ctx.createBiquadFilter();
        const bodyGain = ctx.createGain();

        bodyOsc.type = 'triangle';
        bodyOsc.frequency.setValueAtTime(basePitch, startTime);
        bodyOsc.frequency.exponentialRampToValueAtTime(54, startTime + 0.11);

        bodyFilter.type = 'lowpass';
        bodyFilter.frequency.setValueAtTime(320, startTime);
        bodyFilter.Q.value = 3.2;

        const peak = 0.42 * masterGain * level;
        bodyGain.gain.setValueAtTime(0.0001, startTime);
        bodyGain.gain.linearRampToValueAtTime(peak, startTime + 0.006);
        bodyGain.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.16);

        bodyOsc.connect(bodyFilter);
        bodyFilter.connect(bodyGain);
        bodyGain.connect(ctx.destination);
        bodyOsc.start(startTime);
        bodyOsc.stop(startTime + 0.18);

        // 2. Dry wooden panel resonance (mid-low knock tone)
        const woodOsc = ctx.createOscillator();
        const woodGain = ctx.createGain();
        woodOsc.type = 'sine';
        woodOsc.frequency.setValueAtTime(basePitch * 2.15, startTime);
        woodOsc.frequency.exponentialRampToValueAtTime(basePitch * 0.85, startTime + 0.055);

        woodGain.gain.setValueAtTime(0.0001, startTime);
        woodGain.gain.linearRampToValueAtTime(0.18 * masterGain * level, startTime + 0.004);
        woodGain.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.07);

        woodOsc.connect(woodGain);
        woodGain.connect(ctx.destination);
        woodOsc.start(startTime);
        woodOsc.stop(startTime + 0.08);

        // 3. Crisp knuckle impact transient
        const noiseSrc = ctx.createBufferSource();
        noiseSrc.buffer = noiseBuffer;
        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.setValueAtTime(680, startTime);
        bp.Q.value = 2.0;

        const nGain = ctx.createGain();
        nGain.gain.setValueAtTime(0.28 * masterGain * level, startTime);
        nGain.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.05);

        noiseSrc.connect(bp);
        bp.connect(nGain);
        nGain.connect(ctx.destination);
        noiseSrc.start(startTime);
        noiseSrc.stop(startTime + 0.06);
      };

      for (const k of knocks) {
        triggerSingleKnock(now + k.offset, k.pitch, k.gain);
        // Subtle Victorian hall echo tail
        triggerSingleKnock(now + k.offset + 0.095, k.pitch * 0.94, k.gain * 0.18);
      }
    } catch {
      // safe fallback
    }
  }

  /**
   * Synthesizes an eerie antique bronze Gothic parlor bell chime
   * with authentic inharmonic metallic partials and a lingering decay tail.
   */
  public playAntiqueBellChime(volume = 0.7) {
    const masterGain = Math.max(0, Math.min(1, volume));
    if (masterGain <= 0.01) return;

    try {
      this.initContext();
      if (!this.ctx) return;
      const ctx = this.ctx;
      const now = ctx.currentTime + 0.01;

      const fundamental = 392.0; // G4 antique bronze parlor bell
      // Classic cast bronze bell inharmonic partial ratios
      const partials = [
        { ratio: 0.5, gain: 0.14, decay: 2.1 },   // deep hum tone
        { ratio: 1.0, gain: 0.24, decay: 1.85 },  // prime
        { ratio: 1.183, gain: 0.11, decay: 1.35 }, // minor-third Gothic tierce
        { ratio: 1.506, gain: 0.09, decay: 1.1 },  // fifth
        { ratio: 2.0, gain: 0.14, decay: 1.25 },   // nominal octave
        { ratio: 2.756, gain: 0.07, decay: 0.75 }, // metallic shimmer
        { ratio: 4.07, gain: 0.04, decay: 0.45 },  // upper bronze ring
      ];

      // Master bell output with gentle warm lowpass
      const master = ctx.createGain();
      master.gain.setValueAtTime(masterGain * 0.85, now);

      const warmth = ctx.createBiquadFilter();
      warmth.type = 'lowpass';
      warmth.frequency.setValueAtTime(3600, now);
      warmth.connect(master);
      master.connect(ctx.destination);

      partials.forEach((p, idx) => {
        const osc = ctx.createOscillator();
        const pGain = ctx.createGain();

        osc.type = 'sine';
        // Tiny detune on alternating partials gives real hand-cast bell beating
        const detuneHz = idx % 2 === 0 ? 0.6 : -0.5;
        osc.frequency.setValueAtTime(fundamental * p.ratio + detuneHz, now);

        pGain.gain.setValueAtTime(0.0001, now);
        pGain.gain.linearRampToValueAtTime(p.gain, now + 0.008);
        pGain.gain.exponentialRampToValueAtTime(0.0001, now + p.decay);

        osc.connect(pGain);
        pGain.connect(warmth);
        osc.start(now);
        osc.stop(now + p.decay + 0.05);
      });

      // Soft brass clapper strike transient
      const strikeLen = Math.floor(ctx.sampleRate * 0.03);
      const strikeBuf = ctx.createBuffer(1, strikeLen, ctx.sampleRate);
      const strikeData = strikeBuf.getChannelData(0);
      for (let i = 0; i < strikeLen; i++) {
        strikeData[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.005));
      }
      const strikeSrc = ctx.createBufferSource();
      strikeSrc.buffer = strikeBuf;
      const strikeFilter = ctx.createBiquadFilter();
      strikeFilter.type = 'bandpass';
      strikeFilter.frequency.setValueAtTime(2150, now);
      strikeFilter.Q.value = 3.0;
      const strikeGain = ctx.createGain();
      strikeGain.gain.setValueAtTime(0.16, now);
      strikeGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.03);

      strikeSrc.connect(strikeFilter);
      strikeFilter.connect(strikeGain);
      strikeGain.connect(master);
      strikeSrc.start(now);
      strikeSrc.stop(now + 0.035);
    } catch {
      // safe fallback
    }
  }

  /**
   * Plays the appropriate Gothic transition sound cue when switching realm sections.
   */
  public playSectionTransitionSound(type: 'knock' | 'bell', volume = 0.7) {
    if (type === 'knock') {
      this.playAntiqueDoorKnock(volume);
    } else {
      this.playAntiqueBellChime(volume);
    }
  }
}

export const realmAudio = new RealmAudioEngine();

/**
 * Dispatches an API command to YouTube iframes with enablejsapi=1
 */
export function dispatchYouTubeCommand(
  iframeIdOrElement: string | HTMLIFrameElement | null,
  command:
    | 'setVolume'
    | 'mute'
    | 'unMute'
    | 'playVideo'
    | 'pauseVideo'
    | 'seekTo'
    | 'loadVideoById'
    | 'cueVideoById'
    | 'stopVideo',
  args: (number | string | boolean)[] = []
) {
  if (typeof window === 'undefined') return;

  const iframe =
    typeof iframeIdOrElement === 'string'
      ? (document.getElementById(iframeIdOrElement) as HTMLIFrameElement | null)
      : iframeIdOrElement;

  if (!iframe || !iframe.contentWindow) return;

  try {
    const payload = JSON.stringify({
      event: 'command',
      func: command,
      args: args,
    });
    iframe.contentWindow.postMessage(payload, '*');
  } catch {
    // Cross-origin safe ignore
  }
}

/**
 * Registers with YouTube iframe to receive event messages (infoDelivery, onStateChange)
 */
export function dispatchYouTubeListening(iframeIdOrElement: string | HTMLIFrameElement | null) {
  if (typeof window === 'undefined') return;
  const iframe =
    typeof iframeIdOrElement === 'string'
      ? (document.getElementById(iframeIdOrElement) as HTMLIFrameElement | null)
      : iframeIdOrElement;

  if (!iframe || !iframe.contentWindow) return;

  try {
    iframe.contentWindow.postMessage(
      JSON.stringify({
        event: 'listening',
        id: iframe.id || 1,
        channel: 'widget',
      }),
      '*'
    );
  } catch {
    // Safe ignore
  }
}

/**
 * Synchronizes volume across all active sound sources:
 * - Master YouTube audio iframe (hidden-youtube-audio-player)
 * - Procedural Vinyl crackle audio
 */
export function syncAllAudioVolume(
  volume: number,
  crackleVolume = 0.25,
  withFeedbackChime = false
) {
  const clampedVol = Math.max(0, Math.min(1, volume));
  const volumePercent = Math.max(0, Math.min(100, Math.round(clampedVol * 100)));

  if (volumePercent === 0) {
    dispatchYouTubeCommand('hidden-youtube-audio-player', 'mute');
    dispatchYouTubeCommand('hidden-youtube-audio-player', 'setVolume', [0]);
  } else {
    dispatchYouTubeCommand('hidden-youtube-audio-player', 'unMute');
    dispatchYouTubeCommand('hidden-youtube-audio-player', 'setVolume', [volumePercent]);
  }

  // Update vinyl crackle gain immediately
  if (realmAudio.isCrackleActive()) {
    realmAudio.setCrackleVolume(crackleVolume * clampedVol);
  }

  // Play subtle feedback chime if requested
  if (withFeedbackChime && clampedVol > 0) {
    realmAudio.playVolumeFeedbackChime(clampedVol);
  }
}

export interface YouTubeIframePlayer {
  playVideo?: () => void;
  pauseVideo?: () => void;
  stopVideo?: () => void;
  seekTo?: (seconds: number, allowSeekAhead?: boolean) => void;
  loadVideoById?: (videoIdOrObj: string | { videoId: string; startSeconds?: number }, startSeconds?: number) => void;
  cueVideoById?: (videoIdOrObj: string | { videoId: string; startSeconds?: number }, startSeconds?: number) => void;
  mute?: () => void;
  unMute?: () => void;
  setVolume?: (volume: number) => void;
  getPlayerState?: () => number;
  getCurrentTime?: () => number;
  getDuration?: () => number;
  getVideoData?: () => { video_id?: string; title?: string; errorCode?: string | null };
  destroy?: () => void;
}

interface YTNamespace {
  Player: new (
    elementId: string,
    options: {
      events?: {
        onReady?: () => void;
        onStateChange?: (event: { data: number }) => void;
        onError?: (event: { data: number }) => void;
      };
    }
  ) => YouTubeIframePlayer;
}

let ytApiPromise: Promise<YTNamespace | null> | null = null;

/**
 * Loads https://www.youtube.com/iframe_api once so the app can attach YT.Player
 * to the existing #hidden-youtube-audio-player iframe for synchronous state/time polling.
 */
export function ensureYouTubeIframeAPI(): Promise<YTNamespace | null> {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return Promise.resolve(null);
  }

  const win = window as unknown as {
    YT?: YTNamespace;
    onYouTubeIframeAPIReady?: () => void;
  };

  if (win.YT && typeof win.YT.Player === 'function') {
    return Promise.resolve(win.YT);
  }

  if (ytApiPromise) {
    return ytApiPromise;
  }

  ytApiPromise = new Promise((resolve) => {
    const timeout = setTimeout(() => {
      resolve(win.YT && typeof win.YT.Player === 'function' ? win.YT : null);
    }, 6000);

    const prevReady = win.onYouTubeIframeAPIReady;
    win.onYouTubeIframeAPIReady = () => {
      clearTimeout(timeout);
      if (typeof prevReady === 'function') {
        try {
          prevReady();
        } catch {
          // ignore
        }
      }
      resolve(win.YT && typeof win.YT.Player === 'function' ? win.YT : null);
    };

    const existingScript = document.querySelector(
      'script[src*="youtube.com/iframe_api"]'
    );
    if (!existingScript) {
      const script = document.createElement('script');
      script.src = 'https://www.youtube.com/iframe_api';
      script.async = true;
      script.onerror = () => {
        clearTimeout(timeout);
        resolve(null);
      };
      document.head.appendChild(script);
    }
  });

  return ytApiPromise;
}
