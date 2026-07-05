export const GAME_CONFIG = {
  localPlayerId: 'local-player',
  trackId: 'dev-circuit',
  lapCount: 3,
  worldSize: 4200,
  camera: {
    baseZoom: 0.82,
    boostZoom: 0.74,
    finishZoom: 1.05,
    followSmoothing: 7.5,
    zoomSmoothing: 5.5,
  },
  kart: {
    maxPlaceholderSpeed: 620,
    acceleration: 780,
    braking: 900,
    drag: 420,
    turnRate: 3.25,
    driftTurnBonus: 1.35,
    boostSpeed: 260,
  },
  network: {
    mockPingMs: 42,
    snapshotHz: 30,
  },
} as const;
