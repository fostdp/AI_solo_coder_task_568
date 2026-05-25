import { EntityManager, entityManager } from './entityManager.js';
import {
  System,
  GrowthSystem,
  MovementSystem,
  TargetingSystem,
  PollinationSystem,
  SeedSystem
} from './systems.js';
import { Entity } from './entity.js';
import { FlowerColor, InsectType } from '../../shared/game.types.js';
import {
  createPositionComponent,
  createFlowerComponent,
  createInsectComponent,
  createGrowthComponent,
  createPollinationComponent,
  createTargetComponent,
  createSeedComponent,
  createRenderComponent
} from './components.js';

export class World {
  private entityManager: EntityManager;
  private systems: System[] = [];
  private growthSystem: GrowthSystem;
  private movementSystem: MovementSystem;
  private targetingSystem: TargetingSystem;
  private pollinationSystem: PollinationSystem;
  private seedSystem: SeedSystem;
  private totalSeeds: number = 50;
  private isTabVisible: boolean = true;

  constructor(useSharedManager: boolean = true) {
    this.entityManager = useSharedManager ? entityManager : new EntityManager();
    
    this.growthSystem = new GrowthSystem(this.entityManager);
    this.movementSystem = new MovementSystem(this.entityManager);
    this.targetingSystem = new TargetingSystem(this.entityManager);
    this.pollinationSystem = new PollinationSystem(this.entityManager);
    this.seedSystem = new SeedSystem(this.entityManager);

    this.systems = [
      this.growthSystem,
      this.movementSystem,
      this.targetingSystem,
      this.pollinationSystem,
      this.seedSystem
    ];

    this.pollinationSystem.setOnPollinationCallback((seedsGained) => {
      this.totalSeeds += seedsGained;
    });
  }

  createFlower(
    color: FlowerColor,
    gridX: number,
    gridY: number,
    externalId?: string
  ): Entity {
    const entity = this.entityManager.createEntity(externalId);
    const pixelX = gridX * 50 + 25;
    const pixelY = gridY * 50 + 25;

    this.entityManager.addComponent(entity, 'position', createPositionComponent(pixelX, pixelY));
    this.entityManager.addComponent(entity, 'flower', createFlowerComponent(color, gridX, gridY));
    this.entityManager.addComponent(entity, 'growth', createGrowthComponent());
    this.entityManager.addComponent(entity, 'pollination', createPollinationComponent());
    this.entityManager.addComponent(entity, 'render', createRenderComponent(1));

    return entity;
  }

  createInsect(
    insectType: InsectType,
    x: number,
    y: number,
    externalId?: string
  ): Entity {
    const entity = this.entityManager.createEntity(externalId);

    this.entityManager.addComponent(entity, 'position', createPositionComponent(x, y));
    this.entityManager.addComponent(entity, 'insect', createInsectComponent(insectType));
    this.entityManager.addComponent(entity, 'target', createTargetComponent());
    this.entityManager.addComponent(entity, 'pollination', createPollinationComponent());
    this.entityManager.addComponent(entity, 'render', createRenderComponent(2));

    return entity;
  }

  createSeedEntity(x: number, y: number, amount: number): Entity {
    const entity = this.entityManager.createEntity();

    this.entityManager.addComponent(entity, 'position', createPositionComponent(x, y));
    this.entityManager.addComponent(entity, 'seed', createSeedComponent(amount));
    this.entityManager.addComponent(entity, 'render', createRenderComponent(0));

    return entity;
  }

  removeEntity(entity: Entity): void {
    this.entityManager.removeEntity(entity);
  }

  getEntityManager(): EntityManager {
    return this.entityManager;
  }

  setGameSpeed(speed: number): void {
    this.systems.forEach(system => system.setGameSpeed(speed));
  }

  setTabVisible(visible: boolean): void {
    this.isTabVisible = visible;
    this.systems.forEach(system => system.setActive(visible));
  }

  update(deltaTime: number): void {
    if (!this.isTabVisible) return;
    
    this.systems.forEach(system => system.update(deltaTime));
  }

  getTotalSeeds(): number {
    return this.totalSeeds;
  }

  setTotalSeeds(seeds: number): void {
    this.totalSeeds = seeds;
  }

  getFlowerEntities(): Entity[] {
    return this.entityManager.getEntitiesWithComponents(['flower', 'position']);
  }

  getInsectEntities(): Entity[] {
    return this.entityManager.getEntitiesWithComponents(['insect', 'position']);
  }

  getSeedEntities(): Entity[] {
    return this.entityManager.getEntitiesWithComponents(['seed', 'position']);
  }

  reset(): void {
    this.entityManager.reset();
    this.totalSeeds = 50;
  }

  collectSeed(entity: Entity): number | null {
    return this.seedSystem.collectSeed(entity);
  }
}
