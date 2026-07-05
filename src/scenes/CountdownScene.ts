import { BaseScene } from './BaseScene';
import type { CountdownPacket } from '../types/game';

interface CountdownPacketEmitter {
  emitCountdown(packet: CountdownPacket): void;
}

interface RaceStartEmitter {
  emitRaceStart(): void;
}

export class CountdownScene extends BaseScene {
  readonly key = 'countdown' as const;
  private timerId: number | null = null;
  private step = 0;
  private readonly values: Array<number | 'GO'> = [3, 2, 1, 'GO'];

  enter(): void {
    this.context.renderer.setVisible(false);
    this.showNext();
    this.timerId = window.setInterval(() => this.showNext(), 920);
  }

  exit(): void {
    if (this.timerId !== null) {
      window.clearInterval(this.timerId);
    }
    this.context.ui.hideCountdown();
  }

  private showNext(): void {
    const value = this.values[this.step];
    if (value === undefined) {
      this.emitRaceStart();
      this.context.navigator.goTo('race');
      return;
    }

    this.context.ui.showCountdown(value);
    this.emitCountdown(value);
    if (value === 'GO') {
      this.context.audio.playStart();
    } else {
      this.context.audio.playCountdown();
    }
    this.step += 1;
  }

  private emitCountdown(value: number | 'GO'): void {
    const network = this.context.network;
    if ('emitCountdown' in network) {
      (network as unknown as CountdownPacketEmitter).emitCountdown({
        value,
        startsAt: performance.now(),
      });
    }
  }

  private emitRaceStart(): void {
    const network = this.context.network;
    if ('emitRaceStart' in network) {
      (network as unknown as RaceStartEmitter).emitRaceStart();
    }
  }
}
