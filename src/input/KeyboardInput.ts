import type { InputState } from '../types/game';

export class KeyboardInput {
  private readonly pressed = new Set<string>();
  private sequence = 0;
  private pauseQueued = false;

  attach(): void {
    window.addEventListener('keydown', this.handleKeyDown);
    window.addEventListener('keyup', this.handleKeyUp);
    window.addEventListener('blur', this.reset);
  }

  detach(): void {
    window.removeEventListener('keydown', this.handleKeyDown);
    window.removeEventListener('keyup', this.handleKeyUp);
    window.removeEventListener('blur', this.reset);
    this.reset();
  }

  getState(): InputState {
    this.sequence += 1;
    return {
      accelerate: this.has('KeyW', 'ArrowUp'),
      brake: this.has('KeyS', 'ArrowDown'),
      left: this.has('KeyA', 'ArrowLeft'),
      right: this.has('KeyD', 'ArrowRight'),
      drift: this.has('ShiftLeft', 'ShiftRight', 'Space'),
      boost: this.has('KeyE', 'ControlLeft', 'ControlRight'),
      sequence: this.sequence,
      clientTime: performance.now(),
    };
  }

  consumePausePressed(): boolean {
    const wasQueued = this.pauseQueued;
    this.pauseQueued = false;
    return wasQueued;
  }

  private has(...codes: string[]): boolean {
    return codes.some((code) => this.pressed.has(code));
  }

  private readonly handleKeyDown = (event: KeyboardEvent): void => {
    if (event.repeat) return;
    this.pressed.add(event.code);
    if (event.code === 'Escape') {
      this.pauseQueued = true;
    }
  };

  private readonly handleKeyUp = (event: KeyboardEvent): void => {
    this.pressed.delete(event.code);
  };

  private readonly reset = (): void => {
    this.pressed.clear();
  };
}
