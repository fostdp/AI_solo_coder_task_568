import { GameState, Flower, Insect, FlowerColor, InsectType, FLOWER_CONFIG, INSECT_CONFIG } from '../../shared/game.types.js';
import { apiClient } from '../api/client.js';
import { World, Entity } from '../ecs/index.js';

export type ToolType = 'select' | FlowerColor | InsectType | 'eraser';

export class GameEngineECS {
  private state: GameState | null = null;
  private world: World;
  private lastUpdate: number = 0;
  private gameSpeed: number = 1.0;
  private currentTool: ToolType = 'select';
  private selectedEntity: Entity | null = null;
  private listeners: Set<() => void> = new Set();
  private autoSaveTimer: number | null = null;

  constructor() {
    this.world = new World(false);
  }

  async init() {
    try {
      this.state = await apiClient.getGameState();
      this.gameSpeed = this.state.gameSpeed;
      this.world.setGameSpeed(this.gameSpeed);
      this.world.setTotalSeeds(this.state.seeds);
      
      this.loadStateToECS();
      this.setupVisibilityListener();
      this.startAutoSave();
    } catch (e) {
      console.error('Failed to load game state, creating new game', e);
      this.state = await apiClient.createNewGame();
      this.world.setTotalSeeds(this.state.seeds);
      this.setupVisibilityListener();
      this.startAutoSave();
    }
    this.notifyListeners();
  }

  private loadStateToECS(): void {
    if (!this.state) return;

    this.state.flowers.forEach(flower => {
      const entity = this.world.createFlower(
        flower.color,
        flower.gridX,
        flower.gridY,
        flower.id
      );
      
      const growth = this.world.getEntityManager().getComponent(entity, 'growth');
      if (growth) {
        growth.stage = flower.growthStage;
      }

      const pollination = this.world.getEntityManager().getComponent(entity, 'pollination');
      if (pollination) {
        pollination.pollinated = flower.pollinated;
      }
    });

    this.state.insects.forEach(insect => {
      const entity = this.world.createInsect(
        insect.type,
        insect.x,
        insect.y,
        insect.id
      );

      const pollination = this.world.getEntityManager().getComponent(entity, 'pollination');
      if (pollination) {
        pollination.pollinationCount = insect.pollinationCount ?? 0;
      }
    });
  }

  private setupVisibilityListener() {
    document.addEventListener('visibilitychange', () => {
      this.world.setTabVisible(!document.hidden);
    });
  }

  getWorld(): World {
    return this.world;
  }

  getState(): GameState | null {
    return this.state;
  }

  setTool(tool: ToolType) {
    this.currentTool = tool;
    this.selectedEntity = null;
    this.notifyListeners();
  }

  getTool(): ToolType {
    return this.currentTool;
  }

  getSelectedEntity(): Entity | null {
    return this.selectedEntity;
  }

  handleGridClick(gridX: number, gridY: number, pixelX: number, pixelY: number) {
    if (!this.state) return;

    const flowerColors: FlowerColor[] = ['red', 'yellow', 'pink', 'purple', 'white'];
    const insectTypes: InsectType[] = ['bee', 'butterfly'];

    if (flowerColors.includes(this.currentTool as FlowerColor)) {
      this.plantFlower(gridX, gridY, this.currentTool as FlowerColor);
    } else if (insectTypes.includes(this.currentTool as InsectType)) {
      this.placeInsect(this.currentTool as InsectType, pixelX, pixelY);
    } else if (this.currentTool === 'eraser') {
      this.eraseAt(gridX, gridY, pixelX, pixelY);
    } else {
      this.selectAt(gridX, gridY, pixelX, pixelY);
    }
  }

  private async plantFlower(gridX: number, gridY: number, color: FlowerColor) {
    if (!this.state) return;

    const flowerEntities = this.world.getFlowerEntities();
    const existing = flowerEntities.find(entity => {
      const flower = this.world.getEntityManager().getComponent(entity, 'flower');
      return flower?.gridX === gridX && flower?.gridY === gridY;
    });

    if (existing) return;

    const price = FLOWER_CONFIG[color].price;
    if (this.world.getTotalSeeds() < price) return;

    const result = await apiClient.plantFlower(gridX, gridY, color);
    if (!('error' in result)) {
      this.world.createFlower(color, gridX, gridY, result.id);
      this.world.setTotalSeeds(this.world.getTotalSeeds() - price);
      this.state.seeds = this.world.getTotalSeeds();
      this.notifyListeners();
    }
  }

