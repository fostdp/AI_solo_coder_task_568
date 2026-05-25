import { Position, FlowerEntity, InsectEntity, SeedEntity, FlowerColor, InsectType } from './types';

export function distance(a: Position, b: Position): number {
  return Math.sqrt((a.x - b.x) ** 2 + (a.y - b.y) ** 2);
}

export function gridToPixel(gridX: number, gridY: number, cellSize: number): Position {
  return {
    x: gridX * cellSize + cellSize / 2,
    y: gridY * cellSize + cellSize / 2
  };
}

export function pixelToGrid(pixelX: number, pixelY: number, cellSize: number): { gridX: number; gridY: number } {
  return {
    gridX: Math.floor(pixelX / cellSize),
    gridY: Math.floor(pixelY / cellSize)
  };
}

export function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

export function lerp(start: number, end: number, t: number): number {
  return start + (end - start) * t;
}

export function lerpPosition(start: Position, end: Position, t: number): Position {
  return {
    x: lerp(start.x, end.x, t),
    y: lerp(start.y, end.y, t)
  };
}

export function randomRange(min: number, max: number): number {
  return Math.random() * (max - min) + min;
}

export function randomInt(min: number, max: number): number {
  return Math.floor(randomRange(min, max + 1));
}

export function createFlowerEntity(
  id: string, gridX: number, gridY: number, color: FlowerColor, cellSize: number): FlowerEntity {
  return {
    id,
    position: gridToPixel(gridX, gridY, cellSize),
    color,
    growthStage: 0,
    pollinated: false,
    gridX,
    gridY
  };
}

export function createInsectEntity(id: string, type: InsectType, x: number, y: number): InsectEntity {
  return {
    id,
    position: { x, y },
    type,
    pollinationCount: 0,
    targetId: null
  };
}

export function createSeedEntity(id: string, x: number, y: number, amount: number = 5): SeedEntity {
  return {
    id,
    position: { x, y },
    amount,
    collected: false
  };
}

export function normalizeAngle(angle: number): number {
  while (angle > Math.PI) angle -= Math.PI * 2;
  while (angle < -Math.PI) angle += Math.PI * 2;
  return angle;
}

export function angle(from: Position, to: Position): number {
  return Math.atan2(to.y - from.y, to.x - from.x);
}

export function moveTowards(current: Position, target: Position, speed: number): Position {
  const dist = distance(current, target);
  if (dist <= speed) {
    return { ...target };
  }
  const t = speed / dist;
  return lerpPosition(current, target, t);
}

export function seedRandom(seed: number): () => number {
  let s = seed;
  return () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
}
