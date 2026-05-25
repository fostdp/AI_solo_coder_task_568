export type FlowerColor = 'red' | 'yellow' | 'pink' | 'purple' | 'white';
export type InsectType = 'bee' | 'butterfly';

export interface Position {
  x: number;
  y: number;
}

export interface FlowerEntity {
  id: string;
  position: Position;
  color: FlowerColor;
  growthStage: number;
  pollinated: boolean;
  gridX: number;
  gridY: number;
}

export interface InsectEntity {
  id: string;
  position: Position;
  type: InsectType;
  pollinationCount: number;
  targetId: string | null;
}

export interface SeedEntity {
  id: string;
  position: Position;
  amount: number;
  collected: boolean;
}

export interface RendererConfig {
  cellSize: number;
  gridWidth: number;
  gridHeight: number;
  backgroundColor?: string;
}

export const FLOWER_COLOR_MAP: Record<FlowerColor, string> = {
  red: '#E74C3C',
  yellow: '#F1C40F',
  pink: '#FF69B4',
  purple: '#9B59B6',
  white: '#ECF0F1'
};

export const DEFAULT_CONFIG: RendererConfig = {
  cellSize: 50,
  gridWidth: 16,
  gridHeight: 12,
  backgroundColor: '#87CEEB'
};
