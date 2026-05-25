import { EntityManager } from './entityManager.js';
import { FLOWER_CONFIG, INSECT_CONFIG } from '../../shared/game.types.js';

export abstract class System {
  protected entityManager: EntityManager;
  protected gameSpeed: number = 1.0;
  protected isActive: boolean = true;

  constructor(entityManager: EntityManager) {
    this.entityManager = entityManager;
  }

  setGameSpeed(speed: number): void {
    this.gameSpeed = speed;
  }

  setActive(active: boolean): void {
    this.isActive = active;
  }

  abstract update(deltaTime: number): void;
}

export class GrowthSystem extends System {
  update(deltaTime: number): void {
    if (!this.isActive) return;

    const adjustedDelta = (deltaTime * this.gameSpeed) / 1000;
    const flowers = this.entityManager.getEntitiesWithComponents([
      'flower', 'growth', 'position'
    ]);

    for (const entity of flowers) {
      const flower = this.entityManager.getComponent(entity, 'flower');
      const growth = this.entityManager.getComponent(entity, 'growth');

      if (!flower || !growth || growth.stage >= 3) continue;

      growth.accumulatedTime += adjustedDelta;

      const config = FLOWER_CONFIG[flower.color];
      const stageDuration = config.growthTime / 3;
      const newStage = Math.min(3, Math.floor(growth.accumulatedTime / stageDuration));

      if (newStage !== growth.stage) {
        growth.stage = newStage;
      }
    }
  }
}

export class MovementSystem extends System {
  update(deltaTime: number): void {
    if (!this.isActive) return;

    const adjustedDelta = deltaTime * this.gameSpeed;
    const insects = this.entityManager.getEntitiesWithComponents([
      'insect', 'position', 'target'
    ]);

    for (const entity of insects) {
      const insect = this.entityManager.getComponent(entity, 'insect');
      const position = this.entityManager.getComponent(entity, 'position');
      const target = this.entityManager.getComponent(entity, 'target');

      if (!insect || !position || !target) continue;

      const config = INSECT_CONFIG[insect.insectType];

      if (target.targetEntity !== null) {
        const targetPosition = this.entityManager.getComponent(
          target.targetEntity, 'position'
        );

        if (targetPosition) {
          const targetX = targetPosition.x;
          const targetY = targetPosition.y;
          const dx = targetX - position.x;
          const dy = targetY - position.y;
          const dist = Math.sqrt(dx * dx + dy * dy);

          if (dist > 5) {
            const speed = config.speed * (adjustedDelta / 1000);
            position.x += (dx / dist) * speed;
            position.y += (dy / dist) * speed;
          }
        } else {
          target.targetEntity = null;
        }
      }

      if (target.targetEntity === null) {
        position.x += (Math.random() - 0.5) * 30 * (adjustedDelta / 1000);
        position.y += (Math.random() - 0.5) * 30 * (adjustedDelta / 1000);
      }

      position.x = Math.max(10, Math.min(790, position.x));
      position.y = Math.max(10, Math.min(590, position.y));
    }
  }
}

