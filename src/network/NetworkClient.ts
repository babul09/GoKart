import type {
  CountdownPacket,
  GameSnapshot,
  InputState,
  PowerupPacket,
  RaceFinishPacket,
} from '../types/game';
import type { Unsubscribe } from '../utils/EventEmitter';

export interface NetworkClient {
  connect(): Promise<void>;
  disconnect(): void;
  sendInput(input: InputState): void;
  onPlayerSnapshot(listener: (snapshot: GameSnapshot) => void): Unsubscribe;
  onRaceStart(listener: () => void): Unsubscribe;
  onRaceFinish(listener: (packet: RaceFinishPacket) => void): Unsubscribe;
  onCountdown(listener: (packet: CountdownPacket) => void): Unsubscribe;
  onPowerup(listener: (packet: PowerupPacket) => void): Unsubscribe;
}

export interface DevelopmentNetworkClient extends NetworkClient {
  update(deltaSeconds: number): void;
}
