/**
 * Web Audio API Engine for REALM OF VICCO
 * Provides authentic vintage vinyl needle crackle simulation and ethereal ambient tone generator.
 */

class RealmAudioEngine {
  private ctx: AudioContext | null = null;
  private crackleNode: AudioNode | null = null;
  private crackleGain: GainNode | null = null;
  private isCracklePlaying = false;
  private crackleVolume = 0.25;

  private initContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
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
    if (this.isCracklePlaying) return;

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
      this.crackleGain.gain.setValueAtTime(this.crackleVolume, this.ctx.currentTime);
    }
  }

  public isCrackleActive() {
    return this.isCracklePlaying;
  }
}

export const realmAudio = new RealmAudioEngine();
