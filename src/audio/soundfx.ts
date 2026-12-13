import type { SynthVoiceId } from '../data/upgradesData';

/**
 * Web Audio anime synthesizer shared across the 3D Cosmic Intro and interactive React UI.
 * Includes a live AnalyserNode for spectrum visuals and optional ambient starlight pad.
 */
class SoundFXEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private analyser: AnalyserNode | null = null;
  private ambientNodes: { osc1: OscillatorNode; osc2: OscillatorNode; gain: GainNode } | null = null;
  private muted = false;

  private ensureContext(): AudioContext | null {
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.value = this.muted ? 0 : 1;
        this.analyser = this.ctx.createAnalyser();
        this.analyser.fftSize = 64;
        this.analyser.smoothingTimeConstant = 0.78;
        this.masterGain.connect(this.analyser);
        this.analyser.connect(this.ctx.destination);
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  private getOutputNode(): AudioNode | null {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return null;
    return this.masterGain;
  }

  public getAnalyser(): AnalyserNode | null {
    return this.analyser;
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(muted ? 0 : 1, this.ctx.currentTime, 0.03);
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public setAmbienceEnabled(enabled: boolean): void {
    if (!enabled) {
      if (this.ambientNodes && this.ctx) {
        const { osc1, osc2, gain } = this.ambientNodes;
        const now = this.ctx.currentTime;
        gain.gain.setTargetAtTime(0.0001, now, 0.15);
        osc1.stop(now + 0.5);
        osc2.stop(now + 0.5);
        this.ambientNodes = null;
      }
      return;
    }

    if (this.ambientNodes) return;
    const ctx = this.ensureContext();
    const out = this.getOutputNode();
    if (!ctx || !out) return;

    const now = ctx.currentTime;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(540, now);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0005, now);
    gain.gain.linearRampToValueAtTime(0.038, now + 0.8);

    const osc1 = ctx.createOscillator();
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(196, now); // G3 warm bed

    const osc2 = ctx.createOscillator();
    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(293.66, now); // D4 fifth

    osc1.connect(filter);
    osc2.connect(filter);
    filter.connect(gain);
    gain.connect(out);

    osc1.start(now);
    osc2.start(now);
    this.ambientNodes = { osc1, osc2, gain };
  }

  public playEpisodeJingle(): void {
    const ctx = this.ensureContext();
    const out = this.getOutputNode();
    if (!ctx || !out || this.muted) return;
    const now = ctx.currentTime;
    const notes = [
      { freq: 523.25, time: 0.0, dur: 0.14 },
      { freq: 659.25, time: 0.11, dur: 0.14 },
      { freq: 783.99, time: 0.22, dur: 0.14 },
      { freq: 1046.5, time: 0.34, dur: 0.24 },
      { freq: 880.0, time: 0.56, dur: 0.16 },
      { freq: 1046.5, time: 0.72, dur: 0.62 },
      { freq: 1318.51, time: 0.74, dur: 0.62 },
      { freq: 1567.98, time: 0.77, dur: 0.62 },
    ];

    notes.forEach((n) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(n.freq, now + n.time);

      const overtone = ctx.createOscillator();
      const overGain = ctx.createGain();
      overtone.type = 'sine';
      overtone.frequency.setValueAtTime(n.freq * 2, now + n.time);

      gain.gain.setValueAtTime(0.001, now + n.time);
      gain.gain.linearRampToValueAtTime(0.18, now + n.time + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + n.time + n.dur);

      overGain.gain.setValueAtTime(0.001, now + n.time);
      overGain.gain.linearRampToValueAtTime(0.06, now + n.time + 0.01);
      overGain.gain.exponentialRampToValueAtTime(0.001, now + n.time + n.dur * 0.75);

      osc.connect(gain);
      gain.connect(out);
      overtone.connect(overGain);
      overGain.connect(out);

      osc.start(now + n.time);
      osc.stop(now + n.time + n.dur + 0.05);
      overtone.start(now + n.time);
      overtone.stop(now + n.time + n.dur + 0.05);
    });
  }

  public playWarpWhoosh(): void {
    const ctx = this.ensureContext();
    const out = this.getOutputNode();
    if (!ctx || !out || this.muted) return;
    const now = ctx.currentTime;
    const duration = 2.6;
    const sampleCount = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < sampleCount; i++) {
      data[i] = (Math.random() * 2 - 1) * 0.45;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.setValueAtTime(2.6, now);
    filter.frequency.setValueAtTime(200, now);
    filter.frequency.exponentialRampToValueAtTime(1500, now + 1.85);
    filter.frequency.exponentialRampToValueAtTime(420, now + duration);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.11, now + 0.7);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(out);
    noise.start(now);
    noise.stop(now + duration);

    for (let i = 0; i < 6; i++) {
      const t = now + 0.28 + i * 0.36;
      const tickOsc = ctx.createOscillator();
      const tickGain = ctx.createGain();
      tickOsc.type = 'sine';
      tickOsc.frequency.setValueAtTime(i % 2 === 0 ? 1320 : 1046, t);
      tickGain.gain.setValueAtTime(0.001, t);
      tickGain.gain.linearRampToValueAtTime(0.06, t + 0.005);
      tickGain.gain.exponentialRampToValueAtTime(0.0008, t + 0.08);
      tickOsc.connect(tickGain);
      tickGain.connect(out);
      tickOsc.start(t);
      tickOsc.stop(t + 0.1);
    }
  }

  public playPortalChime(): void {
    const ctx = this.ensureContext();
    const out = this.getOutputNode();
    if (!ctx || !out || this.muted) return;
    const now = ctx.currentTime;
    const freqs = [587.33, 739.99, 880, 1174.66, 1479.98, 1760];
    freqs.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, now + idx * 0.055);
      gain.gain.setValueAtTime(0.001, now + idx * 0.055);
      gain.gain.linearRampToValueAtTime(0.095, now + idx * 0.055 + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + idx * 0.055 + 1.05);
      osc.connect(gain);
      gain.connect(out);
      osc.start(now + idx * 0.055);
      osc.stop(now + idx * 0.055 + 1.15);
    });
  }

  public playArrivalFanfare(): void {
    const ctx = this.ensureContext();
    const out = this.getOutputNode();
    if (!ctx || !out || this.muted) return;
    const now = ctx.currentTime;
    const notes = [
      { freq: 783.99, t: 0.0, d: 0.18 },
      { freq: 987.77, t: 0.12, d: 0.18 },
      { freq: 1174.66, t: 0.24, d: 0.22 },
      { freq: 1567.98, t: 0.36, d: 0.72 },
      { freq: 1975.53, t: 0.38, d: 0.72 },
    ];
    notes.forEach(({ freq, t, d }) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + t);
      gain.gain.setValueAtTime(0.001, now + t);
      gain.gain.linearRampToValueAtTime(0.11, now + t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + t + d);
      osc.connect(gain);
      gain.connect(out);
      osc.start(now + t);
      osc.stop(now + t + d + 0.05);
    });
  }

  public playBellDing(): void {
    const ctx = this.ensureContext();
    const out = this.getOutputNode();
    if (!ctx || !out || this.muted) return;
    const now = ctx.currentTime;
    [1567.98, 2349.32, 3135.96].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(i === 0 ? 0.12 : 0.04, now + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.62);
      osc.connect(gain);
      gain.connect(out);
      osc.start(now);
      osc.stop(now + 0.68);
    });
  }

  public playGadgetPull(): void {
    const ctx = this.ensureContext();
    const out = this.getOutputNode();
    if (!ctx || !out || this.muted) return;
    const now = ctx.currentTime;
    [523.25, 659.25, 783.99, 1046.5, 1318.51].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + i * 0.045);
      gain.gain.setValueAtTime(0.001, now + i * 0.045);
      gain.gain.linearRampToValueAtTime(0.09, now + i * 0.045 + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.045 + 0.36);
      osc.connect(gain);
      gain.connect(out);
      osc.start(now + i * 0.045);
      osc.stop(now + i * 0.045 + 0.4);
    });
  }

  public playEraChord(eraId: string): void {
    const ctx = this.ensureContext();
    const out = this.getOutputNode();
    if (!ctx || !out || this.muted) return;

    const chordMap: Record<string, number[]> = {
      'nerima-1970': [440, 554.37, 659.25], // Warm A major
      'hill-1989': [493.88, 659.25, 783.99], // Breezy Em7
      'obs-2026': [523.25, 659.25, 987.77], // Bright Cmaj7
      'matsushiba-2112': [587.33, 880, 1174.66], // Electric D5+octave
      'nebula-2198': [659.25, 987.77, 1479.98], // Cosmic E9 harp
    };
    const freqs = chordMap[eraId] ?? chordMap['obs-2026'];
    const now = ctx.currentTime;
    freqs.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, now + idx * 0.09);
      gain.gain.setValueAtTime(0.001, now + idx * 0.09);
      gain.gain.linearRampToValueAtTime(0.08, now + idx * 0.09 + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + idx * 0.09 + 1.15);
      osc.connect(gain);
      gain.connect(out);
      osc.start(now + idx * 0.09);
      osc.stop(now + idx * 0.09 + 1.25);
    });
  }

  public playMusicBoxNote(freq: number, voice: SynthVoiceId = 'musicbox'): void {
    const ctx = this.ensureContext();
    const out = this.getOutputNode();
    if (!ctx || !out || this.muted) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const overtone = ctx.createOscillator();
    const gain = ctx.createGain();
    const overGain = ctx.createGain();

    if (voice === 'bell') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);
      overtone.type = 'sine';
      overtone.frequency.setValueAtTime(freq * 2.5, now);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.14, now + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.72);

      overGain.gain.setValueAtTime(0.001, now);
      overGain.gain.linearRampToValueAtTime(0.05, now + 0.006);
      overGain.gain.exponentialRampToValueAtTime(0.0008, now + 0.38);
    } else if (voice === 'marimba') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq * 0.5, now);
      overtone.type = 'sine';
      overtone.frequency.setValueAtTime(freq, now);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.17, now + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);

      overGain.gain.setValueAtTime(0.001, now);
      overGain.gain.linearRampToValueAtTime(0.04, now + 0.005);
      overGain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
    } else if (voice === 'pad') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);
      overtone.type = 'triangle';
      overtone.frequency.setValueAtTime(freq * 0.5, now);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.11, now + 0.09);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.85);

      overGain.gain.setValueAtTime(0.001, now);
      overGain.gain.linearRampToValueAtTime(0.06, now + 0.09);
      overGain.gain.exponentialRampToValueAtTime(0.0008, now + 0.8);
    } else {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);
      overtone.type = 'triangle';
      overtone.frequency.setValueAtTime(freq * 2, now);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.14, now + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.46);

      overGain.gain.setValueAtTime(0.001, now);
      overGain.gain.linearRampToValueAtTime(0.035, now + 0.008);
      overGain.gain.exponentialRampToValueAtTime(0.0008, now + 0.25);
    }

    osc.connect(gain);
    gain.connect(out);
    overtone.connect(overGain);
    overGain.connect(out);

    const stopAt = voice === 'pad' || voice === 'bell' ? 0.92 : 0.52;
    osc.start(now);
    osc.stop(now + stopAt);
    overtone.start(now);
    overtone.stop(now + stopAt);
  }
}

export const sfx = new SoundFXEngine();
