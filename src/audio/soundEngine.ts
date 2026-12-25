import { GameSettings, MusicMood, SfxType } from '../types/game';

class SoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private musicGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;

  private currentMood: MusicMood = 'silence';
  private schedulerId: number | null = null;
  private droneNodes: AudioNode[] = [];
  private stepIndex = 0;
  private isDropped = false;

  private settings: GameSettings = {
    textSpeed: 3,
    masterVolume: 0.75,
    musicVolume: 0.65,
    sfxVolume: 0.8,
    muted: false,
    autoAdvance: false,
  };

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();

      this.masterGain = this.ctx.createGain();
      this.musicGain = this.ctx.createGain();
      this.sfxGain = this.ctx.createGain();

      this.musicGain.connect(this.masterGain);
      this.sfxGain.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);

      this.applyVolumes();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public unlock() {
    this.ensureContext();
  }

  public updateSettings(next: GameSettings) {
    this.settings = next;
    this.applyVolumes();
  }

  private applyVolumes() {
    if (!this.ctx || !this.masterGain || !this.musicGain || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    const master = this.settings.muted ? 0 : this.settings.masterVolume;
    this.masterGain.gain.setTargetAtTime(master, now, 0.05);
    this.musicGain.gain.setTargetAtTime(
      this.isDropped ? 0 : this.settings.musicVolume,
      now,
      0.08
    );
    this.sfxGain.gain.setTargetAtTime(this.settings.sfxVolume, now, 0.05);
  }

  public setMood(mood: MusicMood) {
    if (mood === this.currentMood && this.schedulerId !== null) return;
    this.currentMood = mood;
    this.stopMusicLoop();

    if (mood === 'silence') return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    this.stepIndex = 0;

    if (mood === 'collapse' || mood === 'truth_void' || mood === 'tension') {
      this.startDrone(mood);
    }

    const intervalMs =
      mood === 'warm_days' || mood === 'romantic_evening'
        ? 1100
        : mood === 'school_breeze' || mood === 'store_cozy'
        ? 950
        : mood === 'subtle_drift'
        ? 1150
        : mood === 'tension'
        ? 1350
        : mood === 'collapse'
        ? 1600
        : mood === 'truth_void'
        ? 2100
        : 1250;

    this.playStep(mood);
    this.schedulerId = window.setInterval(() => {
      this.playStep(mood);
    }, intervalMs);
  }

  public triggerMusicDrop(durationMs = 1600) {
    if (!this.ctx || !this.musicGain) return;
    this.isDropped = true;
    this.musicGain.gain.setValueAtTime(0, this.ctx.currentTime);
    window.setTimeout(() => {
      this.isDropped = false;
      this.applyVolumes();
    }, durationMs);
  }

  private stopMusicLoop() {
    if (this.schedulerId !== null) {
      window.clearInterval(this.schedulerId);
      this.schedulerId = null;
    }
    this.droneNodes.forEach((node) => {
      try {
        if ('stop' in node && typeof (node as OscillatorNode).stop === 'function') {
          (node as OscillatorNode).stop();
        }
        node.disconnect();
      } catch {
        // ignore already stopped
      }
    });
    this.droneNodes = [];
  }

  private startDrone(mood: MusicMood) {
    const ctx = this.ctx;
    if (!ctx || !this.musicGain) return;

    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc1.type = 'sine';
    osc2.type = 'triangle';
    const baseFreq = mood === 'truth_void' ? 55 : mood === 'collapse' ? 61.7 : 73.4;
    osc1.frequency.value = baseFreq;
    osc2.frequency.value = mood === 'collapse' ? baseFreq * 1.498 : baseFreq * 1.012;

    filter.type = 'lowpass';
    filter.frequency.value = mood === 'truth_void' ? 190 : 280;

    gain.gain.value = mood === 'tension' ? 0.08 : 0.14;

    osc1.connect(filter);
    osc2.connect(filter);
    filter.connect(gain);
    gain.connect(this.musicGain);

    osc1.start();
    osc2.start();
    this.droneNodes.push(osc1, osc2, filter, gain);
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType,
    volume: number,
    detuneCents = 0,
    attack = 0.04
  ) {
    const ctx = this.ctx;
    if (!ctx || !this.musicGain || this.isDropped) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (detuneCents !== 0) {
      osc.detune.setValueAtTime(detuneCents, now);
    }

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1600, now);
    filter.frequency.exponentialRampToValueAtTime(480, now + duration);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + attack);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.musicGain);

    osc.start(now);
    osc.stop(now + duration + 0.05);
  }

  private playStep(mood: MusicMood) {
    if (!this.ctx || this.ctx.state !== 'running' || this.isDropped) return;
    const s = this.stepIndex++;

    // Warm, cozy Fmaj7 - Dm7 - Bbmaj7 - C6 progressions for Days 1-4
    if (mood === 'warm_days' || mood === 'romantic_evening') {
      const chords = [
        [174.61, 220.0, 261.63, 329.63], // Fmaj7
        [146.83, 220.0, 261.63, 349.23], // Dm7
        [233.08, 293.66, 349.23, 440.0], // Bbmaj7
        [130.81, 196.0, 261.63, 329.63], // C6/G
      ];
      const chord = chords[Math.floor(s / 4) % chords.length];
      const note = chord[s % 4];
      this.playTone(note, 1.8, 'sine', 0.11, 0, 0.05);
      if (s % 4 === 0) {
        this.playTone(chord[0] / 2, 2.8, 'triangle', 0.07, 0, 0.12);
      }
      if (mood === 'romantic_evening' && s % 2 === 1) {
        this.playTone(note * 2, 1.4, 'sine', 0.045, 3, 0.08);
      }
      return;
    }

    if (mood === 'school_breeze' || mood === 'store_cozy') {
      const melody = [261.63, 293.66, 329.63, 392.0, 329.63, 293.66, 220.0, 261.63];
      const bass = [130.81, 146.83, 174.61, 196.0];
      const n = melody[s % melody.length];
      this.playTone(n, 0.9, 'triangle', 0.085, 0, 0.02);
      if (s % 2 === 0) {
        this.playTone(bass[(s / 2) % bass.length], 1.6, 'sine', 0.075, 0, 0.05);
      }
      return;
    }

    if (mood === 'subtle_drift') {
      // Slightly detuned nostalgia with occasional minor 2nd rub
      const notes = [261.63, 311.13, 349.23, 392.0, 277.18, 261.63, 220.0, 246.94];
      const n = notes[s % notes.length];
      const detune = s % 5 === 0 ? -18 : 6;
      this.playTone(n, 1.6, 'sine', 0.085, detune, 0.06);
      if (s % 7 === 0) {
        this.playTone(n * 1.059, 1.2, 'triangle', 0.03, -12, 0.1);
      }
      return;
    }

    if (mood === 'tension') {
      const notes = [220.0, 233.08, 207.65, 196.0, 220.0, 164.81];
      if (s % 3 !== 2) {
        this.playTone(notes[s % notes.length], 2.1, 'sine', 0.08, -14, 0.12);
      }
      return;
    }

    if (mood === 'collapse') {
      const clusters = [146.83, 155.56, 207.65, 293.66, 138.59, 311.13];
      const freq = clusters[s % clusters.length];
      this.playTone(freq, 2.2, 'triangle', 0.07, (s % 2 === 0 ? 1 : -1) * 24, 0.03);
      if (s % 3 === 0) {
        this.playTone(freq * 1.414, 1.4, 'sine', 0.045, -18, 0.02);
      }
      return;
    }

    if (mood === 'truth_void') {
      // Sparse hollow bell notes
      const notes = [293.66, 220.0, 261.63, 196.0];
      if (s % 2 === 0) {
        this.playTone(notes[(s / 2) % notes.length], 3.2, 'sine', 0.065, -8, 0.25);
      }
      return;
    }

    if (mood === 'ending_melancholy' || mood === 'ending_real') {
      const scale =
        mood === 'ending_real'
          ? [261.63, 329.63, 392.0, 493.88, 392.0, 329.63]
          : [220.0, 261.63, 329.63, 293.66, 246.94, 220.0];
      this.playTone(scale[s % scale.length], 2.0, 'sine', 0.09, 0, 0.05);
    }
  }

  public playTypeTick(erratic = false) {
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain || this.settings.muted) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = erratic ? 'square' : 'sine';
    const base = erratic ? 240 + Math.random() * 420 : 520 + Math.random() * 80;
    osc.frequency.setValueAtTime(base, now);
    gain.gain.setValueAtTime(erratic ? 0.03 : 0.022, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.032);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.035);
  }

  public playSfx(type: SfxType | 'click' | 'choice') {
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain || this.settings.muted) return;
    const now = ctx.currentTime;

    if (type === 'click') {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(640, now);
      osc.frequency.exponentialRampToValueAtTime(420, now + 0.05);
      g.gain.setValueAtTime(0.08, now);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.055);
      osc.connect(g);
      g.connect(this.sfxGain);
      osc.start(now);
      osc.stop(now + 0.06);
      return;
    }

    if (type === 'choice' || type === 'chime') {
      [523.25, 659.25].forEach((f, i) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(f, now + i * 0.06);
        g.gain.setValueAtTime(0.09, now + i * 0.06);
        g.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.06 + 0.3);
        osc.connect(g);
        g.connect(this.sfxGain!);
        osc.start(now + i * 0.06);
        osc.stop(now + i * 0.06 + 0.32);
      });
      return;
    }

    if (type === 'bike') {
      // Soft 125cc motorcycle hum
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const g = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(68, now);
      osc.frequency.linearRampToValueAtTime(118, now + 0.45);
      osc.frequency.linearRampToValueAtTime(84, now + 1.1);
      filter.type = 'lowpass';
      filter.frequency.value = 260;
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.14, now + 0.15);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 1.15);
      osc.connect(filter);
      filter.connect(g);
      g.connect(this.sfxGain);
      osc.start(now);
      osc.stop(now + 1.2);
      return;
    }

    if (type === 'static' || type === 'crack') {
      const bufferSize = ctx.sampleRate * (type === 'crack' ? 0.25 : 0.18);
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.35));
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buffer;
      const filter = ctx.createBiquadFilter();
      filter.type = type === 'crack' ? 'highpass' : 'bandpass';
      filter.frequency.value = type === 'crack' ? 1800 : 1100;
      const g = ctx.createGain();
      g.gain.setValueAtTime(type === 'crack' ? 0.35 : 0.18, now);
      g.gain.exponentialRampToValueAtTime(0.0001, now + (type === 'crack' ? 0.25 : 0.18));
      noise.connect(filter);
      filter.connect(g);
      g.connect(this.sfxGain);
      noise.start(now);
      return;
    }

    if (type === 'heartbeat') {
      [0, 0.22].forEach((offset, idx) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(idx === 0 ? 64 : 52, now + offset);
        osc.frequency.exponentialRampToValueAtTime(30, now + offset + 0.16);
        g.gain.setValueAtTime(0.28, now + offset);
        g.gain.exponentialRampToValueAtTime(0.0001, now + offset + 0.18);
        osc.connect(g);
        g.connect(this.sfxGain!);
        osc.start(now + offset);
        osc.stop(now + offset + 0.2);
      });
      return;
    }

    if (type === 'error') {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(220, now);
      osc.frequency.setValueAtTime(165, now + 0.08);
      g.gain.setValueAtTime(0.11, now);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.24);
      osc.connect(g);
      g.connect(this.sfxGain);
      osc.start(now);
      osc.stop(now + 0.25);
      return;
    }

    if (type === 'door' || type === 'drop') {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(140, now);
      osc.frequency.exponentialRampToValueAtTime(48, now + 0.18);
      g.gain.setValueAtTime(0.18, now);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);
      osc.connect(g);
      g.connect(this.sfxGain);
      osc.start(now);
      osc.stop(now + 0.24);
    }
  }
}

export const soundEngine = new SoundEngine();
