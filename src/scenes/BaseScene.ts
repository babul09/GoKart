import type { AssetManager } from '../assets/AssetManager';
import type { AudioManager } from '../audio/AudioManager';
import type { PixiRenderer } from '../render/PixiRenderer';
import type { KeyboardInput } from '../input/KeyboardInput';
import type { NetworkClient } from '../network/NetworkClient';
import type { SceneKey } from '../types/game';
import type { UIManager } from '../ui/UIManager';

export interface SceneNavigator {
  goTo(scene: SceneKey, data?: unknown): void;
}

export interface SceneContext {
  assets: AssetManager;
  audio: AudioManager;
  input: KeyboardInput;
  network: NetworkClient;
  renderer: PixiRenderer;
  ui: UIManager;
  navigator: SceneNavigator;
}

export abstract class BaseScene {
  abstract readonly key: SceneKey;

  constructor(protected readonly context: SceneContext) {}

  enter(_data?: unknown): void | Promise<void> {}

  update(_deltaSeconds: number): void {}

  exit(): void {}
}
