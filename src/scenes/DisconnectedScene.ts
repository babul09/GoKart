import { BaseScene } from './BaseScene';

export class DisconnectedScene extends BaseScene {
  readonly key = 'disconnected' as const;

  enter(): void {
    this.context.renderer.setVisible(false);
    this.context.network.disconnect();
    this.context.audio.stopEngine();
    this.context.ui.showDisconnected(() => this.context.navigator.goTo('main-menu'));
  }
}
