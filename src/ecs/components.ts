import { FlowerColor, InsectType } from '../../shared/game.types.js';

export type ComponentType = 
  | 'position' 
  | 'flower' 
  | 'insect' 
  | 'growth' 
  | 'pollination' 
  | 'target' 
  | 'seed'
  | 'render';

export interface Component {
  type: ComponentType;
}

export interface PositionComponent extends Component {
  type: 'position';
  x: number;
  y: number;
}

export interface FlowerComponent extends Component {
  type: 'flower';
  color: FlowerColor;
  gridX: number;
  gridY: number;
}

export interface InsectComponent extends Component {
  type: 'insect';
  insectType: InsectType;
}

export interface GrowthComponent extends Component {
  type: 'growth';
  stage: number;
  accumulatedTime: number;
}

export interface PollinationComponent extends Component {
  type: 'pollination';
  pollinated: boolean;
  pollinationCount: number;
}

export interface TargetComponent extends Component {
  type: 'target';
  targetEntity: number | null;
}

export interface SeedComponent extends Component {
  type: 'seed';
  amount: number;
  collected: boolean;
}

export interface RenderComponent extends Component {
  type: 'render';
  visible: boolean;
  layer: number;
}

export type ComponentMap = {
  position: PositionComponent;
  flower: FlowerComponent;
  insect: InsectComponent;
  growth: GrowthComponent;
  pollination: PollinationComponent;
  target: TargetComponent;
  seed: SeedComponent;
  render: RenderComponent;
};

export function createPositionComponent(x: number, y: number): PositionComponent {
  return { type: 'position', x, y };
}

export function createFlowerComponent(color: FlowerColor, gridX: number, gridY: number): FlowerComponent {
  return { type: 'flower', color, gridX, gridY };
}

export function createInsectComponent(insectType: InsectType): InsectComponent {
  return { type: 'insect', insectType };
}

export function createGrowthComponent(): GrowthComponent {
  return { type: 'growth', stage: 0, accumulatedTime: 0 };
}

export function createPollinationComponent(): PollinationComponent {
  return { type: 'pollination', pollinated: false, pollinationCount: 0 };
}

export function createTargetComponent(): TargetComponent {
  return { type: 'target', targetEntity: null };
}

export function createSeedComponent(amount: number): SeedComponent {
  return { type: 'seed', amount, collected: false };
}

export function createRenderComponent(layer: number = 0): RenderComponent {
  return { type: 'render', visible: true, layer };
}
