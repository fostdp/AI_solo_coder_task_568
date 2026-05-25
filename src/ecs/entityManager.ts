import { Entity, createEntityId, resetEntityIdCounter } from './entity.js';
import { Component, ComponentType, ComponentMap } from './components.js';

type ComponentStorage = {
  [K in ComponentType]?: Map<Entity, ComponentMap[K]>;
};

type EntityToComponents = Map<Entity, Set<ComponentType>>;

export class EntityManager {
  private entities: Set<Entity> = new Set();
  private components: ComponentStorage = {};
  private entityToComponents: EntityToComponents = new Map();
  private entityExternalIdMap: Map<string, Entity> = new Map();
  private externalToEntityIdMap: Map<Entity, string> = new Map();

  constructor() {
    this.initComponentStorage();
  }

  private initComponentStorage(): void {
    const types: ComponentType[] = [
      'position', 'flower', 'insect', 'growth', 
      'pollination', 'target', 'seed', 'render'
    ];
    types.forEach(type => {
      this.components[type] = new Map();
    });
  }

  createEntity(externalId?: string): Entity {
    const entity = createEntityId();
    this.entities.add(entity);
    this.entityToComponents.set(entity, new Set());
    
    if (externalId) {
      this.entityExternalIdMap.set(externalId, entity);
      this.externalToEntityIdMap.set(entity, externalId);
    }
    
    return entity;
  }

  getEntityByExternalId(externalId: string): Entity | undefined {
    return this.entityExternalIdMap.get(externalId);
  }

  getExternalId(entity: Entity): string | undefined {
    return this.externalToEntityIdMap.get(entity);
  }

  addComponent<T extends ComponentType>(
    entity: Entity,
    componentType: T,
    component: ComponentMap[T]
  ): void {
    if (!this.entities.has(entity)) {
      throw new Error(`Entity ${entity} does not exist`);
    }

    const storage = this.components[componentType];
    if (!storage) {
      throw new Error(`Component type ${componentType} not initialized`);
    }

    (storage as Map<Entity, ComponentMap[T]>).set(entity, component);
    this.entityToComponents.get(entity)?.add(componentType);
  }

  getComponent<T extends ComponentType>(
    entity: Entity,
    componentType: T
  ): ComponentMap[T] | undefined {
    const storage = this.components[componentType];
    return storage?.get(entity);
  }

  hasComponent(entity: Entity, componentType: ComponentType): boolean {
    const storage = this.components[componentType];
    return storage?.has(entity) ?? false;
  }

  removeComponent(entity: Entity, componentType: ComponentType): void {
    const storage = this.components[componentType];
    storage?.delete(entity);
    this.entityToComponents.get(entity)?.delete(componentType);
  }

  getEntitiesWithComponents(requiredComponents: ComponentType[]): Entity[] {
    const result: Entity[] = [];

    for (const entity of this.entities) {
      const hasAll = requiredComponents.every(comp => 
        this.hasComponent(entity, comp)
      );
      if (hasAll) {
        result.push(entity);
      }
    }

    return result;
  }

  removeEntity(entity: Entity): void {
    if (!this.entities.has(entity)) return;

    this.cleanupTargetReferences(entity);

    const componentTypes = this.entityToComponents.get(entity);
    if (componentTypes) {
      componentTypes.forEach(compType => {
        this.components[compType]?.delete(entity);
      });
    }

    this.entityToComponents.delete(entity);
    
    const externalId = this.externalToEntityIdMap.get(entity);
    if (externalId) {
      this.entityExternalIdMap.delete(externalId);
      this.externalToEntityIdMap.delete(entity);
    }

    this.entities.delete(entity);
  }

  private cleanupTargetReferences(deletedEntity: Entity): void {
    const targetStorage = this.components.target;
    if (!targetStorage) return;

    for (const [entity, targetComp] of targetStorage) {
      if (targetComp.targetEntity === deletedEntity) {
        targetComp.targetEntity = null;
      }
    }
  }

  getAllEntities(): Entity[] {
    return Array.from(this.entities);
  }

  entityExists(entity: Entity): boolean {
    return this.entities.has(entity);
  }

  reset(): void {
    this.entities.clear();
    Object.values(this.components).forEach(storage => storage?.clear());
    this.entityToComponents.clear();
    this.entityExternalIdMap.clear();
    this.externalToEntityIdMap.clear();
    resetEntityIdCounter();
  }

  getEntityCount(): number {
    return this.entities.size;
  }

  getComponentEntities(componentType: ComponentType): Entity[] {
    const storage = this.components[componentType];
    return storage ? Array.from(storage.keys()) : [];
  }
}

export const entityManager = new EntityManager();
