import { BaseScene } from './BaseScene';

export class LoadingScene extends BaseScene {
  readonly key = 'loading' as const;

  async enter(): Promise<void> {
    this.context.renderer.setVisible(false);
    this.context.ui.showLoading();
    await this.context.assets.loadAll((_progress, label) => {
      this.context.ui.showLoading(label);
    });
    this.context.navigator.goTo('main-menu');
  }
}