  private async placeInsect(type: InsectType, x: number, y: number) {
    if (!this.state) return;

    const price = INSECT_CONFIG[type].price;
    if (this.world.getTotalSeeds() < price) return;

    const result = await apiClient.placeInsect(type, x, y);
    if (!('error' in result)) {
      this.world.createInsect(type, x, y, result.id);
      this.world.setTotalSeeds(this.world.getTotalSeeds() - price);
      this.state.seeds = this.world.getTotalSeeds();
      this.notifyListeners();
    }
  }

  private async eraseAt(gridX: number, gridY: number, pixelX: number, pixelY: number) {
    if (!this.state) return;

    const flowerEntities = this.world.getFlowerEntities();
    const flowerToErase = flowerEntities.find(entity => {
      const flower = this.world.getEntityManager().getComponent(entity, 'flower');
      return flower?.gridX === gridX && flower?.gridY === gridY;
    });

    if (flowerToErase !== undefined) {
      const externalId = this.world.getEntityManager().getExternalId(flowerToErase);
      if (externalId) {
        await apiClient.removeFlower(externalId);
      }
      this.world.removeEntity(flowerToErase);
      
      this.state.flowers = this.state.flowers.filter(f => f.id !== externalId);
      this.notifyListeners();
      return;
    }

    const insectEntities = this.world.getInsectEntities();
    const insectToErase = insectEntities.find(entity => {
      const position = this.world.getEntityManager().getComponent(entity, 'position');
      if (!position) return false;
      const dist = Math.sqrt(
        Math.pow(position.x - pixelX, 2) + Math.pow(position.y - pixelY, 2)
      );
      return dist < 25;
    });

    if (insectToErase !== undefined) {
      const externalId = this.world.getEntityManager().getExternalId(insectToErase);
      if (externalId) {
        await apiClient.removeInsect(externalId);
      }
      this.world.removeEntity(insectToErase);
      
      this.state.insects = this.state.insects.filter(i => i.id !== externalId);
      this.notifyListeners();
    }
  }

  private selectAt(gridX: number, gridY: number, pixelX: number, pixelY: number) {
    if (!this.state) return;

    const flowerEntities = this.world.getFlowerEntities();
    const selectedFlower = flowerEntities.find(entity => {
      const flower = this.world.getEntityManager().getComponent(entity, 'flower');
      return flower?.gridX === gridX && flower?.gridY === gridY;
    });

    if (selectedFlower !== undefined) {
      this.selectedEntity = selectedFlower;
      this.notifyListeners();
      return;
    }

    const insectEntities = this.world.getInsectEntities();
    const selectedInsect = insectEntities.find(entity => {
      const position = this.world.getEntityManager().getComponent(entity, 'position');
      if (!position) return false;
      const dist = Math.sqrt(
        Math.pow(position.x - pixelX, 2) + Math.pow(position.y - pixelY, 2)
      );
      return dist < 25;
    });

    if (selectedInsect !== undefined) {
      this.selectedEntity = selectedInsect;
    } else {
      this.selectedEntity = null;
    }

    this.notifyListeners();
  }

  update(deltaTime: number) {
    if (!this.state) return;

    this.world.update(deltaTime);
    this.state.seeds = this.world.getTotalSeeds();
    this.lastUpdate += deltaTime;

    if (this.lastUpdate >= 1000) {
      this.notifyListeners();
      this.lastUpdate = 0;
    }
  }

  setGameSpeed(speed: number) {
    this.gameSpeed = speed;
    this.world.setGameSpeed(speed);
  }

  getGameSpeed(): number {
    return this.gameSpeed;
  }

  subscribe(callback: () => void) {
    this.listeners.add(callback);
    return () => this.listeners.delete(callback);
  }

  private notifyListeners() {
    this.listeners.forEach(callback => callback());
  }

  private startAutoSave() {
    if (this.autoSaveTimer !== null) {
      clearInterval(this.autoSaveTimer);
    }
    
    this.autoSaveTimer = window.setInterval(async () => {
      if (this.state) {
        try {
          await apiClient.saveGameState(this.state);
        } catch (e) {
          console.error('Auto save failed', e);
        }
      }
    }, 30000);
  }

  destroy() {
    if (this.autoSaveTimer !== null) {
      clearInterval(this.autoSaveTimer);
    }
  }
}
