import { Container, Graphics, Text } from 'pixi.js';
import type { PlayerSnapshot } from '../types/game';
import { lerp, lerpAngle, smoothAlpha } from '../utils/math';

export class KartView {
  readonly container = new Container();
  private readonly body = new Graphics();
  private readonly shadow = new Graphics();
  private readonly leftWheel = new Graphics();
  private readonly rightWheel = new Graphics();
  private readonly rearLeftWheel = new Graphics();
  private readonly rearRightWheel = new Graphics();
  private readonly engineGlow = new Graphics();
  private readonly boostGlow = new Graphics();
  private readonly nameLabel: Text;
  private wheelSpin = 0;

  constructor(private readonly id: string) {
    this.container.sortableChildren = true;
    this.shadow.ellipse(0, 12, 26, 36).fill({ color: 0x000000, alpha: 0.28 });
    this.shadow.zIndex = -2;
    this.body
      .roundRect(-18, -30, 36, 60, 7)
      .fill({ color: 0xffffff })
      .roundRect(-12, -22, 24, 22, 5)
      .fill({ color: 0x202733 })
      .rect(-11, 10, 22, 12)
      .fill({ color: 0x111317 });
    this.engineGlow.circle(0, 34, 9).fill({ color: 0xff7f40, alpha: 0.66 });
    this.engineGlow.visible = false;
    this.boostGlow.ellipse(0, 38, 20, 32).fill({ color: 0x79d7ff, alpha: 0.5 });
    this.boostGlow.visible = false;

    for (const wheel of [
      this.leftWheel,
      this.rightWheel,
      this.rearLeftWheel,
      this.rearRightWheel,
    ]) {
      wheel.roundRect(-5, -11, 10, 22, 3).fill({ color: 0x08090b });
      this.container.addChild(wheel);
    }

    this.leftWheel.position.set(-22, -17);
    this.rightWheel.position.set(22, -17);
    this.rearLeftWheel.position.set(-22, 18);
    this.rearRightWheel.position.set(22, 18);

    this.nameLabel = new Text({
      text: '',
      style: {
        fill: 0xf5f7fb,
        fontFamily: 'Inter, system-ui, sans-serif',
        fontSize: 14,
        fontWeight: '700',
        stroke: { color: 0x101216, width: 4 },
      },
    });
    this.nameLabel.anchor.set(0.5);
    this.nameLabel.position.y = -54;

    this.container.addChild(
      this.shadow,
      this.boostGlow,
      this.engineGlow,
      this.body,
      this.nameLabel,
    );
  }

  update(snapshot: PlayerSnapshot, deltaSeconds: number, immediate = false): void {
    const alpha = immediate ? 1 : smoothAlpha(11, deltaSeconds);
    this.container.x = lerp(this.container.x, snapshot.position.x, alpha);
    this.container.y = lerp(this.container.y, snapshot.position.y, alpha);
    this.container.rotation = lerpAngle(this.container.rotation, snapshot.rotation, alpha);

    this.body.tint = snapshot.color;
    this.nameLabel.text = snapshot.name;
    this.engineGlow.visible = Math.abs(snapshot.speed) > 40;
    this.boostGlow.visible = snapshot.boosting;
    this.boostGlow.alpha = snapshot.boosting ? 0.45 + Math.sin(performance.now() * 0.03) * 0.12 : 0;
    this.body.scale.x = snapshot.drifting ? 1.05 : 1;

    this.wheelSpin += snapshot.speed * deltaSeconds * 0.08;
    for (const wheel of [
      this.leftWheel,
      this.rightWheel,
      this.rearLeftWheel,
      this.rearRightWheel,
    ]) {
      wheel.rotation = this.wheelSpin;
    }

    this.leftWheel.rotation += snapshot.drifting ? -0.28 : 0;
    this.rightWheel.rotation += snapshot.drifting ? -0.28 : 0;
  }

  get position(): { x: number; y: number } {
    return { x: this.container.x, y: this.container.y };
  }

  get playerId(): string {
    return this.id;
  }
}
