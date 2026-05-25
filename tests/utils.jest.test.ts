import {
  distance,
  gridToPixel,
  pixelToGrid,
  clamp,
  lerp,
  lerpPosition,
  randomRange,
  randomInt,
  normalizeAngle,
  angle,
  moveTowards,
  seedRandom,
} from '../src/lib/utils';

describe('Utility Functions', () => {
  describe('distance', () => {
    it('should calculate distance between two points', () => {
      expect(distance({ x: 0, y: 0 }, { x: 3, y: 4 })).toBe(5);
      expect(distance({ x: 0, y: 0 }, { x: 0, y: 0 })).toBe(0);
      expect(distance({ x: 1, y: 1 }, { x: 4, y: 5 })).toBe(5);
    });
  });

  describe('gridToPixel', () => {
    it('should convert grid coordinates to pixel coordinates', () => {
      expect(gridToPixel(0, 0, 50)).toEqual({ x: 25, y: 25 });
      expect(gridToPixel(1, 2, 50)).toEqual({ x: 75, y: 125 });
      expect(gridToPixel(3, 1, 100)).toEqual({ x: 350, y: 150 });
    });
  });

  describe('pixelToGrid', () => {
    it('should convert pixel coordinates to grid coordinates', () => {
      expect(pixelToGrid(25, 25, 50)).toEqual({ gridX: 0, gridY: 0 });
      expect(pixelToGrid(75, 125, 50)).toEqual({ gridX: 1, gridY: 2 });
      expect(pixelToGrid(350, 150, 100)).toEqual({ gridX: 3, gridY: 1 });
    });
  });

  describe('clamp', () => {
    it('should clamp value within range', () => {
      expect(clamp(5, 0, 10)).toBe(5);
      expect(clamp(-1, 0, 10)).toBe(0);
      expect(clamp(11, 0, 10)).toBe(10);
      expect(clamp(0, 0, 10)).toBe(0);
      expect(clamp(10, 0, 10)).toBe(10);
    });
  });

  describe('lerp', () => {
    it('should interpolate between two values', () => {
      expect(lerp(0, 10, 0)).toBe(0);
      expect(lerp(0, 10, 0.5)).toBe(5);
      expect(lerp(0, 10, 1)).toBe(10);
      expect(lerp(5, 15, 0.3)).toBe(8);
    });
  });

  describe('lerpPosition', () => {
    it('should interpolate between two positions', () => {
      expect(lerpPosition({ x: 0, y: 0 }, { x: 10, y: 20 }, 0)).toEqual({ x: 0, y: 0 });
      expect(lerpPosition({ x: 0, y: 0 }, { x: 10, y: 20 }, 0.5)).toEqual({ x: 5, y: 10 });
      expect(lerpPosition({ x: 0, y: 0 }, { x: 10, y: 20 }, 1)).toEqual({ x: 10, y: 20 });
    });
  });

  describe('randomRange', () => {
    it('should return value within range', () => {
      for (let i = 0; i < 100; i++) {
        const value = randomRange(0, 10);
        expect(value).toBeGreaterThanOrEqual(0);
        expect(value).toBeLessThan(10);
      }
    });
  });

  describe('randomInt', () => {
    it('should return integer within inclusive range', () => {
      for (let i = 0; i < 100; i++) {
        const value = randomInt(1, 5);
        expect(Number.isInteger(value)).toBe(true);
        expect(value).toBeGreaterThanOrEqual(1);
        expect(value).toBeLessThanOrEqual(5);
      }
    });
  });

  describe('normalizeAngle', () => {
    it('should normalize angle to [-PI, PI] range', () => {
      expect(normalizeAngle(0)).toBe(0);
      expect(normalizeAngle(Math.PI)).toBe(Math.PI);
      expect(normalizeAngle(-Math.PI)).toBe(-Math.PI);
      expect(normalizeAngle(Math.PI * 2)).toBeCloseTo(0);
      expect(normalizeAngle(Math.PI * 3)).toBeCloseTo(Math.PI);
      expect(normalizeAngle(-Math.PI * 2)).toBeCloseTo(0);
    });
  });

  describe('angle', () => {
    it('should calculate angle between two points', () => {
      expect(angle({ x: 0, y: 0 }, { x: 1, y: 0 })).toBe(0);
      expect(angle({ x: 0, y: 0 }, { x: 0, y: 1 })).toBe(Math.PI / 2);
      expect(angle({ x: 0, y: 0 }, { x: -1, y: 0 })).toBe(Math.PI);
      expect(angle({ x: 0, y: 0 }, { x: 0, y: -1 })).toBe(-Math.PI / 2);
    });
  });

  describe('moveTowards', () => {
    it('should move towards target without overshooting', () => {
      expect(moveTowards({ x: 0, y: 0 }, { x: 10, y: 0 }, 3)).toEqual({ x: 3, y: 0 });
      expect(moveTowards({ x: 0, y: 0 }, { x: 3, y: 4 }, 5)).toEqual({ x: 3, y: 4 });
      expect(moveTowards({ x: 0, y: 0 }, { x: 3, y: 4 }, 10)).toEqual({ x: 3, y: 4 });
    });
  });

  describe('seedRandom', () => {
    it('should generate deterministic random numbers', () => {
      const random1 = seedRandom(42);
      const random2 = seedRandom(42);
      
      for (let i = 0; i < 10; i++) {
        expect(random1()).toBe(random2());
      }
    });

    it('should generate different sequences for different seeds', () => {
      const random1 = seedRandom(42);
      const random2 = seedRandom(123);
      
      const seq1 = Array.from({ length: 10 }, () => random1());
      const seq2 = Array.from({ length: 10 }, () => random2());
      
      expect(seq1).not.toEqual(seq2);
    });
  });
});
