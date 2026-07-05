import { GAME_CONFIG } from '../config/gameConfig';
import type { DevelopmentNetworkClient } from './NetworkClient';
import type {
  CountdownPacket,
  GameSnapshot,
  InputState,
  PlayerSnapshot,
  PowerupPacket,
  RaceFinishPacket,
} from '../types/game';
import { EventEmitter, type Unsubscribe } from '../utils/EventEmitter';
import { clamp } from '../utils/math';

interface MockKartState {
  id: string;
  name: string;
  x: number;
  y: number;
  rotation: number;
  speed: number;
  color: number;
  lap: number;
  racePosition: number;
  finished: boolean;
  remoteOffset: number;
}

export class MockNetworkClient implements DevelopmentNetworkClient {
  private connected = false;
  private raceTime = 0;
  private snapshotAccumulator = 0;
  private lastInput: InputState | null = null;
  private powerupAccumulator = 0;
  private readonly snapshots = new EventEmitter<GameSnapshot>();
  private readonly raceStarts = new EventEmitter<void>();
  private readonly raceFinishes = new EventEmitter<RaceFinishPacket>();
  private readonly countdowns = new EventEmitter<CountdownPacket>();
  private readonly powerups = new EventEmitter<PowerupPacket>();
  private readonly karts: MockKartState[] = [
    {
      id: GAME_CONFIG.localPlayerId,
      name: 'You',
      x: -960,
      y: 360,
      rotation: Math.PI / 2,
      speed: 0,
      color: 0xf5c84b,
      lap: 1,
      racePosition: 3,
      finished: false,
      remoteOffset: 0,
    },
    {
      id: 'remote-1',
      name: 'Mika',
      x: -820,
      y: 300,
      rotation: Math.PI / 2,
      speed: 410,
      color: 0x4bb3fd,
      lap: 1,
      racePosition: 1,
      finished: false,
      remoteOffset: 0.2,
    },
    {
      id: 'remote-2',
      name: 'Rin',
      x: -900,
      y: 420,
      rotation: Math.PI / 2,
      speed: 380,
      color: 0xef6f6c,
      lap: 1,
      racePosition: 2,
      finished: false,
      remoteOffset: 0.55,
    },
  ];

  async connect(): Promise<void> {
    this.connected = true;
    await Promise.resolve();
  }

  disconnect(): void {
    this.connected = false;
    this.lastInput = null;
  }

  sendInput(input: InputState): void {
    this.lastInput = input;
  }

  update(deltaSeconds: number): void {
    if (!this.connected) return;

    this.raceTime += deltaSeconds;
    this.snapshotAccumulator += deltaSeconds;
    this.powerupAccumulator += deltaSeconds;
    this.updateLocalKart(deltaSeconds);
    this.updateRemotePackets(deltaSeconds);

    if (this.powerupAccumulator > 8) {
      this.powerupAccumulator = 0;
      this.powerups.emit({
        playerId: GAME_CONFIG.localPlayerId,
        slot: 'BOOST',
        activated: false,
      });
    }

    const interval = 1 / GAME_CONFIG.network.snapshotHz;
    if (this.snapshotAccumulator >= interval) {
      this.snapshotAccumulator = 0;
      this.snapshots.emit(this.createSnapshot());
    }
  }

  onPlayerSnapshot(listener: (snapshot: GameSnapshot) => void): Unsubscribe {
    return this.snapshots.subscribe(listener);
  }

  onRaceStart(listener: () => void): Unsubscribe {
    return this.raceStarts.subscribe(listener);
  }

  onRaceFinish(listener: (packet: RaceFinishPacket) => void): Unsubscribe {
    return this.raceFinishes.subscribe(listener);
  }

  onCountdown(listener: (packet: CountdownPacket) => void): Unsubscribe {
    return this.countdowns.subscribe(listener);
  }

  onPowerup(listener: (packet: PowerupPacket) => void): Unsubscribe {
    return this.powerups.subscribe(listener);
  }

