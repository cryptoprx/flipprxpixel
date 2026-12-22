export type MusicMood = 'normal' | 'paused' | 'overdrive' | 'boss';

export type SoundEffect =
  // User's custom signature samples (preserved 100%!)
  | 'death'
  | 'fart'
  | 'huh'
  // Core movement & physics
  | 'jump'
  | 'doubleJump'
  | 'bounce'
  | 'land'
  | 'footstep'
  // Hero abilities
  | 'flip'
  | 'dash'
  | 'turboBoost'
  | 'slamDive'
  | 'slamImpact'
  // Collectibles, crates & combat
  | 'coin'
  | 'comboUp'
  | 'stomp'
  | 'splash'
  | 'shoot'
  | 'break'
  | 'crumbleShake'
  | 'crateHit'
  | 'powerup'
  | 'waterPickup'
  | 'overdrive'
  | 'ambush'
  | 'checkpoint'
  // Market portal & chart mini-game
  | 'portalEnter'
  | 'chartTick'
  | 'chartTickRed'
  | 'bullRun'
  | 'bearTrap'
  // Boss encounters
  | 'gateSlam'
  | 'bossWarning'
  | 'bossRoar'
  | 'bossShoot'
  | 'bossJump'
  | 'bossSlam'
  | 'bossStun'
  | 'bossHit'
  | 'bossEnrage'
  | 'bossExplosion'
  // Stage victory, countdown & UI
  | 'flagSlide'
  | 'rocketLaunch'
  | 'firework'
  | 'celebration'
  | 'grandVictory'
  | 'countdown'
  | 'countdownGo'
  | 'uiClick'
  | 'charSelect'
  | 'gameStart'
  | 'pause'
  | 'unpause'
  | 'gameOver';

export class SoundManager {
  private audioCtx: AudioContext | null = null;
  private sfxMaster: GainNode | null = null;
  private whiteNoiseBuf: AudioBuffer | null = null;
  private retroNoiseBuf: AudioBuffer | null = null;
  private bgMusic: HTMLAudioElement | null = null;
  private pool: Record<string, HTMLAudioElement> = {};
  private buffers: Record<string, AudioBuffer> = {};
  private buffersLoading = false;
  private lastPlayed: Record<string, number> = {};
  private footstepToggle = false;
  public musicEnabled = true;
  public sfxEnabled = true;
  public musicStarted = false;
  private hiddenPaused = false;
  private currentMood: MusicMood = 'normal';

  get enabled(): boolean {
    return this.musicEnabled || this.sfxEnabled;
  }

  initMusic() {
    if (typeof window === 'undefined') return;
    if (!this.bgMusic) {
      const audio = new Audio('/flip.mp3');
      audio.loop = true;
      audio.volume = 0.28;
      audio.preservesPitch = false;
      this.bgMusic = audio;
    }
  }

  private preloadSfxBuffers() {
    if (this.buffersLoading || typeof window === 'undefined') return;
    const ctx = this.getCtx();
    if (!ctx) return;
    this.buffersLoading = true;

    const files = ['/bro.mp3', '/fart.mp3', '/huh.mp3'];
    for (const src of files) {
      fetch(src)
        .then((res) => (res.ok ? res.arrayBuffer() : null))
        .then((arr) => (arr && this.audioCtx ? this.audioCtx.decodeAudioData(arr) : null))
        .then((buf) => {
          if (buf) this.buffers[src] = buf;
        })
        .catch(() => {});
    }
  }

  destroy() {
    if (this.bgMusic) {
      this.bgMusic.pause();
      this.bgMusic.currentTime = 0;
    }
    if (this.audioCtx && this.audioCtx.state !== 'closed') {
      this.audioCtx.close().catch(() => {});
    }
    this.sfxMaster = null;
    this.whiteNoiseBuf = null;
    this.retroNoiseBuf = null;
  }

  setMusicEnabled(enabled: boolean) {
    this.musicEnabled = enabled;
    if (!this.bgMusic) return;
    if (enabled && !this.hiddenPaused) {
      this.bgMusic
        .play()
        .then(() => {
          this.musicStarted = true;
          this.applyMoodToMusic();
        })
        .catch(() => {});
    } else {
      this.bgMusic.pause();
    }
  }

  setSfxEnabled(enabled: boolean) {
    this.sfxEnabled = enabled;
  }

  setEnabled(enabled: boolean) {
    this.setSfxEnabled(enabled);
    this.setMusicEnabled(enabled);
  }

  setMusicMood(mood: MusicMood) {
    if (this.currentMood === mood) return;
    this.currentMood = mood;
    this.applyMoodToMusic();
  }

