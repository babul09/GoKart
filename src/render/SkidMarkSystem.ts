import { Container, Graphics } from 'pixi.js';
import type { Vector2 } from '../types/game';

interface SkidMark {
  view: Graphics;
  life: number;
}

export class SkidMarkSystem {
  readonly container = new Container();
  private readonly marks: SkidMark[] = [];
  private emitAccumulator = 0;

  add(position: Vector2, rotation: number, deltaSeconds: number): void {
    this.emitAccumulator += deltaSeconds;
    if (this.emitAccumulator < 0.05) return;
    this.emitAccumulator = 0;

    const width = 18;
    const length = 34;
    const leftX = position.x + Math.cos(rotation) * width;
    const leftY = position.y + Math.sin(rotation) * width;
    const rightX = position.x - Math.cos(rotation) * width;
    const rightY = position.y - Math.sin(rotation) * width;
    const backX = Math.sin(rotation) * length;
    const backY = -Math.cos(rotation) * length;
    const mark = new Graphics();
    mark
      .moveTo(leftX, leftY)
      .lineTo(leftX - backX, leftY + backY)
      .moveTo(rightX, rightY)
      .lineTo(rightX - backX, rightY + backY)
      .stroke({ color: 0x101216, width: 5, alpha: 0.42 });
    this.marks.push({ view: mark, life: 6 });
    this.container.addChild(mark);
  }

  update(deltaSeconds: number): void {
    for (let i = this.marks.length - 1; i >= 0; i -= 1) {
      const mark = this.marks[i];
      mark.life -= deltaSeconds;
      mark.view.alpha = Math.max(mark.life / 6, 0);
      if (mark.life <= 0) {
        mark.view.destroy();
        this.marks.splice(i, 1);
      }
    }
  }
}
