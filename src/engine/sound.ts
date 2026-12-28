class SoundEngine {
  private ctx: AudioContext | null = null;
  private soundEnabled = true;
  private musicEnabled = false;
  private vibrationEnabled = true;
  private musicInterval: number | null = null;
  private musicGain: GainNode | null = null;
  private chordIndex = 0;
  private activeSfxCount = 0;
  private readonly maxConcurrentSfx = 6;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public setSoundEnabled(enabled: boolean) {
    this.soundEnabled = enabled;
  }

  public setVibrationEnabled(enabled: boolean) {
    this.vibrationEnabled = enabled;
  }

  public setMusicEnabled(enabled: boolean) {
    this.musicEnabled = enabled;
    if (enabled) {
      this.startAmbientMusic();
    } else {
      this.stopAmbientMusic();
    }
  }

  public vibrate(pattern: number | number[]) {
    if (!this.vibrationEnabled) return;
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      try {
        navigator.vibrate(pattern);
      } catch {
        // Ignore unsupported vibration errors
      }
    }
  }

  public unlockAudio() {
    this.ensureContext();
    if (this.musicEnabled && this.musicInterval === null) {
      this.startAmbientMusic();
    }
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'sine',
    volume = 0.075,
    delay = 0
  ) {
    if (!this.soundEnabled) return;
    if (this.activeSfxCount >= this.maxConcurrentSfx) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    this.activeSfxCount++;
    osc.onended = () => {
      this.activeSfxCount = Math.max(0, this.activeSfxCount - 1);
      osc.disconnect();
      gain.disconnect();
    };

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  public playClick() {
    this.playTone(540, 0.045, 'triangle', 0.042);
    this.vibrate(8);
  }

  public playSelectNumber() {
    this.playTone(660, 0.055, 'sine', 0.05);
    this.vibrate(10);
  }

  public playCorrectEntry() {
    this.playTone(587.33, 0.075, 'sine', 0.055, 0);
    this.playTone(880, 0.13, 'sine', 0.06, 0.05);
    this.vibrate(14);
  }

  public playDigitComplete() {
    this.playTone(659.25, 0.08, 'sine', 0.065, 0);
    this.playTone(783.99, 0.09, 'sine', 0.065, 0.055);
    this.playTone(1046.5, 0.18, 'triangle', 0.07, 0.11);
    this.vibrate([15, 25, 25]);
  }

  public playNoteToggle() {
    this.playTone(780, 0.045, 'sine', 0.032);
    this.vibrate(6);
  }

  public playErase() {
    this.playTone(320, 0.065, 'triangle', 0.042);
    this.vibrate(10);
  }

  public playMistake() {
    this.playTone(210, 0.13, 'sawtooth', 0.05, 0);
    this.playTone(155, 0.16, 'sawtooth', 0.045, 0.07);
    this.vibrate([40, 30, 40]);
  }

  public playHint() {
    this.playTone(523.25, 0.09, 'triangle', 0.055, 0);
    this.playTone(659.25, 0.09, 'triangle', 0.055, 0.065);
    this.playTone(1046.5, 0.19, 'sine', 0.065, 0.13);
    this.vibrate(20);
  }

  public playReward() {
    this.playTone(587.33, 0.1, 'triangle', 0.06, 0);
    this.playTone(880, 0.12, 'triangle', 0.06, 0.07);
    this.playTone(1174.66, 0.22, 'sine', 0.07, 0.14);
    this.vibrate([18, 25, 30]);
  }

  public playVictory() {
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
    notes.forEach((freq, idx) => {
      this.playTone(freq, 0.26, 'sine', 0.07, idx * 0.085);
    });
    this.vibrate([25, 35, 25, 35, 60]);
  }

  private startAmbientMusic() {
    if (this.musicInterval !== null || typeof window === 'undefined') return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    if (!this.musicGain) {
      this.musicGain = ctx.createGain();
      this.musicGain.gain.value = 0.028;
      this.musicGain.connect(ctx.destination);
    }

    const chords = [
      [261.63, 329.63, 392.0], // C major
      [220.0, 261.63, 329.63], // A minor
      [174.61, 220.0, 261.63], // F major
      [196.0, 246.94, 293.66], // G major
    ];

    const playPadChord = () => {
      if (!this.musicEnabled || !this.ctx || !this.musicGain) return;
      if (this.ctx.state === 'suspended') return;

      const chord = chords[this.chordIndex % chords.length];
      this.chordIndex++;
      const now = this.ctx.currentTime;

      chord.forEach((freq, idx) => {
        const osc = this.ctx!.createOscillator();
        const noteGain = this.ctx!.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + idx * 0.12);

        noteGain.gain.setValueAtTime(0.0001, now + idx * 0.12);
        noteGain.gain.linearRampToValueAtTime(0.32, now + idx * 0.12 + 0.9);
        noteGain.gain.exponentialRampToValueAtTime(0.0001, now + 3.5);

        osc.connect(noteGain);
        noteGain.connect(this.musicGain!);
        osc.onended = () => {
          osc.disconnect();
          noteGain.disconnect();
        };

        osc.start(now + idx * 0.12);
        osc.stop(now + 3.6);
      });
    };

    playPadChord();
    this.musicInterval = window.setInterval(playPadChord, 3800);
  }

  private stopAmbientMusic() {
    if (this.musicInterval !== null) {
      window.clearInterval(this.musicInterval);
      this.musicInterval = null;
    }
  }
}

export const soundEngine = new SoundEngine();