export class TargetingSystem extends System {
  update(deltaTime: number): void {
    if (!this.isActive) return;

    const insects = this.entityManager.getEntitiesWithComponents([
      'insect', 'position', 'target'
    ]);
    const flowers = this.entityManager.getEntitiesWithComponents([
      'flower', 'growth', 'pollination', 'position'
    ]);

    for (const entity of insects) {
      const insect = this.entityManager.getComponent(entity, 'insect');
      const position = this.entityManager.getComponent(entity, 'position');
      const target = this.entityManager.getComponent(entity, 'target');

      if (!insect || !position || !target) continue;

      if (target.targetEntity !== null) {
        const targetFlowerExists = this.entityManager.entityExists(target.targetEntity);
        const targetGrowth = targetFlowerExists 
          ? this.entityManager.getComponent(target.targetEntity, 'growth')
          : null;
        const targetPollination = targetFlowerExists
          ? this.entityManager.getComponent(target.targetEntity, 'pollination')
          : null;

        if (!targetFlowerExists || !targetGrowth || targetGrowth.stage < 2 || 
            targetPollination?.pollinated) {
          target.targetEntity = null;
        }
      }

      if (target.targetEntity === null) {
        const config = INSECT_CONFIG[insect.insectType];
        const preferenceKey = insect.insectType === 'bee' 
          ? 'beePreference' 
          : 'butterflyPreference';

        let bestFlower: number | null = null;
        let bestScore = -1;

        for (const flowerEntity of flowers) {
          const growth = this.entityManager.getComponent(flowerEntity, 'growth');
          const pollination = this.entityManager.getComponent(flowerEntity, 'pollination');
          const flowerPosition = this.entityManager.getComponent(flowerEntity, 'position');
          const flower = this.entityManager.getComponent(flowerEntity, 'flower');

          if (!growth || !pollination || !flowerPosition || !flower) continue;
          if (growth.stage < 2 || pollination.pollinated) continue;

          const dist = Math.sqrt(
            Math.pow(position.x - flowerPosition.x, 2) +
            Math.pow(position.y - flowerPosition.y, 2)
          );

          if (dist > config.maxDistance) continue;

          const preference = FLOWER_CONFIG[flower.color][preferenceKey];
          const distScore = 1 - (dist / config.maxDistance);
          const score = preference * 0.6 + distScore * 0.4;

          if (score > bestScore) {
            bestScore = score;
            bestFlower = flowerEntity;
          }
        }

        target.targetEntity = bestFlower;
      }
    }
  }
}

export class PollinationSystem extends System {
  private onPollinationCallback?: (seedsGained: number) => void;

  setOnPollinationCallback(callback: (seedsGained: number) => void): void {
    this.onPollinationCallback = callback;
  }

  update(deltaTime: number): void {
    if (!this.isActive) return;

    const insects = this.entityManager.getEntitiesWithComponents([
      'insect', 'position', 'target', 'pollination'
    ]);

    for (const entity of insects) {
      const position = this.entityManager.getComponent(entity, 'position');
      const target = this.entityManager.getComponent(entity, 'target');
      const insectPollination = this.entityManager.getComponent(entity, 'pollination');

      if (!position || !target || !insectPollination || target.targetEntity === null) continue;

      const flowerPosition = this.entityManager.getComponent(target.targetEntity, 'position');
      const flowerPollination = this.entityManager.getComponent(target.targetEntity, 'pollination');
      const flower = this.entityManager.getComponent(target.targetEntity, 'flower');

      if (!flowerPosition || !flowerPollination || !flower) continue;

      const dist = Math.sqrt(
        Math.pow(position.x - flowerPosition.x, 2) +
        Math.pow(position.y - flowerPosition.y, 2)
      );

      if (dist < 25 && !flowerPollination.pollinated) {
        flowerPollination.pollinated = true;
        flowerPollination.pollinationCount++;
        insectPollination.pollinationCount++;

        const config = FLOWER_CONFIG[flower.color];
        const seedsGained = Math.floor(
          Math.random() * (config.maxSeeds - config.minSeeds + 1)
        ) + config.minSeeds;

        this.onPollinationCallback?.(seedsGained);
        target.targetEntity = null;
      }
    }
  }
}

export class SeedSystem extends System {
  update(deltaTime: number): void {
    if (!this.isActive) return;

    const seeds = this.entityManager.getEntitiesWithComponents(['seed', 'position']);

    for (const entity of seeds) {
      const seed = this.entityManager.getComponent(entity, 'seed');

      if (seed?.collected) {
        this.entityManager.removeEntity(entity);
      }
    }
  }

  collectSeed(entity: number): number | null {
    const seed = this.entityManager.getComponent(entity, 'seed');
    if (!seed || seed.collected) return null;

    seed.collected = true;
    return seed.amount;
  }
}
