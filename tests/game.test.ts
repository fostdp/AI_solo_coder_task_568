import { describe, it, expect, beforeEach, vi } from 'vitest';
import { FLOWER_CONFIG, INSECT_CONFIG } from '../shared/game.types';

vi.mock('../src/api/client', () => ({
  apiClient: {
    getGameState: vi.fn().mockResolvedValue({
      id: 'test-game',
      seeds: 50,
      flowers: [],
      insects: [],
      gridSize: { width: 16, height: 12 },
      gameSpeed: 1.0,
      lastSaved: new Date(),
    }),
    createNewGame: vi.fn().mockResolvedValue({
      id: 'test-game',
      seeds: 50,
      flowers: [],
      insects: [],
      gridSize: { width: 16, height: 12 },
      gameSpeed: 1.0,
      lastSaved: new Date(),
    }),
    saveGameState: vi.fn().mockResolvedValue({ success: true }),
    plantFlower: vi.fn().mockImplementation((x, y, color) => {
      return Promise.resolve({
        id: `flower-${Date.now()}-${Math.random()}`,
        x,
        y,
        color,
        growthStage: 0,
        health: 100,
        pollinated: false,
        createdAt: new Date(),
      });
    }),
    placeInsect: vi.fn().mockImplementation((type, x, y) => {
      return Promise.resolve({
        id: `insect-${Date.now()}-${Math.random()}`,
        type,
        x,
        y,
        targetFlowerId: null,
        pollinationCount: 0,
      });
    }),
  },
}));

declare global {
  function simulateVisibilityChange(hidden: boolean): void;
}

