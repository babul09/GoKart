import { AssetManager } from './assets/AssetManager';
import { AudioManager } from './audio/AudioManager';
import { KeyboardInput } from './input/KeyboardInput';
import { MockNetworkClient } from './network/MockNetworkClient';
import { PixiRenderer } from './render/PixiRenderer';
import { CountdownScene } from './scenes/CountdownScene';
import { DisconnectedScene } from './scenes/DisconnectedScene';
import { LoadingScene } from './scenes/LoadingScene';
import { LobbyScene } from './scenes/LobbyScene';
import { MainMenuScene } from './scenes/MainMenuScene';
import { PausedScene } from './scenes/PausedScene';
import { RaceScene } from './scenes/RaceScene';
import { ResultsScene } from './scenes/ResultsScene';
import { SceneManager, type SceneFactory } from './state/SceneManager';
import type { SceneKey } from './types/game';
import { UIManager } from './ui/UIManager';

export class GameApp {
  private readonly renderer: PixiRenderer;
  private readonly ui: UIManager;
  private readonly assets = new AssetManager();
  private readonly audio = new AudioManager();
  private readonly input = new KeyboardInput();
  private readonly network = new MockNetworkClient();
  private sceneManager: SceneManager | null = null;

  constructor(private readonly host: HTMLElement) {
    this.renderer = new PixiRenderer(host);
    this.ui = new UIManager(host);
  }

  async start(): Promise<void> {
    await this.renderer.init();
    this.input.attach();
    this.audio.attachUnlockListeners();

    this.sceneManager = new SceneManager(
      {
        assets: this.assets,
        audio: this.audio,
        input: this.input,
        network: this.network,
        renderer: this.renderer,
        ui: this.ui,
      },
      {
        loading: (context) => new LoadingScene(context),
        'main-menu': (context) => new MainMenuScene(context),
        lobby: (context) => new LobbyScene(context),
        countdown: (context) => new CountdownScene(context),
        race: (context) => new RaceScene(context),
        paused: (context) => new PausedScene(context),
        results: (context) => new ResultsScene(context),
        disconnected: (context) => new DisconnectedScene(context),
      } satisfies Record<SceneKey, SceneFactory>,
    );

    this.renderer.ticker.add((ticker) => {
      this.sceneManager?.update(ticker.deltaMS / 1000);
    });

    this.sceneManager.goTo('loading');
    window.addEventListener('beforeunload', () => this.destroy());
  }

  destroy(): void {
    this.input.detach();
    this.audio.stopEngine();
    this.network.disconnect();
    this.renderer.destroy();
    this.host.replaceChildren();
  }
}
