import { Container } from 'pixi.js';
import { GAME_CONFIG } from '../config/gameConfig';
import { CameraController } from '../camera/CameraController';
import { KartView } from '../entities/KartView';
import type { DevelopmentNetworkClient } from '../network/NetworkClient';
import { ParticleSystem } from '../render/ParticleSystem';
import { SkidMarkSystem } from '../render/SkidMarkSystem';
import { TrackRenderer } from '../render/TrackRenderer';
import type { GameSnapshot, HudState, PlayerSnapshot, PowerupPacket } from '../types/game';
import type { Unsubscribe } from '../utils/EventEmitter';
import { BaseScene } from './BaseScene';

export class RaceScene extends BaseScene {
  readonly key = 'race' as const;
  private readonly world = new Container();
  private readonly camera = new CameraController();
  private readonly track = new TrackRenderer();
  private readonly particles = new ParticleSystem();
  private readonly skids = new SkidMarkSystem();
  private readonly karts = new Map<string, KartView>();
  private readonly unsubscribers: Unsubscribe[] = [];
  private latestSnapshot: GameSnapshot | null = null;
  private powerupSlot = '';
  private boostToneCooldown = 0;

  enter(): void {
    this.context.renderer.setVisible(true);
    this.world.sortableChildren = true;
    this.world.addChild(this.track.container, this.skids.container, this.particles.container);
    this.context.renderer.setRoot(this.world);
    this.context.audio.startEngine();
    void this.context.network.connect();

    this.unsubscribers.push(
      this.context.network.onPlayerSnapshot((snapshot) => {
        this.latestSnapshot = snapshot;
      }),
      this.context.network.onPowerup((packet) => this.handlePowerup(packet)),
      this.context.network.onRaceFinish((packet) => {
        this.context.audio.playVictory();
        this.context.navigator.goTo('results', packet.results);
      }),
    );

    this.context.ui.showHud(this.createHudState());
  }

  update(deltaSeconds: number): void {
    if (this.context.input.consumePausePressed()) {
      this.context.navigator.goTo('paused');
      return;
    }

    const input = this.context.input.getState();
    this.context.network.sendInput(input);

    const network = this.context.network;
    if ('update' in network) {
      (network as DevelopmentNetworkClient).update(deltaSeconds);
    }

    const snapshot = this.latestSnapshot;
    if (!snapshot) return;

    for (const player of snapshot.players) {
      const kart = this.ensureKart(player);
      kart.update(player, deltaSeconds, snapshot.raceTime < 0.2);
    }

    this.removeMissingKarts(snapshot.players);
    const localPlayer = snapshot.players.find((player) => player.id === snapshot.localPlayerId);
    if (!localPlayer) return;

    this.updateEffects(localPlayer, deltaSeconds);
    this.camera.update(
      localPlayer.position,
      deltaSeconds,
      {
        width: this.context.renderer.screenWidth,
        height: this.context.renderer.screenHeight,
      },
      this.world,
      localPlayer.boosting,
    );

    this.context.audio.updateEngine(localPlayer.speed, localPlayer.drifting, localPlayer.boosting);
    this.context.ui.updateHud(this.createHudState(snapshot, localPlayer));
  }

  exit(): void {
    this.unsubscribers.forEach((unsubscribe) => unsubscribe());
    this.unsubscribers.length = 0;
    this.context.audio.stopEngine();
    this.context.renderer.clear();
    this.context.ui.clear();
  }

  private ensureKart(player: PlayerSnapshot): KartView {
    const existing = this.karts.get(player.id);
    if (existing) return existing;

    const kart = new KartView(player.id);
    this.karts.set(player.id, kart);
    this.world.addChild(kart.container);
    return kart;
  }

  private removeMissingKarts(players: PlayerSnapshot[]): void {
    const ids = new Set(players.map((player) => player.id));
    for (const [id, kart] of this.karts) {
      if (!ids.has(id)) {
        kart.container.destroy({ children: true });
        this.karts.delete(id);
      }
    }
  }

  private updateEffects(player: PlayerSnapshot, deltaSeconds: number): void {
    const rearX = player.position.x - Math.sin(player.rotation) * 34;
    const rearY = player.position.y + Math.cos(player.rotation) * 34;

    if (Math.abs(player.speed) > 90) {
      this.particles.spawnDust(rearX, rearY, player.rotation);
    }

    if (player.drifting) {
      this.particles.spawnSmoke(rearX, rearY, player.rotation);
      this.skids.add(player.position, player.rotation, deltaSeconds);
      this.camera.shake(3.5, 0.08);
    }

    this.boostToneCooldown -= deltaSeconds;
    if (player.boosting) {
      this.particles.spawnBoost(rearX, rearY, player.rotation);
      this.camera.shake(5, 0.08);
      if (this.boostToneCooldown <= 0) {
        this.boostToneCooldown = 0.55;
        this.context.audio.playBoost();
      }
    }

    this.particles.update(deltaSeconds);
    this.skids.update(deltaSeconds);
  }

  private handlePowerup(packet: PowerupPacket): void {
    if (packet.playerId !== GAME_CONFIG.localPlayerId) return;
    this.powerupSlot = packet.activated ? '' : packet.slot;
  }

  private createHudState(snapshot = this.latestSnapshot, localPlayer?: PlayerSnapshot): HudState {
    const fallbackPlayer = snapshot?.players.find((player) => player.id === snapshot.localPlayerId);
    const player = localPlayer ?? fallbackPlayer;
    return {
      lap: player?.lap ?? 1,
      lapCount: snapshot?.lapCount ?? GAME_CONFIG.lapCount,
      racePosition: player?.racePosition ?? 1,
      speed: player?.speed ?? 0,
      raceTime: snapshot?.raceTime ?? 0,
      powerup: this.powerupSlot,
      fps: this.context.renderer.ticker.FPS,
      ping: GAME_CONFIG.network.mockPingMs,
      players: snapshot?.players ?? [],
    };
  }
}
