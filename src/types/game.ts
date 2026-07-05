export type SceneKey =
  | 'loading'
  | 'main-menu'
  | 'lobby'
  | 'countdown'
  | 'race'
  | 'paused'
  | 'results'
  | 'disconnected';

export interface Vector2 {
  x: number;
  y: number;
}

export interface InputState {
  accelerate: boolean;
  brake: boolean;
  left: boolean;
  right: boolean;
  drift: boolean;
  boost: boolean;
  sequence: number;
  clientTime: number;
}

export interface PlayerSnapshot {
  id: string;
  name: string;
  position: Vector2;
  rotation: number;
  speed: number;
  lap: number;
  racePosition: number;
  drifting: boolean;
  boosting: boolean;
  finished: boolean;
  color: number;
}

export interface GameSnapshot {
  serverTime: number;
  raceTime: number;
  trackId: string;
  lapCount: number;
  localPlayerId: string;
  players: PlayerSnapshot[];
}

export interface RaceResult {
  playerId: string;
  name: string;
  rank: number;
  totalTime: number;
  bestLap: number;
}

export interface CountdownPacket {
  value: number | 'GO';
  startsAt: number;
}

export interface PowerupPacket {
  playerId: string;
  slot: string;
  activated: boolean;
}

export interface RaceFinishPacket {
  results: RaceResult[];
}

export interface HudState {
  lap: number;
  lapCount: number;
  racePosition: number;
  speed: number;
  raceTime: number;
  powerup: string;
  fps: number;
  ping: number | null;
  players: PlayerSnapshot[];
}