  private applyMoodToMusic() {
    if (!this.bgMusic) return;
    if (this.currentMood === 'paused') {
      this.bgMusic.volume = 0.11;
      this.bgMusic.playbackRate = 0.96;
    } else if (this.currentMood === 'overdrive') {
      this.bgMusic.volume = 0.32;
      this.bgMusic.playbackRate = 1.08;
    } else if (this.currentMood === 'boss') {
      this.bgMusic.volume = 0.31;
      this.bgMusic.playbackRate = 1.04;
    } else {
      this.bgMusic.volume = 0.28;
      this.bgMusic.playbackRate = 1.0;
    }
  }

  tryStartMusic() {
    if (this.hiddenPaused) return;
    this.preloadSfxBuffers();
    if (this.audioCtx && this.audioCtx.state === 'suspended') {
      this.audioCtx.resume().catch(() => {});
    }
    if (!this.musicEnabled || !this.bgMusic) return;
    if (!this.musicStarted || this.bgMusic.paused) {
      this.bgMusic
        .play()
        .then(() => {
          this.musicStarted = true;
          this.applyMoodToMusic();
        })
        .catch(() => {});
    }
  }

  onVisibilityChange(hidden: boolean) {
    this.hiddenPaused = hidden;
    if (hidden) {
      if (this.bgMusic && !this.bgMusic.paused) {
        this.bgMusic.pause();
      }
      if (this.audioCtx && this.audioCtx.state === 'running') {
        this.audioCtx.suspend().catch(() => {});
      }
    } else {
      if (this.musicEnabled && this.musicStarted) {
        this.bgMusic?.play().catch(() => {});
      }
      if (this.audioCtx && this.audioCtx.state === 'suspended') {
        this.audioCtx.resume().catch(() => {});
      }
    }
  }

