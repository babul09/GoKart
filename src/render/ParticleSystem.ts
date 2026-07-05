import { Container, Graphics } from 'pixi.js';

interface Particle {
  view: Graphics;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
}

export class ParticleSystem {
  readonly container = new Container();
  private readonly particles: Particle[] = [];

  spawnDust(x: number, y: number, rotation: number): void {
    this.spawn(x, y, rotation + Math.PI, 0xc9b27d, 0.45, 34, 6);
  }

  spawnSmoke(x: number, y: number, rotation: number): void {
    this.spawn(x, y, rotation + Math.PI, 0xb7bdc8, 0.75, 24, 12);
  }

  spawnBoost(x: number, y: number, rotation: number): void {
    this.spawn(x, y, rotation + Math.PI, 0x79d7ff, 0.38, 90, 8);
  }

  update(deltaSeconds: number): void {
    for (let i = this.particles.length - 1; i >= 0; i -= 1) {
      const particle = this.particles[i];
      particle.life -= deltaSeconds;
      particle.view.x += particle.vx * deltaSeconds;
      particle.view.y += particle.vy * deltaSeconds;
      particle.view.alpha = Math.max(particle.life / particle.maxLife, 0);
      particle.view.scale.set(1 + (1 - particle.view.alpha) * 1.8);

      if (particle.life <= 0) {
        particle.view.destroy();
        this.particles.splice(i, 1);
      }
    }
  }

  private spawn(
    x: number,
    y: number,
    direction: number,
    color: number,
    life: number,
    speed: number,
    size: number,
  ): void {
    const view = new Graphics()
      .circle(0, 0, size + Math.random() * size * 0.55)
      .fill({ color, alpha: 0.58 });
    view.position.set(x, y);
    const spread = (Math.random() - 0.5) * 0.9;
    const velocity = speed * (0.6 + Math.random() * 0.8);
    const particle = {
      view,
      vx: Math.sin(direction + spread) * velocity,
      vy: -Math.cos(direction + spread) * velocity,
      life,
      maxLife: life,
      size,
    };
    void particle.size;
    this.particles.push(particle);
    this.container.addChild(view);
  }
}
