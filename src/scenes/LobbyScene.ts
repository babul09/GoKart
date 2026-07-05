import { BaseScene } from './BaseScene';

export class LobbyScene extends BaseScene {
  readonly key = 'lobby' as const;
  private ready = false;

  enter(): void {
    this.context.renderer.setVisible(false);
    void this.context.network.connect();
    this.render();
  }

  private render(): void {
    this.context.ui.showLobby(this.ready, {
      ready: () => {
        if (this.ready) return;
        this.ready = true;
        this.render();
        window.setTimeout(() => this.context.navigator.goTo('countdown'), 700);
      },
      back: () => {
        this.context.network.disconnect();
        this.context.navigator.goTo('main-menu');
      },
    });
  }
}
