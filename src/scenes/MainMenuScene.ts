import { BaseScene } from './BaseScene';

export class MainMenuScene extends BaseScene {
  readonly key = 'main-menu' as const;

  enter(): void {
    this.context.renderer.setVisible(false);
    this.context.audio.stopEngine();
    this.context.ui.showMainMenu({
      play: () => this.context.navigator.goTo('lobby'),
      settings: () => this.context.ui.showSettings(this.context.audio.getSettings(), {
        back: () => this.enter(),
        change: (settings) => this.context.audio.setSettings(settings),
      }),
      controls: () => this.context.ui.showControls(() => this.enter()),
      credits: () => this.context.ui.showCredits(() => this.enter()),
      exit: () => this.context.navigator.goTo('disconnected'),
    });
  }
}
