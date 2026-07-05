export interface AudioSettings {
  muted: boolean;
  masterVolume: number;
}

export class AudioManager {
  private context: AudioContext | null = null;
  private master: GainNode | null = null;
  private engineOscillator: OscillatorNode | null = null;
  private engineGain: GainNode | null = null;
  private settings: AudioSettings = {
    muted: false,
    masterVolume: 0.65,
  };

  attachUnlockListeners(): void {
    window.addEventListener('pointerdown', this.unlock, { once: true });
    window.addEventListener('keydown', this.unlock, { once: true });
  }

  setSettings(settings: AudioSettings): void {
    this.settings = settings;
    this.applyVolume();
  }

  getSettings(): AudioSettings {
    return { ...this.settings };
  }

  playCountdown(): void {
    this.playTone(660, 0.1, 0.12);
  }

  playStart(): void {
    this.playTone(940, 0.14, 0.2);
  }

  playBoost(): void {
    this.playTone(220, 0.08, 0.28, 'sawtooth');
  }

  playCollision(): void {
    this.playTone(110, 0.16, 0.16, 'square');
  }

  playVictory(): void {
    this.playTone(784, 0.12, 0.24);
    window.setTimeout(() => this.playTone(988, 0.1, 0.24), 120);
  }

  playDefeat(): void {
    this.playTone(196, 0.12, 0.26);
    window.setTimeout(() => this.playTone(155, 0.1, 0.3), 150);
  }

  startEngine(): void {
    const context = this.ensureContext();
    const master = this.master;
    if (this.engineOscillator || !context || !master) return;

    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = 'sawtooth';
    oscillator.frequency.value = 80;
    gain.gain.value = 0;
    oscillator.connect(gain);
    gain.connect(master);
    oscillator.start();
    this.engineOscillator = oscillator;
    this.engineGain = gain;
  }

  stopEngine(): void {
    this.engineOscillator?.stop();
    this.engineOscillator?.disconnect();
    this.engineGain?.disconnect();
    this.engineOscillator = null;
    this.engineGain = null;
  }

  updateEngine(speed: number, drifting: boolean, boosting: boolean): void {
    const context = this.ensureContext();
    if (!context) return;
    this.startEngine();
    if (!this.engineOscillator || !this.engineGain) return;

    const normalized = Math.min(Math.abs(speed) / 650, 1);
    this.engineOscillator.frequency.setTargetAtTime(70 + normalized * 150, context.currentTime, 0.05);
    this.engineGain.gain.setTargetAtTime(
      this.settings.muted ? 0 : 0.02 + normalized * (boosting ? 0.08 : drifting ? 0.055 : 0.04),
      context.currentTime,
      0.06,
    );
  }

  private readonly unlock = (): void => {
    const context = this.ensureContext();
    void context?.resume();
  };

  private ensureContext(): AudioContext | null {
    if (!window.AudioContext) return null;
    if (!this.context) {
      this.context = new AudioContext();
      this.master = this.context.createGain();
      this.master.connect(this.context.destination);
      this.applyVolume();
    }
    return this.context;
  }

  private applyVolume(): void {
    if (!this.master || !this.context) return;
    const volume = this.settings.muted ? 0 : this.settings.masterVolume;
    this.master.gain.setTargetAtTime(volume, this.context.currentTime, 0.03);
  }

  private playTone(
    frequency: number,
    gainValue: number,
    duration: number,
    type: OscillatorType = 'sine',
  ): void {
    const context = this.ensureContext();
    if (!context || !this.master || this.settings.muted) return;

    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = type;
    oscillator.frequency.value = frequency;
    gain.gain.value = gainValue;
    gain.gain.exponentialRampToValueAtTime(0.001, context.currentTime + duration);
    oscillator.connect(gain);
    gain.connect(this.master);
    oscillator.start();
    oscillator.stop(context.currentTime + duration);
  }
}
