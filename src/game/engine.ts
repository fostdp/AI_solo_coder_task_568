
import { GameState, Flower, Insect, FlowerColor, InsectType, FLOWER_CONFIG, INSECT_CONFIG } from '../../shared/game.types.js';
import { apiClient } from '../api/client.js';

export type ToolType = 'select' | FlowerColor | InsectType | 'eraser';

export class GameEngine {
  private state: GameState | null = null;
  private lastUpdate: number = 0;
  private gameSpeed: number = 1.0;
  private currentTool: ToolType = 'select';
  private selectedFlower: Flower | null = null;
  private selectedInsect: Insect | null = null;
  private listeners: Set<() => void> = new Set();
  private autoSaveTimer: number | null = null;
  private accumulatedGameTime: Map<string, number> = new Map();
  private isTabVisible: boolean = true;

  async init() {
    try {
      this.state = await apiClient.getGameState();
      this.gameSpeed = this.state.gameSpeed;
      this.initAccumulatedTime();
      this.setupVisibilityListener();
      this.startAutoSave();
    } catch (e) {
      console.error('Failed to load game state, creating new game', e);
      this.state = await apiClient.createNewGame();
      this.initAccumulatedTime();
      this.setupVisibilityListener();
      this.startAutoSave();
    }
    this.notifyListeners();
  }

  private initAccumulatedTime() {
    if (!this.state) return;
    const now = Date.now();
    this.state.flowers.forEach(flower => {
      const realElapsed = (now - new Date(flower.createdAt).getTime()) / 1000;
      const config = FLOWER_CONFIG[flower.color];
      const clampedElapsed = Math.min(realElapsed, config.growthTime);
      this.accumulatedGameTime.set(flower.id, clampedElapsed);
    });
  }

  private setupVisibilityListener() {
    document.addEventListener('visibilitychange', () => {
      this.isTabVisible = !document.hidden;
    });
  }

  getState(): GameState | null {
    return this.state;
  }

  setTool(tool: ToolType) {
    this.currentTool = tool;
    this.selectedFlower = null;
    this.selectedInsect = null;
    this.notifyListeners();
  }

  getTool(): ToolType {
    return this.currentTool;
  }

  getSelectedFlower(): Flower | null {
    return this.selectedFlower;
  }