  private getCtx(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.audioCtx) {
      const AC =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AC) {
        const ctx = new AC();
        this.audioCtx = ctx;

        // Pro Master SFX Bus: Gain -> Soft Warmth Lowpass -> DynamicsCompressor -> Destination
        // Prevents clipping/buzzing when explosions, coins & stomps stack simultaneously!
        const master = ctx.createGain();
        master.gain.value = 0.92;

        const warmth = ctx.createBiquadFilter();
        warmth.type = 'lowpass';
        warmth.frequency.value = 9200;
        warmth.Q.value = 0.7;

        const comp = ctx.createDynamicsCompressor();
        comp.threshold.value = -14;
        comp.knee.value = 18;
        comp.ratio.value = 6;
        comp.attack.value = 0.003;
        comp.release.value = 0.12;

        master.connect(warmth);
        warmth.connect(comp);
        comp.connect(ctx.destination);
        this.sfxMaster = master;

        this.buildNoiseBuffers(ctx);
      }
    }
    if (this.audioCtx && this.audioCtx.state === 'suspended') {
      this.audioCtx.resume().catch(() => {});
    }
    return this.audioCtx;
  }

  private buildNoiseBuffers(ctx: AudioContext) {
    const sr = ctx.sampleRate;
    const len = sr; // 1 second reusable buffers (zero GC per sound!)

    // Smooth white noise (water spritz, fireworks, wind, rocket thrusters)
    const white = ctx.createBuffer(1, len, sr);
    const wd = white.getChannelData(0);
    for (let i = 0; i < len; i++) {
      wd[i] = Math.random() * 2 - 1;
    }
    this.whiteNoiseBuf = white;

    // 16-bit stepped LFSR-style retro noise (crunchy SNES/Genesis impacts & explosions!)
    const retro = ctx.createBuffer(1, len, sr);
    const rd = retro.getChannelData(0);
    let hold = 0;
    let lfsr = 0x7fff;
    const step = Math.max(2, Math.round(sr / 11025));
    for (let i = 0; i < len; i++) {
      if (i % step === 0) {
        const bit = ((lfsr >> 0) ^ (lfsr >> 1)) & 1;
        lfsr = (lfsr >> 1) | (bit << 14);
        hold = (lfsr & 1 ? 1 : -1) * (0.65 + ((lfsr >> 2) & 7) / 20);
      }
      rd[i] = hold;
    }
    this.retroNoiseBuf = retro;
  }

  private playSample(src: string, volume: number) {
    const ctx = this.getCtx();
    const buf = this.buffers[src];
    if (ctx && buf) {
      try {
        const source = ctx.createBufferSource();
        const gain = ctx.createGain();
        source.buffer = buf;
        gain.gain.value = volume;
        source.connect(gain);
        gain.connect(ctx.destination);
        source.start(0);
        return;
      } catch {}
    }
    if (!this.pool[src]) {
      this.pool[src] = new Audio(src);
    }
    const el = this.pool[src];
    el.volume = volume;
    el.currentTime = 0;
    el.play().catch(() => {});
  }

  play(type: SoundEffect | string, combo = 1) {
    if (!this.sfxEnabled || this.hiddenPaused) return;

    // Preserve user's signature custom MP3 sounds untouched!
    if (type === 'death') {
      this.playSample('/bro.mp3', 0.55);
      return;
    }
    if (type === 'fart') {
      this.playSample('/fart.mp3', 0.58);
      return;
    }
    if (type === 'huh') {
      this.playSample('/huh.mp3', 0.68);
      return;
    }

    const ctx = this.getCtx();
    const out = this.sfxMaster;
    if (!ctx || !out) return;

    // Prevent harsh stacking when multiple bricks/coins trigger in the same physics frame
    const nowMs = performance.now();
    const minGap =
      type === 'break' || type === 'stomp' || type === 'splash'
        ? 38
        : type === 'coin'
          ? 24
          : type === 'footstep'
            ? 85
            : 0;
    if (minGap > 0) {
      const prev = this.lastPlayed[type] || 0;
      if (nowMs - prev < minGap) return;
      this.lastPlayed[type] = nowMs;
    }

    const now = ctx.currentTime;
    const jitter = (pct = 0.03) => 1 + (Math.random() * 2 - 1) * pct;

    // Layered filtered synth voice with smooth micro-attack (no digital clicks!)
    const voice = (
      f0: number,
      f1: number,
      dur: number,
      vol: number,
      wave: OscillatorType = 'square',
      delay = 0,
      opts?: {
        lp?: number;
        lpEnd?: number;
        bp?: number;
        q?: number;
        detune?: number;
        attack?: number;
        hold?: number;
      }
    ) => {
      const t0 = now + delay;
      const tEnd = t0 + dur;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = wave;
      if (opts?.detune) osc.detune.setValueAtTime(opts.detune, t0);

      const safeF0 = Math.max(24, f0);
      const safeF1 = Math.max(24, f1);
      osc.frequency.setValueAtTime(safeF0, t0);
      if (safeF1 !== safeF0) {
        osc.frequency.exponentialRampToValueAtTime(safeF1, tEnd);
      }

      const atk = Math.min(dur * 0.35, opts?.attack ?? 0.004);
      const holdDur = opts?.hold ? Math.min(dur - atk, opts.hold) : 0;
      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.linearRampToValueAtTime(vol, t0 + atk);
      if (holdDur > 0) {
        gain.gain.setValueAtTime(vol, t0 + atk + holdDur);
      }
      gain.gain.exponentialRampToValueAtTime(0.001, tEnd);

      if (opts?.lp || opts?.bp) {
        const flt = ctx.createBiquadFilter();
        flt.type = opts.bp ? 'bandpass' : 'lowpass';
        const c0 = Math.max(40, opts.bp ?? opts.lp ?? 2400);
        flt.frequency.setValueAtTime(c0, t0);
        if (opts.lpEnd) {
          flt.frequency.exponentialRampToValueAtTime(Math.max(40, opts.lpEnd), tEnd);
        }
        flt.Q.value = opts.q ?? 1.2;
        osc.connect(flt);
        flt.connect(gain);
      } else {
        osc.connect(gain);
      }

      gain.connect(out);
      osc.start(t0);
      osc.stop(tEnd + 0.015);
    };

    // Filtered white or 16-bit crunchy retro noise burst
    const noise = (
      dur: number,
      vol: number,
      delay = 0,
      opts?: {
        retro?: boolean;
        type?: BiquadFilterType;
        freq?: number;
        freqEnd?: number;
        q?: number;
        attack?: number;
      }
    ) => {
      const buf = opts?.retro ? this.retroNoiseBuf : this.whiteNoiseBuf;
      if (!buf) return;
      const t0 = now + delay;
      const tEnd = t0 + dur;
      const src = ctx.createBufferSource();
      src.buffer = buf;

      const flt = ctx.createBiquadFilter();
      flt.type = opts?.type ?? 'bandpass';
      const f0 = Math.max(40, opts?.freq ?? 1200);
      flt.frequency.setValueAtTime(f0, t0);
      if (opts?.freqEnd) {
        flt.frequency.exponentialRampToValueAtTime(Math.max(40, opts.freqEnd), tEnd);
      }
      flt.Q.value = opts?.q ?? 1.1;

      const gain = ctx.createGain();
      const atk = Math.min(dur * 0.3, opts?.attack ?? 0.003);
      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.linearRampToValueAtTime(vol, t0 + atk);
      gain.gain.exponentialRampToValueAtTime(0.001, tEnd);

      src.connect(flt);
      flt.connect(gain);
      gain.connect(out);
      // Randomize playback offset so consecutive bursts never sound identical
      const offset = Math.random() * Math.max(0, 0.95 - dur);
      src.start(t0, offset, dur + 0.01);
    };

    // Punchy sub-bass thump for impacts, slams & explosions
    const subPunch = (f0: number, f1: number, dur: number, vol: number, delay = 0) => {
      voice(f0, f1, dur, vol, 'sine', delay, { attack: 0.002 });
      voice(f0 * 1.5, f1 * 1.2, dur * 0.7, vol * 0.45, 'triangle', delay, {
        lp: 650,
        attack: 0.002,
      });
    };

    // Fast harmonized 16-bit note helper
    const note = (
      freq: number,
      dur: number,
      vol: number,
      delay: number,
      wave: OscillatorType = 'square',
      lp = 3600
    ) => {
      voice(freq, freq, dur, vol, wave, delay, { lp, hold: dur * 0.38, attack: 0.004 });
    };

    switch (type) {
      // === CORE MOVEMENT & PHYSICS ===
      case 'jump': {
        const j = jitter(0.035);
        voice(175 * j, 470 * j, 0.11, 0.19, 'triangle', 0);
        voice(350 * j, 760 * j, 0.09, 0.11, 'square', 0.005, { lp: 2600 });
        noise(0.025, 0.07, 0, { type: 'highpass', freq: 1800, q: 0.8 });
        break;
      }

      case 'doubleJump': {
        const j = jitter(0.025);
        voice(310 * j, 660 * j, 0.12, 0.17, 'triangle', 0);
        voice(465 * j, 990 * j, 0.11, 0.12, 'square', 0.012, { lp: 3400 });
        noise(0.07, 0.1, 0, { type: 'bandpass', freq: 1200, freqEnd: 3200, q: 1.8 });
        break;
      }

      case 'bounce': {
        // Elastic Pump-Pad hydraulic boing!
        voice(135, 520, 0.08, 0.24, 'triangle', 0);
        voice(320, 880, 0.17, 0.22, 'sine', 0.055);
        voice(640, 1280, 0.14, 0.11, 'square', 0.06, { lp: 3200 });
        noise(0.045, 0.1, 0, { retro: true, type: 'bandpass', freq: 900, freqEnd: 2400 });
        break;
      }

      case 'land': {
        const j = jitter(0.05);
        subPunch(125 * j, 44, 0.075, 0.2, 0);
        noise(0.05, 0.11, 0, { retro: true, type: 'lowpass', freq: 720, freqEnd: 180 });
        break;
      }

      case 'footstep': {
        // Ultra-subtle tactile 16-bit stride tap (alternates left/right foot pitch)
        this.footstepToggle = !this.footstepToggle;
        const base = this.footstepToggle ? 1050 : 880;
        noise(0.024, 0.055, 0, {
          retro: true,
          type: 'bandpass',
          freq: base * jitter(0.06),
          q: 2.2,
        });
        voice(this.footstepToggle ? 115 : 98, 52, 0.022, 0.045, 'triangle', 0);
        break;
      }

      // === HERO SIGNATURE ABILITIES ===
      case 'dash':
      case 'flip': {
        // Sleek cyber-slice Shadow Dash whoosh + neon glint
        noise(0.14, 0.18, 0, { type: 'bandpass', freq: 520, freqEnd: 3600, q: 1.5 });
        voice(540, 175, 0.13, 0.15, 'sawtooth', 0, { lp: 2200, lpEnd: 520 });
        voice(880, 1480, 0.09, 0.09, 'triangle', 0.02);
        break;
      }

      case 'turboBoost': {
        // High-rev synth turbine sprint burst
        voice(210, 740, 0.18, 0.16, 'sawtooth', 0, { lp: 1800, lpEnd: 4200 });
        voice(315, 1110, 0.16, 0.11, 'square', 0.015, { lp: 3200 });
        noise(0.16, 0.12, 0, { type: 'bandpass', freq: 900, freqEnd: 3800, q: 2.0 });
        break;
      }

      case 'slamDive': {
        // Tank Meteor Slam descending jet whistle
        voice(760, 155, 0.22, 0.18, 'sawtooth', 0, { lp: 2800, lpEnd: 600 });
        voice(775, 162, 0.22, 0.12, 'triangle', 0);
        noise(0.18, 0.13, 0, { type: 'bandpass', freq: 2200, freqEnd: 420, q: 1.6 });
        break;
      }

      case 'slamImpact': {
        // Tank Earth-Shattering Meteor Shockwave!
        subPunch(145, 28, 0.28, 0.42, 0);
        noise(0.24, 0.3, 0, { retro: true, type: 'lowpass', freq: 1800, freqEnd: 150, q: 1.4 });
        voice(260, 58, 0.16, 0.2, 'sawtooth', 0.01, { lp: 1100, lpEnd: 220 });
        break;
      }

      // === COLLECTIBLES, CRATES & COMBAT ===
      case 'coin': {
        // Iconic crisp 16-bit glassy dual-chime rising smoothly with combo
        const step = Math.min(10, Math.max(0, combo - 1));
        const mult = Math.pow(2, step / 18); // Musical micro-climb up to +6.6 semitones
        const b5 = 987.77 * mult;
        const e6 = 1318.51 * mult;
        note(b5, 0.055, 0.15, 0, 'square', 4200);
        note(b5 * 2, 0.05, 0.06, 0, 'triangle', 5000);
        note(e6, 0.16, 0.17, 0.052, 'square', 4600);
        note(e6 * 1.5, 0.14, 0.07, 0.052, 'triangle', 6000);
        break;
      }

      case 'comboUp': {
        // Sparkling X5 / X10 combo chime
        const freqs = [1046.5, 1318.5, 1568.0, 2093.0];
        freqs.forEach((f, i) => {
          note(f, 0.11, 0.12, i * 0.036, 'triangle', 6000);
          note(f, 0.09, 0.07, i * 0.036, 'square', 4400);
        });
        break;
      }

      case 'stomp': {
        const j = jitter(0.05);
        subPunch(220 * j, 62, 0.11, 0.3, 0);
        noise(0.055, 0.18, 0, { retro: true, type: 'bandpass', freq: 1400, freqEnd: 380, q: 1.2 });
        voice(240 * j, 470 * j, 0.09, 0.14, 'triangle', 0.035);
        break;
      }

      case 'splash': {
        // Pressurized hydro-splash enemy pop!
        const j = jitter(0.06);
        noise(0.12, 0.2, 0, { type: 'bandpass', freq: 2400 * j, freqEnd: 520, q: 1.8 });
        voice(360 * j, 960 * j, 0.09, 0.14, 'sine', 0.01);
        voice(220 * j, 95, 0.08, 0.14, 'triangle', 0);
        break;
      }

      case 'shoot': {
        // Crisp pressurized water-blaster pulse + water spritz
        const j = jitter(0.045);
        voice(680 * j, 210 * j, 0.085, 0.15, 'triangle', 0);
        voice(920 * j, 340 * j, 0.06, 0.09, 'square', 0, { lp: 2800 });
        noise(0.045, 0.11, 0, { type: 'highpass', freq: 2200, q: 1.2 });
        break;
      }

      case 'break': {
        // Crunchy 2-stage armored crate shatter
        const j = jitter(0.05);
        subPunch(195 * j, 52, 0.12, 0.26, 0);
        noise(0.14, 0.25, 0, { retro: true, type: 'lowpass', freq: 2400, freqEnd: 260, q: 1.1 });
        noise(0.07, 0.14, 0.065, { retro: true, type: 'bandpass', freq: 1500, freqEnd: 500 });
        break;
      }

      case 'crumbleShake': {
        noise(0.075, 0.11, 0, { retro: true, type: 'bandpass', freq: 720, freqEnd: 380, q: 1.6 });
        voice(135, 85, 0.06, 0.09, 'triangle', 0);
        break;
      }

      case 'crateHit': {
        // Tactile arcade F-crate knock + bright airdrop ping
        subPunch(280, 120, 0.055, 0.2, 0);
        note(587.33, 0.07, 0.14, 0.02, 'square', 3600);
        note(880, 0.14, 0.16, 0.07, 'square', 4200);
        note(1174.66, 0.15, 0.1, 0.07, 'triangle', 5500);
        break;
      }

      case 'powerup':
      case 'waterPickup': {
        // Pressurized hydro-blaster unlock + glowing synth triad
        noise(0.11, 0.14, 0, { type: 'bandpass', freq: 1100, freqEnd: 3400, q: 1.6 });
        const arp = [440, 554.37, 659.25, 880, 1108.73];
        arp.forEach((f, i) => {
          note(f, 0.12, 0.15, i * 0.052, 'square', 3800);
          note(f * 0.5, 0.12, 0.09, i * 0.052, 'triangle', 2400);
        });
        break;
      }

      case 'overdrive': {
        // Diamond Overdrive Helmet — dazzling 16-bit crystalline surge!
        const notes = [523.25, 659.25, 783.99, 987.77, 1046.5, 1318.51];
        notes.forEach((f, i) => {
          note(f, 0.15, 0.15, i * 0.048, 'square', 4800);
          note(f * 1.5, 0.16, 0.08, i * 0.048 + 0.01, 'triangle', 6400);
        });
        noise(0.22, 0.12, 0.02, { type: 'bandpass', freq: 1600, freqEnd: 5200, q: 2.2 });
        break;
      }

      case 'ambush': {
        // Cheeky minor-key Bear Ambush trap sting!
        const trap = [622.25, 587.33, 523.25, 392.0];
        trap.forEach((f, i) => {
          voice(f, f * 0.94, 0.095, 0.18, 'sawtooth', i * 0.068, { lp: 1900 });
        });
        subPunch(150, 58, 0.16, 0.22, 0.2);
        break;
      }

      case 'checkpoint': {
        // GRID FLIPPED! Warm neon beacon activation chord
        const chime = [523.25, 783.99, 987.77, 1174.66, 1567.98];
        chime.forEach((f, i) => {
          note(f, i === 4 ? 0.28 : 0.1, 0.15, i * 0.052, 'square', 4200);
          note(f * 0.5, i === 4 ? 0.3 : 0.1, 0.11, i * 0.052, 'triangle', 2600);
        });
        break;
      }

      // === MARKET PORTAL & CHART MINI-GAME ===
      case 'portalEnter': {
        // Sci-fi cyber-vortex warp sweep
        voice(190, 960, 0.22, 0.16, 'sawtooth', 0, { lp: 1800, lpEnd: 4600, detune: -12 });
        voice(195, 975, 0.22, 0.16, 'triangle', 0, { detune: 12 });
        voice(960, 260, 0.26, 0.15, 'sine', 0.2);
        voice(320, 1280, 0.25, 0.12, 'triangle', 0.22);
        noise(0.36, 0.14, 0, { type: 'bandpass', freq: 420, freqEnd: 3200, q: 2.8 });
        break;
      }

      case 'chartTick': {
        // Bullish rising terminal candle ping
        const f = 660 * Math.pow(1.08, Math.min(6, combo));
        note(f, 0.075, 0.15, 0, 'triangle', 4500);
        note(f * 1.5, 0.08, 0.09, 0.02, 'square', 4200);
        break;
      }

      case 'chartTickRed': {
        // Bearish tense low terminal blip
        voice(310, 235, 0.09, 0.16, 'sawtooth', 0, { lp: 1400 });
        break;
      }

      case 'bullRun': {
        // Triumphant 2X Bull Run power chord!
        const chord = [523.25, 659.25, 783.99, 1046.5];
        chord.forEach((f, i) => {
          note(f, 0.36, 0.14, i * 0.035, 'square', 4400);
          note(f * 0.5, 0.38, 0.1, i * 0.035, 'triangle', 2600);
        });
        noise(0.24, 0.12, 0.05, { type: 'bandpass', freq: 1400, freqEnd: 4800, q: 2.0 });
        break;
      }

      case 'bearTrap': {
        // Menacing Bear Trap alarm + bass drop
        voice(220, 155.56, 0.24, 0.22, 'sawtooth', 0, { lp: 1500 });
        voice(155.56, 98, 0.3, 0.24, 'sawtooth', 0.22, { lp: 1100 });
        subPunch(130, 38, 0.32, 0.3, 0.18);
        break;
      }

      // === BOSS ENCOUNTERS ===
      case 'gateSlam': {
        // Heavy iron arena gate lock!
        subPunch(115, 34, 0.26, 0.36, 0);
        noise(0.18, 0.24, 0, { retro: true, type: 'bandpass', freq: 950, freqEnd: 260, q: 2.0 });
        voice(1180, 820, 0.16, 0.12, 'square', 0.01, { bp: 1400, q: 4 });
        break;
      }

      case 'bossWarning': {
        // Intense 16-bit Boss Danger Klaxon
        for (let i = 0; i < 2; i++) {
          const d = i * 0.32;
          voice(210, 310, 0.14, 0.2, 'sawtooth', d, { lp: 1600 });
          voice(310, 175, 0.14, 0.22, 'sawtooth', d + 0.14, { lp: 1400 });
          subPunch(105, 58, 0.14, 0.18, d);
        }
        break;
      }

      case 'bossRoar': {
        // Deep cyber-monster dual-detuned growl + noise roar
        voice(142, 46, 0.48, 0.26, 'sawtooth', 0, { lp: 920, lpEnd: 260, detune: -18 });
        voice(148, 43, 0.48, 0.24, 'sawtooth', 0.02, { lp: 880, lpEnd: 220, detune: 18 });
        subPunch(110, 34, 0.44, 0.28, 0);
        noise(0.42, 0.18, 0.02, { retro: true, type: 'bandpass', freq: 620, freqEnd: 190, q: 1.5 });
        break;
      }

      case 'bossShoot': {
        // Menacing venom spit / Red-Candle plasma blast
        const j = jitter(0.05);
        voice(460 * j, 105, 0.18, 0.22, 'sawtooth', 0, { lp: 2400, lpEnd: 420 });
        voice(240 * j, 78, 0.16, 0.16, 'square', 0.01, { lp: 1200 });
        noise(0.14, 0.16, 0, { retro: true, type: 'bandpass', freq: 1800, freqEnd: 380, q: 1.4 });
        break;
      }

      case 'bossJump': {
        // Heavy booming Overlord leap
        subPunch(95, 42, 0.16, 0.28, 0);
        voice(110, 275, 0.2, 0.18, 'sawtooth', 0.02, { lp: 950 });
        noise(0.14, 0.14, 0, { type: 'lowpass', freq: 850, freqEnd: 220 });
        break;
      }

      case 'bossSlam': {
        // Colossal tectonic floor-shockwave impact!
        subPunch(130, 26, 0.36, 0.46, 0);
        noise(0.34, 0.32, 0, { retro: true, type: 'lowpass', freq: 2100, freqEnd: 130, q: 1.3 });
        voice(180, 42, 0.28, 0.22, 'sawtooth', 0.01, { lp: 900, lpEnd: 180 });
        break;
      }

      case 'bossStun': {
        // Massive wall-crash + dazed warble shimmer!
        subPunch(150, 36, 0.22, 0.34, 0);
        noise(0.18, 0.24, 0, { retro: true, type: 'bandpass', freq: 1100, freqEnd: 240 });
        // Classic arcade dazed stars chirp
        const daze = [880, 740, 988, 784];
        daze.forEach((f, i) => {
          note(f, 0.075, 0.1, 0.12 + i * 0.07, 'triangle', 4200);
        });
        break;
      }

      case 'bossHit': {
        // Meaty arcade boss damage crunch + bright hit confirm
        const j = jitter(0.04);
        subPunch(190 * j, 52, 0.16, 0.34, 0);
        noise(0.12, 0.24, 0, { retro: true, type: 'bandpass', freq: 1700, freqEnd: 320, q: 1.2 });
        voice(560 * j, 195 * j, 0.13, 0.2, 'sawtooth', 0.01, { lp: 2800, lpEnd: 650 });
        note(880 * j, 0.06, 0.13, 0.03, 'square', 4400);
        break;
      }

      case 'bossEnrage': {
        // Overlord Rektus Phase 2 Reactor Surge + Enraged Roar!
        voice(145, 920, 0.42, 0.22, 'sawtooth', 0, { lp: 1200, lpEnd: 5200 });
        voice(150, 935, 0.42, 0.16, 'square', 0.02, { lp: 3400 });
        noise(0.45, 0.18, 0, { type: 'bandpass', freq: 500, freqEnd: 4200, q: 2.2 });
        // Heavy phase-2 roar drop
        subPunch(140, 30, 0.45, 0.4, 0.4);
        voice(160, 44, 0.55, 0.26, 'sawtooth', 0.4, { lp: 1200, lpEnd: 260, detune: -16 });
        voice(166, 42, 0.55, 0.24, 'sawtooth', 0.42, { lp: 1100, lpEnd: 240, detune: 16 });
        break;
      }

      case 'bossExplosion': {
        // 6-stage cascading 16-bit Boss Chain Detonation!
        for (let i = 0; i < 6; i++) {
          const d = i * 0.16;
          const isFinal = i === 5;
          subPunch(isFinal ? 170 : 145 - i * 10, isFinal ? 24 : 34, isFinal ? 0.52 : 0.22, isFinal ? 0.45 : 0.3, d);
          noise(isFinal ? 0.55 : 0.22, isFinal ? 0.34 : 0.24, d, {
            retro: true,
            type: 'lowpass',
            freq: isFinal ? 2800 : 1900 - i * 140,
            freqEnd: 110,
            q: 1.2,
          });
          voice(260 - i * 24, 38, isFinal ? 0.45 : 0.18, isFinal ? 0.24 : 0.17, 'sawtooth', d, {
            lp: 1400,
            lpEnd: 180,
          });
        }
        break;
      }

      // === STAGE VICTORY, COUNTDOWN & UI ===
      case 'flagSlide': {
        // Gleaming Bull Beacon pole slide!
        voice(330, 988, 0.42, 0.18, 'triangle', 0);
        voice(495, 1480, 0.38, 0.1, 'square', 0.03, { lp: 3800 });
        noise(0.32, 0.08, 0, { type: 'bandpass', freq: 1800, freqEnd: 4600, q: 2.5 });
        break;
      }

      case 'rocketLaunch': {
        // Mini FLIP Rocket thruster ignition + soaring pitch whistle!
        noise(0.55, 0.22, 0, { type: 'bandpass', freq: 380, freqEnd: 3400, q: 1.3, attack: 0.04 });
        subPunch(110, 48, 0.35, 0.24, 0);
        voice(240, 1180, 0.48, 0.14, 'sawtooth', 0.04, { lp: 1600, lpEnd: 4200 });
        break;
      }

      case 'firework': {
        // Crisp firework burst pop + shimmering sky crackle!
        const j = jitter(0.12);
        subPunch(180 * j, 58, 0.09, 0.16, 0);
        noise(0.18, 0.18, 0, { type: 'bandpass', freq: 2600 * j, freqEnd: 900, q: 1.5 });
        noise(0.14, 0.11, 0.055, { type: 'highpass', freq: 3800, q: 1.2 });
        note(1318.5 * j, 0.08, 0.08, 0.02, 'triangle', 6000);
        note(1760 * j, 0.09, 0.07, 0.05, 'triangle', 6400);
        break;
      }

      case 'celebration': {
        // Harmonized 2-voice 16-bit SNES Stage Clear Fanfare!
        const melody: Array<[number, number, number, number]> = [
          // [leadHz, bassHz, delay, dur]
          [523.25, 261.63, 0.0, 0.11],   // C5 / C4
          [659.25, 329.63, 0.11, 0.11],  // E5 / E4
          [783.99, 392.0, 0.22, 0.11],   // G5 / G4
          [1046.5, 523.25, 0.33, 0.22],  // C6 / C5
          [783.99, 392.0, 0.57, 0.11],   // G5 / G4
          [1046.5, 523.25, 0.69, 0.44],  // C6 / C5 (triumphant hold!)
        ];
        for (const [lead, bass, d, dur] of melody) {
          note(lead, dur, 0.18, d, 'square', 4200);
          note(lead * 1.004, dur, 0.08, d, 'square', 3800); // Warm chorus detune
          note(bass, dur * 1.05, 0.15, d, 'triangle', 2200);
        }
        // Final sparkle shimmer chord
        note(1318.51, 0.38, 0.1, 0.69, 'triangle', 5600);
        note(1567.98, 0.38, 0.09, 0.72, 'triangle', 6000);
        break;
      }

      case 'grandVictory': {
        // Stage 10 Final Campaign Championship Anthem!
        const phrases: Array<[number, number, number, number]> = [
          [523.25, 261.63, 0.0, 0.11],
          [659.25, 329.63, 0.11, 0.11],
          [783.99, 392.0, 0.22, 0.11],
          [1046.5, 523.25, 0.33, 0.18],
          [987.77, 493.88, 0.53, 0.11],
          [1046.5, 523.25, 0.65, 0.11],
          [1174.66, 587.33, 0.77, 0.16],
          [1318.51, 659.25, 0.95, 0.18],
          [1567.98, 783.99, 1.15, 0.55],
        ];
        for (const [lead, bass, d, dur] of phrases) {
          note(lead, dur, 0.19, d, 'square', 4600);
          note(bass, dur * 1.05, 0.16, d, 'triangle', 2400);
        }
        note(2093.0, 0.52, 0.11, 1.17, 'triangle', 6800);
        break;
      }

      case 'countdown': {
        // Crisp 3 - 2 - 1 arcade start pip
        note(440, 0.095, 0.16, 0, 'square', 3200);
        note(220, 0.1, 0.12, 0, 'triangle', 1800);
        break;
      }

      case 'countdownGo': {
        // Electric GO! launch chord
        note(880, 0.22, 0.18, 0, 'square', 4600);
        note(1108.73, 0.22, 0.13, 0.015, 'square', 4600);
        note(1318.51, 0.24, 0.14, 0.03, 'triangle', 5800);
        break;
      }

      case 'uiClick': {
        note(680, 0.045, 0.12, 0, 'square', 3400);
        note(1020, 0.05, 0.08, 0.02, 'triangle', 4800);
        break;
      }

      case 'charSelect': {
        // Distinct upbeat hero-select tone (combo 1=FLIP, 2=TURBO, 3=TANK)
        const base = combo === 2 ? 587.33 : combo === 3 ? 392.0 : 493.88;
        note(base, 0.065, 0.14, 0, 'square', 3600);
        note(base * 1.5, 0.11, 0.14, 0.055, 'triangle', 4800);
        break;
      }

      case 'gameStart': {
        // Classic arcade "PRESS START!" coin-in chime
        const seq = [523.25, 659.25, 783.99, 1046.5];
        seq.forEach((f, i) => {
          note(f, i === 3 ? 0.24 : 0.075, 0.16, i * 0.055, 'square', 4200);
          note(f * 0.5, i === 3 ? 0.26 : 0.075, 0.11, i * 0.055, 'triangle', 2400);
        });
        break;
      }

      case 'pause': {
        // Iconic 2-tone Game Boy / SNES Pause chime
        note(659.25, 0.065, 0.15, 0, 'square', 3400);
        note(523.25, 0.09, 0.15, 0.06, 'square', 3200);
        break;
      }

      case 'unpause': {
        note(523.25, 0.06, 0.15, 0, 'square', 3400);
        note(783.99, 0.1, 0.16, 0.055, 'square', 3800);
        break;
      }

      case 'gameOver': {
        // Classic melancholic descending 16-bit Game Over melody
        const sad: Array<[number, number, number, number]> = [
          [523.25, 261.63, 0.18, 0.18],
          [493.88, 246.94, 0.38, 0.18],
          [466.16, 233.08, 0.58, 0.18],
          [392.0, 196.0, 0.78, 0.48],
        ];
        for (const [lead, bass, d, dur] of sad) {
          voice(lead, lead * 0.985, dur, 0.16, 'square', d, { lp: 2400 });
          voice(bass, bass * 0.99, dur, 0.15, 'triangle', d, { lp: 1400 });
        }
        break;
      }
    }
  }
}
