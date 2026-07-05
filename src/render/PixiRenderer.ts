import { Application, Container, Ticker } from 'pixi.js';

export class PixiRenderer {
  private appInstance: Application | null = null;
  private readonly layer: HTMLDivElement;

  constructor(private readonly host: HTMLElement) {
    this.layer = document.createElement('div');
    this.layer.className = 'pixi-layer';
    this.host.appendChild(this.layer);
  }

  async init(): Promise<void> {
    const app = new Application();
    await app.init({
      antialias: true,
      autoDensity: true,
      backgroundColor: 0x171b20,
      resolution: Math.min(window.devicePixelRatio || 1, 2),
      resizeTo: this.layer,
    });

    this.layer.appendChild(app.canvas);
    this.appInstance = app;
  }

  get app(): Application {
    if (!this.appInstance) {
      throw new Error('PixiRenderer used before init()');
    }
    return this.appInstance;
  }

  get ticker(): Ticker {
    return this.app.ticker;
  }

  get screenWidth(): number {
    return this.app.renderer.screen.width;
  }

  get screenHeight(): number {
    return this.app.renderer.screen.height;
  }

  setVisible(visible: boolean): void {
    this.layer.style.display = visible ? 'block' : 'none';
  }

  setRoot(container: Container): void {
    this.clear();
    this.app.stage.addChild(container);
  }

  clear(): void {
    this.app.stage.removeChildren().forEach((child) => child.destroy({ children: true }));
  }

  destroy(): void {
    this.appInstance?.destroy(true, { children: true });
    this.appInstance = null;
    this.layer.remove();
  }
}
