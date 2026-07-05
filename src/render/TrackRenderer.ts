import { Container, Graphics } from 'pixi.js';

export class TrackRenderer {
  readonly container = new Container();

  constructor() {
    this.container.sortableChildren = true;
    this.buildGrassTiles();
    this.buildRoad();
    this.buildWalls();
    this.buildCheckpoints();
    this.buildFinishLine();
    this.buildDecorations();
    this.buildLighting();
  }

  private buildGrassTiles(): void {
    const tiles = new Graphics();
    const tileSize = 160;
    const range = 17;

    for (let y = -range; y <= range; y += 1) {
      for (let x = -range; x <= range; x += 1) {
        const color = (x + y) % 2 === 0 ? 0x2b7a3d : 0x246b36;
        tiles
          .rect(x * tileSize, y * tileSize, tileSize, tileSize)
          .fill({ color });
      }
    }

    tiles.zIndex = -30;
    this.container.addChild(tiles);
  }

  private buildRoad(): void {
    const road = new Graphics();
    road
      .roundRect(-1260, -760, 2520, 420, 160)
      .fill({ color: 0x40464f })
      .roundRect(-1260, 340, 2520, 420, 160)
      .fill({ color: 0x40464f })
      .roundRect(-1260, -760, 420, 1520, 160)
      .fill({ color: 0x40464f })
      .roundRect(840, -760, 420, 1520, 160)
      .fill({ color: 0x40464f });

    road
      .roundRect(-980, -480, 1960, 260, 100)
      .fill({ color: 0x303740 })
      .roundRect(-980, 220, 1960, 260, 100)
      .fill({ color: 0x303740 })
      .roundRect(-980, -480, 260, 960, 100)
      .fill({ color: 0x303740 })
      .roundRect(720, -480, 260, 960, 100)
      .fill({ color: 0x303740 });

    road.zIndex = -20;
    this.container.addChild(road);

    const lane = new Graphics();
    for (let x = -760; x <= 760; x += 220) {
      lane.rect(x, -552, 90, 10).fill({ color: 0xe8edf5, alpha: 0.58 });
      lane.rect(x, 552, 90, 10).fill({ color: 0xe8edf5, alpha: 0.58 });
    }
    for (let y = -330; y <= 330; y += 180) {
      lane.rect(-1052, y, 10, 78).fill({ color: 0xe8edf5, alpha: 0.58 });
      lane.rect(1052, y, 10, 78).fill({ color: 0xe8edf5, alpha: 0.58 });
    }
    lane.zIndex = -10;
    this.container.addChild(lane);
  }

  private buildWalls(): void {
    const walls = new Graphics();
    walls
      .roundRect(-1360, -860, 2720, 80, 32)
      .fill({ color: 0x1c2229 })
      .roundRect(-1360, 780, 2720, 80, 32)
      .fill({ color: 0x1c2229 })
      .roundRect(-1360, -860, 80, 1720, 32)
      .fill({ color: 0x1c2229 })
      .roundRect(1280, -860, 80, 1720, 32)
      .fill({ color: 0x1c2229 })
      .roundRect(-720, -180, 1440, 360, 120)
      .fill({ color: 0x1d4e2b });

    walls.zIndex = -8;
    this.container.addChild(walls);
  }

  private buildCheckpoints(): void {
    const checkpoints = new Graphics();
    checkpoints
      .rect(-1160, 316, 24, 470)
      .fill({ color: 0x69d2e7, alpha: 0.2 })
      .rect(1136, -786, 24, 470)
      .fill({ color: 0x69d2e7, alpha: 0.2 })
      .rect(-280, -786, 560, 24)
      .fill({ color: 0x69d2e7, alpha: 0.2 });
    checkpoints.zIndex = -6;
    this.container.addChild(checkpoints);
  }

  private buildFinishLine(): void {
    const finish = new Graphics();
    const size = 36;
    for (let row = 0; row < 12; row += 1) {
      for (let col = 0; col < 3; col += 1) {
        finish
          .rect(-1140 + col * size, 330 + row * size, size, size)
          .fill({ color: (row + col) % 2 === 0 ? 0xf5f7fb : 0x101216 });
      }
    }
    finish.zIndex = -2;
    this.container.addChild(finish);
  }

  private buildDecorations(): void {
    const decorations = new Graphics();
    for (let i = 0; i < 34; i += 1) {
      const angle = (i / 34) * Math.PI * 2;
      const radiusX = 1630 + (i % 4) * 44;
      const radiusY = 1040 + (i % 5) * 32;
      const x = Math.cos(angle) * radiusX;
      const y = Math.sin(angle) * radiusY;
      decorations.circle(x, y, 24 + (i % 3) * 8).fill({ color: 0x315f3c });
      decorations.rect(x - 5, y + 10, 10, 28).fill({ color: 0x513a24 });
    }

    for (let i = 0; i < 16; i += 1) {
      decorations
        .roundRect(-620 + i * 82, -1060, 40, 90, 8)
        .fill({ color: i % 2 ? 0xf5c84b : 0xe55d4f });
    }
    decorations.zIndex = -25;
    this.container.addChild(decorations);
  }

  private buildLighting(): void {
    const lights = new Graphics();
    const lamps = [
      [-1180, -700],
      [1180, -700],
      [-1180, 700],
      [1180, 700],
      [0, -690],
      [0, 690],
    ] as const;

    for (const [x, y] of lamps) {
      lights.circle(x, y, 180).fill({ color: 0xf5c84b, alpha: 0.08 });
      lights.circle(x, y, 12).fill({ color: 0xf8d66d });
    }

    lights.zIndex = 20;
    this.container.addChild(lights);
  }
}
