export type MusicMood = 'normal' | 'paused' | 'overdrive' | 'boss';

export class SoundManager {
  private audioCtx: AudioContext | null = null;
  private bgMusic: HTMLAudioElement | null = null;
  private pool: Record<string, HTMLAudioElement> = {};
  private buffers: Record<string, AudioBuffer> = {};
  private buffersLoading = false;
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
    // Fallback while AudioBuffer decodes
    if (!this.pool[src]) {
      this.pool[src] = new Audio(src);
    }
    const el = this.pool[src];
    el.volume = volume;
    el.currentTime = 0;
    el.play().catch(() => {});
  }

  private getCtx(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.audioCtx) {
      const AC =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AC) this.audioCtx = new AC();
    }
    if (this.audioCtx && this.audioCtx.state === 'suspended') {
      this.audioCtx.resume().catch(() => {});
    }
    return this.audioCtx;
  }

  play(type: string, combo = 1) {
    if (!this.sfxEnabled || this.hiddenPaused) return;

    if (type === 'death') {
      this.playSample('/bro.mp3', 0.5);
      return;
    }
    if (type === 'fart') {
      this.playSample('/fart.mp3', 0.55);
      return;
    }
    if (type === 'huh') {
      this.playSample('/huh.mp3', 0.65);
      return;
    }

    const ctx = this.getCtx();
    if (!ctx) return;
    const now = ctx.currentTime;

    const tone = (
      freqStart: number,
      freqEnd: number,
      dur: number,
      vol = 0.25,
      wave: OscillatorType = 'square',
      delay = 0
    ) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = wave;
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.frequency.setValueAtTime(freqStart, now + delay);
      if (freqEnd !== freqStart) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), now + delay + dur);
      }
      gain.gain.setValueAtTime(vol, now + delay);
      gain.gain.exponentialRampToValueAtTime(0.008, now + delay + dur);
      osc.start(now + delay);
      osc.stop(now + delay + dur);
    };

    switch (type) {
      case 'jump':
        tone(210, 440, 0.13, 0.22, 'square');
        break;
      case 'doubleJump':
        tone(320, 680, 0.14, 0.22, 'triangle');
        break;
      case 'bounce':
        tone(180, 720, 0.22, 0.28, 'sine');
        break;
      case 'land':
        tone(140, 50, 0.08, 0.25, 'triangle');
        break;
      case 'coin': {
        const pitchMult = Math.min(1.6, 1 + (combo - 1) * 0.05);
        tone(820 * pitchMult, 1240 * pitchMult, 0.14, 0.22, 'square');
        break;
      }
      case 'stomp':
        tone(320, 65, 0.14, 0.35, 'sawtooth');
        break;
      case 'break':
        tone(210, 48, 0.18, 0.32, 'sawtooth');
        break;
      case 'powerup':
        tone(440, 660, 0.09, 0.24, 'square', 0);
        tone(660, 880, 0.09, 0.24, 'square', 0.08);
        tone(880, 1320, 0.16, 0.26, 'square', 0.16);
        break;
      case 'checkpoint':
        tone(523, 523, 0.08, 0.25, 'square', 0);
        tone(784, 1046, 0.2, 0.28, 'square', 0.08);
        break;
      case 'flip':
        tone(620, 260, 0.14, 0.22, 'sine');
        break;
      case 'shoot':
        tone(580, 240, 0.09, 0.18, 'triangle');
        break;
      case 'bossWarning':
        tone(220, 190, 0.22, 0.3, 'sawtooth', 0);
        tone(220, 190, 0.22, 0.3, 'sawtooth', 0.28);
        break;
      case 'bossRoar':
        tone(160, 55, 0.45, 0.38, 'sawtooth', 0);
        tone(110, 42, 0.45, 0.32, 'square', 0.05);
        break;
      case 'bossHit':
        tone(420, 110, 0.18, 0.36, 'sawtooth', 0);
        tone(680, 340, 0.12, 0.25, 'square', 0.05);
        break;
      case 'bossExplosion':
        for (let i = 0; i < 5; i++) {
          tone(240 - i * 25, 38, 0.22, 0.32, 'sawtooth', i * 0.14);
        }
        break;
      case 'flagSlide':
        tone(330, 880, 0.42, 0.24, 'triangle', 0);
        break;
      case 'firework':
        tone(680, 180, 0.14, 0.18, 'sawtooth', 0);
        tone(1040, 520, 0.11, 0.14, 'square', 0.03);
        break;
      case 'celebration':
        tone(523, 523, 0.11, 0.28, 'square', 0);
        tone(659, 659, 0.11, 0.28, 'square', 0.11);
        tone(784, 784, 0.11, 0.28, 'square', 0.22);
        tone(1047, 1047, 0.22, 0.3, 'square', 0.33);
        tone(784, 784, 0.11, 0.28, 'square', 0.56);
        tone(1047, 1047, 0.35, 0.32, 'square', 0.68);
        break;
    }
  }
}