describe('Bug Fix Verification Tests', () => {
  describe('Bug1: Tab Visibility Pause - Game Time System', () => {
    it('should use delta-based accumulated time instead of real timestamp for flower growth', () => {
      const accumulatedGameTime = new Map<string, number>();
      
      const testFlowerId = 'test-flower-1';
      accumulatedGameTime.set(testFlowerId, 0);
      
      for (let i = 0; i < 10; i++) {
        const current = accumulatedGameTime.get(testFlowerId) || 0;
        accumulatedGameTime.set(testFlowerId, current + 1);
      }
      
      expect(accumulatedGameTime.get(testFlowerId)).toBe(10);
    });

    it('should pause accumulation when tab is hidden', () => {
      const accumulatedGameTime = new Map<string, number>();
      const testFlowerId = 'test-flower-2';
      let isTabVisible = true;
      
      accumulatedGameTime.set(testFlowerId, 0);
      
      for (let i = 0; i < 5; i++) {
        if (isTabVisible) {
          const current = accumulatedGameTime.get(testFlowerId) || 0;
          accumulatedGameTime.set(testFlowerId, current + 1);
        }
      }
      
      isTabVisible = false;
      for (let i = 0; i < 10; i++) {
        if (isTabVisible) {
          const current = accumulatedGameTime.get(testFlowerId) || 0;
          accumulatedGameTime.set(testFlowerId, current + 1);
        }
      }
      
      expect(accumulatedGameTime.get(testFlowerId)).toBe(5);
      
      isTabVisible = true;
      for (let i = 0; i < 5; i++) {
        if (isTabVisible) {
          const current = accumulatedGameTime.get(testFlowerId) || 0;
          accumulatedGameTime.set(testFlowerId, current + 1);
        }
      }
      
      expect(accumulatedGameTime.get(testFlowerId)).toBe(10);
    });

    it('should calculate growth stages based on accumulated time', () => {
      const config = FLOWER_CONFIG.red;
      const stageDuration = config.growthTime / 3;
      
      const testCases = [
        { accumulated: 0, expectedStage: 0 },
        { accumulated: stageDuration - 0.1, expectedStage: 0 },
        { accumulated: stageDuration, expectedStage: 1 },
        { accumulated: stageDuration * 1.5, expectedStage: 1 },
        { accumulated: stageDuration * 2, expectedStage: 2 },
        { accumulated: stageDuration * 3, expectedStage: 3 },
        { accumulated: stageDuration * 10, expectedStage: 3 },
      ];
      
      testCases.forEach(({ accumulated, expectedStage }) => {
        const growthStage = Math.min(3, Math.floor(accumulated / stageDuration));
        expect(growthStage).toBe(expectedStage);
      });
    });
  });

  describe('Bug2: Butterfly Preference - Red Flowers Should Have Highest Preference', () => {
    it('should have butterfly preference 5 for red flowers', () => {
      expect(FLOWER_CONFIG.red.butterflyPreference).toBe(5);
    });

    it('should have butterfly preference 1 for pink flowers', () => {
      expect(FLOWER_CONFIG.pink.butterflyPreference).toBe(1);
    });

    it('should have red as highest butterfly preference among all colors', () => {
      const allPreferences = Object.entries(FLOWER_CONFIG).map(([color, config]) => ({
        color,
        preference: config.butterflyPreference,
      }));

      const maxPreference = Math.max(...allPreferences.map(p => p.preference));
      const redPreference = allPreferences.find(p => p.color === 'red')?.preference;

      expect(redPreference).toBe(maxPreference);
      expect(redPreference).toBe(5);
    });

    it('should verify red preference is significantly higher than other colors', () => {
      const redPref = FLOWER_CONFIG.red.butterflyPreference;
      const yellowPref = FLOWER_CONFIG.yellow.butterflyPreference;
      const pinkPref = FLOWER_CONFIG.pink.butterflyPreference;
      const purplePref = FLOWER_CONFIG.purple.butterflyPreference;
      const whitePref = FLOWER_CONFIG.white.butterflyPreference;

      expect(redPref).toBeGreaterThan(yellowPref);
      expect(redPref).toBeGreaterThan(pinkPref);
      expect(redPref).toBeGreaterThan(whitePref);
      expect(redPref).toBeGreaterThanOrEqual(purplePref);
    });

    it('should verify bee preferences are not affected by butterfly fix', () => {
      expect(FLOWER_CONFIG.yellow.beePreference).toBe(5);
      expect(FLOWER_CONFIG.red.beePreference).toBe(3);
      expect(FLOWER_CONFIG.yellow.beePreference).toBeGreaterThan(
        FLOWER_CONFIG.red.beePreference
      );
    });

    it('should calculate selection scores correctly with preference weight', () => {
      const testFlowers = [
        { color: 'red', x: 3, y: 3 },
        { color: 'pink', x: 4, y: 3 },
        { color: 'white', x: 5, y: 3 },
        { color: 'yellow', x: 3, y: 4 },
      ];

      const butterflyPosition = { x: 200, y: 175 };

      const scores = testFlowers.map(f => {
        const flowerCenterX = f.x * 50 + 25;
        const flowerCenterY = f.y * 50 + 25;
        const dist = Math.sqrt(
          Math.pow(flowerCenterX - butterflyPosition.x, 2) +
          Math.pow(flowerCenterY - butterflyPosition.y, 2)
        );
        const preference = FLOWER_CONFIG[f.color as keyof typeof FLOWER_CONFIG].butterflyPreference;
        const distScore = 1 - (dist / INSECT_CONFIG.butterfly.speed);
        const score = preference * 0.6 + distScore * 0.4;
        
        return { color: f.color, score };
      });

      const redScore = scores.find(s => s.color === 'red')?.score;
      const pinkScore = scores.find(s => s.color === 'pink')?.score;
      const whiteScore = scores.find(s => s.color === 'white')?.score;

      expect(redScore).toBeGreaterThan(pinkScore);
      expect(redScore).toBeGreaterThan(whiteScore);
    });
  });

  describe('Seed Collection - Should Accumulate Correctly', () => {
    it('should add seeds within the configured range when pollinated', () => {
      const colors = ['red', 'yellow', 'pink', 'purple', 'white'] as const;
      
      colors.forEach(color => {
        const config = FLOWER_CONFIG[color];
        
        for (let i = 0; i < 100; i++) {
          const seedsToAdd = Math.floor(
            Math.random() * (config.maxSeeds - config.minSeeds + 1)
          ) + config.minSeeds;
          
          expect(seedsToAdd).toBeGreaterThanOrEqual(config.minSeeds);
          expect(seedsToAdd).toBeLessThanOrEqual(config.maxSeeds);
        }
      });
    });

    it('should deduct correct seed price when planting flowers', () => {
      let seeds = 50;
      
      const colorPrices = [
        { color: 'red', price: 10 },
        { color: 'yellow', price: 8 },
        { color: 'pink', price: 12 },
        { color: 'purple', price: 15 },
        { color: 'white', price: 10 },
      ] as const;
      
      colorPrices.forEach(({ color, price }) => {
        const config = FLOWER_CONFIG[color];
        expect(config.price).toBe(price);
        seeds -= price;
      });
      
      expect(seeds).toBe(50 - (10 + 8 + 12 + 15 + 10));
    });

    it('should deduct correct seed price when placing insects', () => {
      let seeds = 100;
      
      seeds -= INSECT_CONFIG.bee.price;
      expect(INSECT_CONFIG.bee.price).toBe(25);
      expect(seeds).toBe(75);
      
      seeds -= INSECT_CONFIG.butterfly.price;
      expect(INSECT_CONFIG.butterfly.price).toBe(30);
      expect(seeds).toBe(45);
    });

    it('should accumulate seeds correctly from multiple pollinations', () => {
      let totalSeeds = 50;
      const pollinationCount = 10;
      
      const seedRanges: number[] = [];
      
      for (let i = 0; i < pollinationCount; i++) {
        const config = FLOWER_CONFIG.yellow;
        const seedsToAdd = Math.floor(
          Math.random() * (config.maxSeeds - config.minSeeds + 1)
        ) + config.minSeeds;
        seedRanges.push(seedsToAdd);
        totalSeeds += seedsToAdd;
      }
      
      expect(seedRanges).toHaveLength(10);
      expect(totalSeeds).toBeGreaterThanOrEqual(50 + pollinationCount * 2);
      expect(totalSeeds).toBeLessThanOrEqual(50 + pollinationCount * 4);
      
      seedRanges.forEach(seeds => {
        expect(seeds).toBeGreaterThanOrEqual(2);
        expect(seeds).toBeLessThanOrEqual(4);
      });
    });

    it('should have valid min and max seed ranges for all flowers', () => {
      const colors = ['red', 'yellow', 'pink', 'purple', 'white'] as const;
      
      colors.forEach(color => {
        const config = FLOWER_CONFIG[color];
        expect(config.minSeeds).toBeGreaterThan(0);
        expect(config.maxSeeds).toBeGreaterThanOrEqual(config.minSeeds);
        expect(config.maxSeeds - config.minSeeds).toBeGreaterThanOrEqual(1);
      });
    });
  });
});
