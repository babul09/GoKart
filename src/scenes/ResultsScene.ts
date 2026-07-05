import type { RaceResult } from '../types/game';
import { BaseScene } from './BaseScene';

export class ResultsScene extends BaseScene {
  readonly key = 'results' as const;

  enter(data?: unknown): void {
    this.context.renderer.setVisible(false);
    const results = Array.isArray(data) ? (data as RaceResult[]) : [];
    this.context.ui.showResults(results, {
      continue: () => this.context.navigator.goTo('main-menu'),
    });
  }
}
