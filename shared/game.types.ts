
export type FlowerColor = 'red' | 'yellow' | 'pink' | 'purple' | 'white';
export type InsectType = 'bee' | 'butterfly';

export interface Flower {
  id: string;
  x: number;
  y: number;
  gridX: number;
  gridY: number;
  color: FlowerColor;
  growthStage: number;
  health: number;
  pollinated: boolean;
  createdAt: Date;
}

export interface Insect {
  id: string;
  type: InsectType;
  x: number;
  y: number;
  targetFlowerId: string | null;
  pollinationCount: number;
}

export interface GameState {
  id: string;
  seeds: number;
  flowers: Flower[];
  insects: Insect[];
  gridSize: { width: number; height: number };
  gameSpeed: number;
  lastSaved: Date;
}

export const FLOWER_CONFIG: Record<FlowerColor, {
  beePreference: number;
  butterflyPreference: number;
  growthTime: number;
  minSeeds: number;
  maxSeeds: number;
  price: number;
}> = {
  red: { beePreference: 3, butterflyPreference: 5, growthTime: 15, minSeeds: 3, maxSeeds: 5, price: 10 },
  yellow: { beePreference: 5, butterflyPreference: 2, growthTime: 12, minSeeds: 2, maxSeeds: 4, price: 8 },
  pink: { beePreference: 2, butterflyPreference: 1, growthTime: 18, minSeeds: 4, maxSeeds: 6, price: 12 },
  purple: { beePreference: 1, butterflyPreference: 4, growthTime: 20, minSeeds: 5, maxSeeds: 7, price: 15 },
  white: { beePreference: 2, butterflyPreference: 3, growthTime: 14, minSeeds: 3, maxSeeds: 5, price: 10 }
};

export const INSECT_CONFIG: Record<InsectType, {
  speed: number;
  pollinationTime: number;
  maxDistance: number;
  price: number;
}> = {
  bee: { speed: 120, pollinationTime: 2, maxDistance: 300, price: 25 },
  butterfly: { speed: 80, pollinationTime: 3, maxDistance: 400, price: 30 }
};
