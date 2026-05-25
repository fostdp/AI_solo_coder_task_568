import { describe, it, expect, beforeEach } from 'vitest';
import { EntityManager, World, createPositionComponent, createFlowerComponent, createInsectComponent } from '../src/ecs/index.js';
import { FLOWER_CONFIG } from '../shared/game.types.js';

describe('ECS Core Tests', () => {
  describe('EntityManager - Entity Reference Cleanup', () => {
    let entityManager: EntityManager;

    beforeEach(() => {
      entityManager = new EntityManager();
    });

    it('should create entity with components', () => {
      const entity = entityManager.createEntity();
      
      entityManager.addComponent(entity, 'position', createPositionComponent(100, 100));
      entityManager.addComponent(entity, 'flower', createFlowerComponent('red', 2, 2));

      expect(entityManager.hasComponent(entity, 'position')).toBe(true);
      expect(entityManager.hasComponent(entity, 'flower')).toBe(true);
    });

    it('should remove all components when deleting entity', () => {
      const entity = entityManager.createEntity();
      
      entityManager.addComponent(entity, 'position', createPositionComponent(100, 100));
      entityManager.addComponent(entity, 'flower', createFlowerComponent('red', 2, 2));

      entityManager.removeEntity(entity);

      expect(entityManager.hasComponent(entity, 'position')).toBe(false);
      expect(entityManager.hasComponent(entity, 'flower')).toBe(false);
      expect(entityManager.entityExists(entity)).toBe(false);
    });

    it('should cleanup target references when flower entity is deleted', () => {
      const flowerEntity = entityManager.createEntity('flower-1');
      const insectEntity = entityManager.createEntity('insect-1');

      entityManager.addComponent(flowerEntity, 'position', createPositionComponent(100, 100));
      entityManager.addComponent(flowerEntity, 'flower', createFlowerComponent('red', 2, 2));

      entityManager.addComponent(insectEntity, 'position', createPositionComponent(50, 50));
      entityManager.addComponent(insectEntity, 'insect', createInsectComponent('butterfly'));
      
      const targetComp = { type: 'target' as const, targetEntity: flowerEntity };
      entityManager.addComponent(insectEntity, 'target', targetComp);

      expect(entityManager.getComponent(insectEntity, 'target')?.targetEntity).toBe(flowerEntity);

      entityManager.removeEntity(flowerEntity);

      expect(entityManager.getComponent(insectEntity, 'target')?.targetEntity).toBeNull();
    });

    it('should not find deleted entity in component queries', () => {
      const entity1 = entityManager.createEntity();
      const entity2 = entityManager.createEntity();

      entityManager.addComponent(entity1, 'position', createPositionComponent(100, 100));
      entityManager.addComponent(entity1, 'flower', createFlowerComponent('red', 2, 2));

      entityManager.addComponent(entity2, 'position', createPositionComponent(200, 200));
      entityManager.addComponent(entity2, 'flower', createFlowerComponent('yellow', 4, 4));

      expect(entityManager.getEntitiesWithComponents(['flower', 'position'])).toHaveLength(2);

      entityManager.removeEntity(entity1);

      const flowerEntities = entityManager.getEntitiesWithComponents(['flower', 'position']);
      expect(flowerEntities).toHaveLength(1);
      expect(flowerEntities[0]).toBe(entity2);
    });

    it('should handle multiple insect targets when flower is deleted', () => {
      const flowerEntity = entityManager.createEntity('flower-main');
      
      entityManager.addComponent(flowerEntity, 'position', createPositionComponent(100, 100));
      entityManager.addComponent(flowerEntity, 'flower', createFlowerComponent('red', 2, 2));

      const insectIds = [1, 2, 3].map(i => entityManager.createEntity(`insect-${i}`));
      
      insectIds.forEach(insectId => {
        entityManager.addComponent(insectId, 'position', createPositionComponent(50, 50));
        entityManager.addComponent(insectId, 'insect', createInsectComponent('bee'));
        entityManager.addComponent(insectId, 'target', { type: 'target' as const, targetEntity: flowerEntity });
      });

      insectIds.forEach(insectId => {
        expect(entityManager.getComponent(insectId, 'target')?.targetEntity).toBe(flowerEntity);
      });

      entityManager.removeEntity(flowerEntity);

      insectIds.forEach(insectId => {
        expect(entityManager.getComponent(insectId, 'target')?.targetEntity).toBeNull();
      });
    });

    it('should maintain external ID mapping correctly', () => {
      const externalId = 'test-flower-123';
      const entity = entityManager.createEntity(externalId);

      expect(entityManager.getEntityByExternalId(externalId)).toBe(entity);
      expect(entityManager.getExternalId(entity)).toBe(externalId);

      entityManager.removeEntity(entity);

      expect(entityManager.getEntityByExternalId(externalId)).toBeUndefined();
      expect(entityManager.getExternalId(entity)).toBeUndefined();
    });
  });

  describe('World - Flower and Insect Creation', () => {
    let world: World;

    beforeEach(() => {
      world = new World(false);
    });

    it('should create flower entity with all required components', () => {
      const flowerEntity = world.createFlower('red', 2, 3, 'flower-test-1');

      const entityManager = world.getEntityManager();
      
      expect(entityManager.hasComponent(flowerEntity, 'position')).toBe(true);
      expect(entityManager.hasComponent(flowerEntity, 'flower')).toBe(true);
      expect(entityManager.hasComponent(flowerEntity, 'growth')).toBe(true);
      expect(entityManager.hasComponent(flowerEntity, 'pollination')).toBe(true);

      const flower = entityManager.getComponent(flowerEntity, 'flower');
      expect(flower?.color).toBe('red');
      expect(flower?.gridX).toBe(2);
      expect(flower?.gridY).toBe(3);

      const position = entityManager.getComponent(flowerEntity, 'position');
      expect(position?.x).toBe(2 * 50 + 25);
      expect(position?.y).toBe(3 * 50 + 25);
    });

    it('should create insect entity with all required components', () => {
      const insectEntity = world.createInsect('butterfly', 150, 200, 'insect-test-1');

      const entityManager = world.getEntityManager();
      
      expect(entityManager.hasComponent(insectEntity, 'position')).toBe(true);
      expect(entityManager.hasComponent(insectEntity, 'insect')).toBe(true);
      expect(entityManager.hasComponent(insectEntity, 'target')).toBe(true);
      expect(entityManager.hasComponent(insectEntity, 'pollination')).toBe(true);

      const insect = entityManager.getComponent(insectEntity, 'insect');
      expect(insect?.insectType).toBe('butterfly');

      const position = entityManager.getComponent(insectEntity, 'position');
      expect(position?.x).toBe(150);
      expect(position?.y).toBe(200);
    });

    it('should return correct flower and insect entity lists', () => {
      world.createFlower('red', 2, 3, 'flower-1');
      world.createFlower('yellow', 5, 5, 'flower-2');
      world.createInsect('bee', 100, 100, 'insect-1');
      world.createInsect('butterfly', 200, 200, 'insect-2');

      expect(world.getFlowerEntities()).toHaveLength(2);
      expect(world.getInsectEntities()).toHaveLength(2);
    });

    it('should remove entities correctly from world', () => {
      const flower = world.createFlower('red', 2, 3, 'flower-1');
      const insect = world.createInsect('bee', 100, 100, 'insect-1');

      expect(world.getFlowerEntities()).toHaveLength(1);
      expect(world.getInsectEntities()).toHaveLength(1);

      world.removeEntity(flower);
      world.removeEntity(insect);

      expect(world.getFlowerEntities()).toHaveLength(0);
      expect(world.getInsectEntities()).toHaveLength(0);
    });
  });

  describe('Bug Fix 1: Entity Deletion Reference Cleanup', () => {
    let world: World;

    beforeEach(() => {
      world = new World(false);
    });

    it('should clear insect target when target flower is deleted', () => {
      const flower = world.createFlower('red', 2, 3, 'flower-target');
      const insect = world.createInsect('butterfly', 100, 100, 'insect-1');

      const entityManager = world.getEntityManager();
      
      const targetComp = entityManager.getComponent(insect, 'target');
      if (targetComp) {
        targetComp.targetEntity = flower;
      }

      expect(entityManager.getComponent(insect, 'target')?.targetEntity).toBe(flower);

      world.removeEntity(flower);

      expect(entityManager.getComponent(insect, 'target')?.targetEntity).toBeNull();
    });

    it('should not process deleted entities in update cycles', () => {
      const flower = world.createFlower('red', 2, 3, 'flower-test');
      const insect = world.createInsect('bee', 100, 100, 'insect-test');

      const entityManager = world.getEntityManager();
      const targetComp = entityManager.getComponent(insect, 'target');
      if (targetComp) {
        targetComp.targetEntity = flower;
      }

      for (let i = 0; i < 10; i++) {
        world.update(16);
      }

      world.removeEntity(flower);

      for (let i = 0; i < 10; i++) {
        world.update(16);
      }

      expect(entityManager.entityExists(flower)).toBe(false);
      expect(entityManager.getComponent(insect, 'target')?.targetEntity).toBeNull();
    });
  });

  describe('Bug Fix 2: Butterfly Preference for Red Flowers', () => {
    let world: World;

    beforeEach(() => {
      world = new World(false);
    });

    it('should have highest preference for red flowers in FLOWER_CONFIG', () => {
      expect(FLOWER_CONFIG.red.butterflyPreference).toBe(5);
      expect(FLOWER_CONFIG.pink.butterflyPreference).toBe(1);
      expect(FLOWER_CONFIG.red.butterflyPreference).toBeGreaterThan(FLOWER_CONFIG.pink.butterflyPreference);
      expect(FLOWER_CONFIG.red.butterflyPreference).toBeGreaterThan(FLOWER_CONFIG.yellow.butterflyPreference);
      expect(FLOWER_CONFIG.red.butterflyPreference).toBeGreaterThanOrEqual(FLOWER_CONFIG.purple.butterflyPreference);
    });

    it('should have bee preferences unaffected by butterfly changes', () => {
      expect(FLOWER_CONFIG.yellow.beePreference).toBe(5);
      expect(FLOWER_CONFIG.red.beePreference).toBe(3);
      expect(FLOWER_CONFIG.yellow.beePreference).toBeGreaterThan(FLOWER_CONFIG.red.beePreference);
    });

    it('should correctly calculate preference score for butterflies', () => {
      const redScore = FLOWER_CONFIG.red.butterflyPreference * 0.6;
      const pinkScore = FLOWER_CONFIG.pink.butterflyPreference * 0.6;

      expect(redScore).toBeGreaterThan(pinkScore);
    });
  });

  describe('Bug Fix 3: Seed Collection System', () => {
    let world: World;

    beforeEach(() => {
      world = new World(false);
    });

    it('should create seed entity with correct amount', () => {
      const seedEntity = world.createSeedEntity(150, 200, 5);
      const entityManager = world.getEntityManager();

      expect(entityManager.hasComponent(seedEntity, 'position')).toBe(true);
      expect(entityManager.hasComponent(seedEntity, 'seed')).toBe(true);

      const seed = entityManager.getComponent(seedEntity, 'seed');
      expect(seed?.amount).toBe(5);
      expect(seed?.collected).toBe(false);
    });

    it('should mark seed as collected when collected', () => {
      const seedEntity = world.createSeedEntity(150, 200, 3);
      
      const collectedAmount = world.collectSeed(seedEntity);
      const seed = world.getEntityManager().getComponent(seedEntity, 'seed');

      expect(collectedAmount).toBe(3);
      expect(seed?.collected).toBe(true);
    });

    it('should not allow collecting the same seed twice', () => {
      const seedEntity = world.createSeedEntity(150, 200, 5);
      
      const firstCollect = world.collectSeed(seedEntity);
      expect(firstCollect).toBe(5);

      const secondCollect = world.collectSeed(seedEntity);
      expect(secondCollect).toBeNull();
    });

    it('should remove collected seeds during update cycle', () => {
      const seedEntity = world.createSeedEntity(150, 200, 3);
      
      expect(world.getSeedEntities()).toHaveLength(1);

      world.collectSeed(seedEntity);
      world.update(16);

      expect(world.getSeedEntities()).toHaveLength(0);
    });

    it('should maintain total seeds correctly through multiple pollinations', () => {
      const initialSeeds = world.getTotalSeeds();
      expect(initialSeeds).toBe(50);

      world.setTotalSeeds(55);
      expect(world.getTotalSeeds()).toBe(55);

      world.setTotalSeeds(60);
      expect(world.getTotalSeeds()).toBe(60);
    });
  });

  describe('ECS World Integration Tests', () => {
    let world: World;

    beforeEach(() => {
      world = new World(false);
    });

    it('should reset world correctly', () => {
      world.createFlower('red', 2, 3, 'flower-1');
      world.createFlower('yellow', 5, 5, 'flower-2');
      world.createInsect('bee', 100, 100, 'insect-1');
      world.createSeedEntity(150, 200, 3);

      expect(world.getFlowerEntities()).toHaveLength(2);
      expect(world.getInsectEntities()).toHaveLength(1);
      expect(world.getSeedEntities()).toHaveLength(1);

      world.reset();

      expect(world.getFlowerEntities()).toHaveLength(0);
      expect(world.getInsectEntities()).toHaveLength(0);
      expect(world.getSeedEntities()).toHaveLength(0);
      expect(world.getTotalSeeds()).toBe(50);
    });

    it('should pause all systems when tab is hidden', () => {
      const flower = world.createFlower('red', 2, 3, 'flower-1');
      const entityManager = world.getEntityManager();
      const growth = entityManager.getComponent(flower, 'growth');
      
      const initialTime = growth?.accumulatedTime || 0;
      
      world.setTabVisible(false);
      
      for (let i = 0; i < 100; i++) {
        world.update(16);
      }

      expect(growth?.accumulatedTime).toBe(initialTime);

      world.setTabVisible(true);

      for (let i = 0; i < 100; i++) {
        world.update(16);
      }

      expect(growth?.accumulatedTime).toBeGreaterThan(initialTime);
    });

    it('should adjust game speed correctly', () => {
      const flower1 = world.createFlower('red', 2, 3, 'flower-1');
      const flower2 = world.createFlower('yellow', 4, 4, 'flower-2');

      const entityManager = world.getEntityManager();
      const growth1 = entityManager.getComponent(flower1, 'growth');
      const growth2 = entityManager.getComponent(flower2, 'growth');

      world.setGameSpeed(2);

      for (let i = 0; i < 100; i++) {
        world.update(16);
      }

      expect(growth1?.accumulatedTime).toBeGreaterThan(0);
      expect(growth2?.accumulatedTime).toBeGreaterThan(0);
    });
  });
});