  getSelectedInsect(): Insect | null {
    return this.selectedInsect;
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

  private async plantFlower(x: number, y: number, color: FlowerColor) {
    if (!this.state) return;
    
    const existing = this.state.flowers.find(f => f.x === x && f.y === y);
    if (existing) return;

    const result = await apiClient.plantFlower(x, y, color);
    if (!('error' in result)) {
      this.state.flowers.push(result);
      this.accumulatedGameTime.set(result.id, 0);
      this.state.seeds -= FLOWER_CONFIG[color].price;
      this.notifyListeners();
    }
  }

  private async placeInsect(type: InsectType, x: number, y: number) {
    if (!this.state) return;
    
    const result = await apiClient.placeInsect(type, x, y);
    if (!('error' in result)) {
      this.state.insects.push(result);
      this.state.seeds -= INSECT_CONFIG[type].price;
      this.notifyListeners();
    }
  }

  private async eraseAt(gridX: number, gridY: number, pixelX: number, pixelY: number) {
    if (!this.state) return;

    const flowerIndex = this.state.flowers.findIndex(f => f.x === gridX && f.y === gridY);
    if (flowerIndex !== -1) {
      const flower = this.state.flowers[flowerIndex];
      await apiClient.removeFlower(flower.id);
      this.state.flowers.splice(flowerIndex, 1);
      this.notifyListeners();
      return;
    }

    const insectIndex = this.state.insects.findIndex(i => {
      const dist = Math.sqrt(Math.pow(i.x - pixelX, 2) + Math.pow(i.y - pixelY, 2));
      return dist < 25;
    });
    if (insectIndex !== -1) {
      const insect = this.state.insects[insectIndex];
      await apiClient.removeInsect(insect.id);
      this.state.insects.splice(insectIndex, 1);
      this.notifyListeners();
    }
  }

  private selectAt(gridX: number, gridY: number, pixelX: number, pixelY: number) {
    if (!this.state) return;

    this.selectedFlower = this.state.flowers.find(f => f.x === gridX && f.y === gridY) || null;
    
    if (!this.selectedFlower) {
      this.selectedInsect = this.state.insects.find(i => {
        const dist = Math.sqrt(Math.pow(i.x - pixelX, 2) + Math.pow(i.y - pixelY, 2));
        return dist < 25;
      }) || null;
    } else {
      this.selectedInsect = null;
    }
    
    this.notifyListeners();
  }

  update(deltaTime: number) {
    if (!this.state) return;

    if (!this.isTabVisible) return;

    const adjustedDelta = deltaTime * this.gameSpeed;
    this.lastUpdate += adjustedDelta;

    this.updateFlowerGrowth(adjustedDelta);
    this.updateInsects(adjustedDelta);
    this.checkPollinations();

    if (this.lastUpdate >= 1000) {
      this.notifyListeners();
      this.lastUpdate = 0;
    }
  }

  private updateFlowerGrowth(deltaTime: number) {
    if (!this.state) return;

    const deltaSeconds = deltaTime / 1000;

    this.state.flowers.forEach(flower => {
      let accumulated = this.accumulatedGameTime.get(flower.id) || 0;
      accumulated += deltaSeconds;
      this.accumulatedGameTime.set(flower.id, accumulated);

      const config = FLOWER_CONFIG[flower.color];
      
      if (flower.growthStage < 3) {
        const stageDuration = config.growthTime / 3;
        const newStage = Math.min(3, Math.floor(accumulated / stageDuration));
        
        if (newStage !== flower.growthStage) {
          flower.growthStage = newStage;
        }
      }
    });
  }

  private updateInsects(deltaTime: number) {
    if (!this.state) return;

    this.state.insects.forEach(insect => {
      const config = INSECT_CONFIG[insect.type];
      const targetFlower = insect.targetFlowerId 
        ? this.state!.flowers.find(f => f.id === insect.targetFlowerId)
        : null;

      if (!targetFlower || targetFlower.growthStage < 2 || targetFlower.pollinated) {
        insect.targetFlowerId = this.findTargetFlower(insect);
      }

      if (insect.targetFlowerId) {
        const target = this.state!.flowers.find(f => f.id === insect.targetFlowerId);
        if (target) {
          const targetX = target.x * 50 + 25;
          const targetY = target.y * 50 + 25;
          const dx = targetX - insect.x;
          const dy = targetY - insect.y;
          const dist = Math.sqrt(dx * dx + dy * dy);

          if (dist > 5) {
            const speed = config.speed * (deltaTime / 1000);
            insect.x += (dx / dist) * speed;
            insect.y += (dy / dist) * speed;
          }
        }
      } else {
        insect.x += (Math.random() - 0.5) * 30 * (deltaTime / 1000);
        insect.y += (Math.random() - 0.5) * 30 * (deltaTime / 1000);
      }

      insect.x = Math.max(10, Math.min(790, insect.x));
      insect.y = Math.max(10, Math.min(590, insect.y));
    });
  }

  private findTargetFlower(insect: Insect): string | null {
    if (!this.state) return null;

    const config = INSECT_CONFIG[insect.type];
    const preferenceKey = insect.type === 'bee' ? 'beePreference' : 'butterflyPreference';
    
    let bestFlowerId: string | null = null;
    let bestScore = -1;

    this.state.flowers.forEach(flower => {
      if (flower.growthStage < 2 || flower.pollinated) return;

      const flowerCenterX = flower.x * 50 + 25;
      const flowerCenterY = flower.y * 50 + 25;
      const dist = Math.sqrt(Math.pow(insect.x - flowerCenterX, 2) + Math.pow(insect.y - flowerCenterY, 2));

      if (dist > config.maxDistance) return;

      const preference = FLOWER_CONFIG[flower.color][preferenceKey];
      const distScore = 1 - (dist / config.maxDistance);
      const score = preference * 0.6 + distScore * 0.4;

      if (score > bestScore) {
        bestScore = score;
        bestFlowerId = flower.id;
      }
    });

    return bestFlowerId;
  }

  private checkPollinations() {
    if (!this.state) return;

    this.state.insects.forEach(insect => {
      this.state!.flowers.forEach(flower => {
        if (flower.growthStage < 2 || flower.pollinated) return;

        const flowerCenterX = flower.x * 50 + 25;
        const flowerCenterY = flower.y * 50 + 25;
        const dist = Math.sqrt(Math.pow(insect.x - flowerCenterX, 2) + Math.pow(insect.y - flowerCenterY, 2));

        if (dist < 20 && insect.targetFlowerId === flower.id) {
          flower.pollinated = true;
          insect.pollinationCount++;
          
          const config = FLOWER_CONFIG[flower.color];
          const seeds = Math.floor(Math.random() * (config.maxSeeds - config.minSeeds + 1)) + config.minSeeds;
          this.state!.seeds += seeds;
          
          insect.targetFlowerId = null;
        }
      });
    });
  }

  setGameSpeed(speed: number) {
    this.gameSpeed = speed;
    if (this.state) {
      this.state.gameSpeed = speed;
    }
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
