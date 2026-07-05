import type { Container } from 'pixi.js';
import { GAME_CONFIG } from '../config/gameConfig';
import type { Vector2 } from '../types/game';
import { lerp, smoothAlpha } from '../utils/math';

export class CameraController {
  private readonly position: Vector2 = { x: 0, y: 0 };
  private zoom: number = GAME_CONFIG.camera.baseZoom;
  private shakeTime = 0;
  private shakeIntensity = 0;
  private finishZoomActive = false;

  setFinishZoom(active: boolean): void {
    this.finishZoomActive = active;
  }

  shake(intensity: number, duration: number): void {
    this.shakeIntensity = Math.max(this.shakeIntensity, intensity);
    this.shakeTime = Math.max(this.shakeTime, duration);
  }

  update(
    target: Vector2,
    deltaSeconds: number,
    viewport: { width: number; height: number },
    world: Container,
    boostActive: boolean,
  ): void {
    const followAlpha = smoothAlpha(GAME_CONFIG.camera.followSmoothing, deltaSeconds);
    this.position.x = lerp(this.position.x, target.x, followAlpha);
    this.position.y = lerp(this.position.y, target.y, followAlpha);

    const targetZoom = this.finishZoomActive
      ? GAME_CONFIG.camera.finishZoom
      : boostActive
        ? GAME_CONFIG.camera.boostZoom
        : GAME_CONFIG.camera.baseZoom;
    this.zoom = lerp(
      this.zoom,
      targetZoom,
      smoothAlpha(GAME_CONFIG.camera.zoomSmoothing, deltaSeconds),
    );

    let shakeX = 0;
    let shakeY = 0;
    if (this.shakeTime > 0) {
      this.shakeTime -= deltaSeconds;
      const falloff = Math.max(this.shakeTime, 0);
      shakeX = (Math.random() - 0.5) * this.shakeIntensity * falloff;
      shakeY = (Math.random() - 0.5) * this.shakeIntensity * falloff;
    }

    world.scale.set(this.zoom);
    world.position.set(
      viewport.width / 2 - this.position.x * this.zoom + shakeX,
      viewport.height / 2 - this.position.y * this.zoom + shakeY,
    );
  }
}