  emitCountdown(packet: CountdownPacket): void {
    this.countdowns.emit(packet);
  }

  emitRaceStart(): void {
    this.raceStarts.emit();
  }

  emitRaceFinish(): void {
    this.raceFinishes.emit({
      results: this.karts
        .map((kart, index) => ({
          playerId: kart.id,
          name: kart.name,
          rank: index + 1,
          totalTime: this.raceTime + index * 4.7,
          bestLap: 42.4 + index * 1.8,
        }))
        .sort((a, b) => a.rank - b.rank),
    });
  }

  private updateLocalKart(deltaSeconds: number): void {
    const kart = this.karts[0];
    const input = this.lastInput;
    if (!input) return;

    const speedCap =
      GAME_CONFIG.kart.maxPlaceholderSpeed +
      (input.boost ? GAME_CONFIG.kart.boostSpeed : 0);

    if (input.accelerate) {
      kart.speed += GAME_CONFIG.kart.acceleration * deltaSeconds;
    } else if (input.brake) {
      kart.speed -= GAME_CONFIG.kart.braking * deltaSeconds;
    } else {
      const drag = GAME_CONFIG.kart.drag * deltaSeconds;
      kart.speed = Math.abs(kart.speed) <= drag ? 0 : kart.speed - Math.sign(kart.speed) * drag;
    }

    kart.speed = clamp(kart.speed, -160, speedCap);

    const turnInput = Number(input.right) - Number(input.left);
    const turnBoost = input.drift ? GAME_CONFIG.kart.driftTurnBonus : 1;
    const speedFactor = clamp(Math.abs(kart.speed) / 180, 0, 1.25);
    kart.rotation +=
      turnInput * GAME_CONFIG.kart.turnRate * turnBoost * speedFactor * deltaSeconds;

    kart.x += Math.sin(kart.rotation) * kart.speed * deltaSeconds;
    kart.y -= Math.cos(kart.rotation) * kart.speed * deltaSeconds;

    if (kart.x > 1120 && kart.y > 250) {
      kart.lap = Math.min(GAME_CONFIG.lapCount, kart.lap + 1);
      kart.x = -1120;
    }
  }

  private updateRemotePackets(deltaSeconds: number): void {
    for (const kart of this.karts.slice(1)) {
      const t = this.raceTime * 0.08 + kart.remoteOffset;
      const angle = t * Math.PI * 2;
      kart.x = Math.cos(angle) * 1120;
      kart.y = Math.sin(angle) * 680;
      kart.rotation = angle + Math.PI / 2;
      kart.speed = 360 + Math.sin(this.raceTime + kart.remoteOffset * 12) * 35;
      kart.lap = Math.min(GAME_CONFIG.lapCount, 1 + Math.floor(this.raceTime / 48));
      kart.racePosition = kart.id === 'remote-1' ? 1 : 2;
    }

    void deltaSeconds;
  }

  private createSnapshot(): GameSnapshot {
    const input = this.lastInput;
    const players: PlayerSnapshot[] = this.karts.map((kart) => ({
      id: kart.id,
      name: kart.name,
      position: { x: kart.x, y: kart.y },
      rotation: kart.rotation,
      speed: kart.speed,
      lap: kart.lap,
      racePosition: kart.racePosition,
      drifting: kart.id === GAME_CONFIG.localPlayerId ? Boolean(input?.drift) : false,
      boosting: kart.id === GAME_CONFIG.localPlayerId ? Boolean(input?.boost) : false,
      finished: kart.finished,
      color: kart.color,
    }));

    return {
      serverTime: performance.now() - GAME_CONFIG.network.mockPingMs,
      raceTime: this.raceTime,
      trackId: GAME_CONFIG.trackId,
      lapCount: GAME_CONFIG.lapCount,
      localPlayerId: GAME_CONFIG.localPlayerId,
      players,
    };
  }
}
