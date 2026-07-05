import type { BaseScene, SceneContext, SceneNavigator } from '../scenes/BaseScene';
import type { SceneKey } from '../types/game';

export type SceneFactory = (context: SceneContext) => BaseScene;

export class SceneManager implements SceneNavigator {
  private activeScene: BaseScene | null = null;
  private readonly context: SceneContext;

  constructor(
    services: Omit<SceneContext, 'navigator'>,
    private readonly factories: Record<SceneKey, SceneFactory>,
  ) {
    this.context = {
      ...services,
      navigator: this,
    };
  }

  goTo(scene: SceneKey, data?: unknown): void {
    this.activeScene?.exit();
    this.activeScene = this.factories[scene](this.context);
    void this.activeScene.enter(data);
  }

  update(deltaSeconds: number): void {
    this.activeScene?.update(deltaSeconds);
  }

  get current(): SceneKey | null {
    return this.activeScene?.key ?? null;
  }
}
