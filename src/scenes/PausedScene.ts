import { BaseScene } from './BaseScene';

export class PausedScene extends BaseScene {
  readonly key = 'paused' as const;

  enter(): void {
    this.context.renderer.setVisible(false);
    this.context.audio.stopEngine();
    this.context.ui.showPause({
      resume: () => this.context.navigator.goTo('race'),
      menu: () => {
        this.context.network.disconnect();
        this.context.navigator.goTo('main-menu');
      },
    });
  }
}
