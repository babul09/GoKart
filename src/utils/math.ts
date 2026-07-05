import type { Vector2 } from '../types/game';

export const clamp = (value: number, min: number, max: number): number =>
  Math.min(max, Math.max(min, value));

export const lerp = (from: number, to: number, alpha: number): number =>
  from + (to - from) * alpha;

export const smoothAlpha = (smoothing: number, deltaSeconds: number): number =>
  1 - Math.exp(-smoothing * deltaSeconds);

export const normalizeAngle = (angle: number): number => {
  let wrapped = angle;
  while (wrapped > Math.PI) wrapped -= Math.PI * 2;
  while (wrapped < -Math.PI) wrapped += Math.PI * 2;
  return wrapped;
};

export const lerpAngle = (from: number, to: number, alpha: number): number =>
  from + normalizeAngle(to - from) * alpha;

export const distance = (a: Vector2, b: Vector2): number =>
  Math.hypot(a.x - b.x, a.y - b.y);

export const formatRaceTime = (seconds: number): string => {
  const minutes = Math.floor(seconds / 60);
  const wholeSeconds = Math.floor(seconds % 60);
  const millis = Math.floor((seconds % 1) * 1000);
  return `${minutes}:${wholeSeconds.toString().padStart(2, '0')}.${millis
    .toString()
    .padStart(3, '0')}`;
};
