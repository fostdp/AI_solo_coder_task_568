import { World, Entity } from '../ecs/index.js';
import { FlowerColor, FLOWER_CONFIG } from '../../shared/game.types.js';

const CELL_SIZE = 50;
const GRID_WIDTH = 16;
const GRID_HEIGHT = 12;

const FLOWER_COLORS: Record<FlowerColor, string> = {
  red: '#E74C3C',
  yellow: '#F1C40F',
  pink: '#FF69B4',
  purple: '#9B59B6',
  white: '#ECF0F1'
};

export class GameRendererECS {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private animationTime: number = 0;
  private world: World;
  private currentTool: any = 'select';
  private selectedEntity: Entity | null = null;

  constructor(canvas: HTMLCanvasElement, world: World) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d')!;
    this.world = world;
  }

  setWorld(world: World): void {
    this.world = world;
  }

  setCurrentTool(tool: any): void {
    this.currentTool = tool;
  }

  setSelectedEntity(entity: Entity | null): void {
    this.selectedEntity = entity;
  }

  render() {
    this.animationTime += 16;

    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    this.drawBackground();
    this.drawGrid();
    this.drawFlowers();
    this.drawInsects();
    this.drawSeeds();
  }

  private drawBackground() {
    const gradient = this.ctx.createLinearGradient(0, 0, 0, this.canvas.height);
    gradient.addColorStop(0, '#87CEEB');
    gradient.addColorStop(0.3, '#98D8C8');
    gradient.addColorStop(1, '#7CB342');
    this.ctx.fillStyle = gradient;
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

    this.ctx.fillStyle = 'rgba(101, 67, 33, 0.1)';
    for (let i = 0; i < 100; i++) {
      const x = Math.sin(i * 123.456) * 400 + 400;
      const y = Math.cos(i * 78.901) * 300 + 300;
      this.ctx.beginPath();
      this.ctx.arc(x, y, 3 + Math.sin(i) * 2, 0, Math.PI * 2);
      this.ctx.fill();
    }
  }

  private drawGrid() {
    this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
    this.ctx.lineWidth = 1;

    for (let x = 0; x <= GRID_WIDTH; x++) {
      this.ctx.beginPath();
      this.ctx.moveTo(x * CELL_SIZE, 0);
      this.ctx.lineTo(x * CELL_SIZE, GRID_HEIGHT * CELL_SIZE);
      this.ctx.stroke();
    }

    for (let y = 0; y <= GRID_HEIGHT; y++) {
      this.ctx.beginPath();
      this.ctx.moveTo(0, y * CELL_SIZE);
      this.ctx.lineTo(GRID_WIDTH * CELL_SIZE, y * CELL_SIZE);
      this.ctx.stroke();
    }
  }

  private drawFlowers() {
    const flowerEntities = this.world.getFlowerEntities();
    
    for (const entity of flowerEntities) {
      const position = this.world.getEntityManager().getComponent(entity, 'position');
      const flower = this.world.getEntityManager().getComponent(entity, 'flower');
      const growth = this.world.getEntityManager().getComponent(entity, 'growth');
      const pollination = this.world.getEntityManager().getComponent(entity, 'pollination');

      if (!position || !flower || !growth || !pollination) continue;

      const isSelected = this.selectedEntity === entity;

      if (isSelected) {
        this.ctx.shadowColor = '#FFD700';
        this.ctx.shadowBlur = 15;
      }

      this.ctx.fillStyle = '#228B22';
      const stemHeight = 20 + growth.stage * 5;
      this.ctx.fillRect(position.x - 3, position.y - stemHeight / 2, 6, stemHeight);

      this.ctx.save();
      this.ctx.translate(position.x - 10, position.y);
      this.ctx.rotate(-0.4);
      this.ctx.fillStyle = '#32CD32';
      this.ctx.beginPath();
      this.ctx.ellipse(0, 0, 8 * (growth.stage / 3 + 0.3), 4, 0, 0, Math.PI * 2);
      this.ctx.fill();
      this.ctx.restore();

      if (growth.stage >= 1) {
        const petalSize = 5 + growth.stage * 3;
        const petalCount = 5;

        for (let i = 0; i < petalCount; i++) {
          const angle = (i / petalCount) * Math.PI * 2 + this.animationTime / 1000;
          const px = position.x + Math.cos(angle) * petalSize * 0.8;
          const py = position.y - stemHeight / 2 + Math.sin(angle) * petalSize * 0.8;

          this.ctx.fillStyle = FLOWER_COLORS[flower.color];
          this.ctx.beginPath();
          this.ctx.ellipse(px, py, petalSize, petalSize * 0.7, angle, 0, Math.PI * 2);
          this.ctx.fill();
        }

        this.ctx.fillStyle = flower.color === 'yellow' ? '#8B4513' : '#FFD700';
        this.ctx.beginPath();
        this.ctx.arc(position.x, position.y - stemHeight / 2, 5 + growth.stage * 2, 0, Math.PI * 2);
        this.ctx.fill();
      }

      if (pollination.pollinated) {
        this.ctx.fillStyle = 'rgba(255, 215, 0, 0.5)';
        for (let i = 0; i < 5; i++) {
          const angle = (i / 5) * Math.PI * 2 + this.animationTime / 500;
          const dist = 15 + Math.sin(this.animationTime / 200 + i) * 5;
          this.ctx.beginPath();
          this.ctx.arc(
            position.x + Math.cos(angle) * dist,
            position.y - stemHeight / 2 + Math.sin(angle) * dist,
            2,
            0,
            Math.PI * 2
          );
          this.ctx.fill();
        }
      }

      this.ctx.shadowBlur = 0;
    }
  }

  private drawInsects() {
    const insectEntities = this.world.getInsectEntities();
    
    for (const entity of insectEntities) {
      const position = this.world.getEntityManager().getComponent(entity, 'position');
      const insect = this.world.getEntityManager().getComponent(entity, 'insect');

      if (!position || !insect) continue;

      const isSelected = this.selectedEntity === entity;
      
      if (isSelected) {
        this.ctx.shadowColor = '#FFD700';
        this.ctx.shadowBlur = 15;
      }

      this.ctx.save();
      this.ctx.translate(position.x, position.y);

      if (insect.insectType === 'bee') {
        this.drawBee();
      } else {
        this.drawButterfly();
      }

      this.ctx.restore();
      this.ctx.shadowBlur = 0;
    }
  }

  private drawBee() {
    const time = this.animationTime / 1000;

    this.ctx.fillStyle = 'rgba(200, 200, 255, 0.6)';
    this.ctx.save();
    this.ctx.scale(1, 1 + Math.sin(time * 20) * 0.3);
    this.ctx.beginPath();
    this.ctx.ellipse(-6, -5, 8, 6, -0.3, 0, Math.PI * 2);
    this.ctx.fill();
    this.ctx.beginPath();
    this.ctx.ellipse(6, -5, 8, 6, 0.3, 0, Math.PI * 2);
    this.ctx.fill();
    this.ctx.restore();

    this.ctx.fillStyle = '#FFD700';
    this.ctx.beginPath();
    this.ctx.ellipse(0, 0, 12, 8, 0, 0, Math.PI * 2);
    this.ctx.fill();

    this.ctx.fillStyle = '#000';
    this.ctx.fillRect(-12, -3, 24, 2);
    this.ctx.fillRect(-10, 2, 20, 2);

    this.ctx.fillStyle = '#FFD700';
    this.ctx.beginPath();
    this.ctx.arc(10, 0, 5, 0, Math.PI * 2);
    this.ctx.fill();

    this.ctx.fillStyle = '#000';
    this.ctx.beginPath();
    this.ctx.arc(12, -1, 1.5, 0, Math.PI * 2);
    this.ctx.fill();

    this.ctx.strokeStyle = '#000';
    this.ctx.lineWidth = 1;
    this.ctx.beginPath();
    this.ctx.moveTo(12, -4);
    this.ctx.lineTo(15, -8);
    this.ctx.moveTo(10, -4);
    this.ctx.lineTo(12, -9);
    this.ctx.stroke();
  }

  private drawButterfly() {
    const time = this.animationTime / 1000;
    const wingSize = 15 + Math.sin(time * 10) * 2;

    this.ctx.fillStyle = 'rgba(155, 89, 182, 0.8)';
    this.ctx.save();
    this.ctx.scale(1, 1 + Math.sin(time * 15) * 0.4);
    this.ctx.beginPath();
    this.ctx.ellipse(-8, 0, wingSize, wingSize * 0.7, -0.5, 0, Math.PI * 2);
    this.ctx.fill();
    this.ctx.beginPath();
    this.ctx.ellipse(8, 0, wingSize, wingSize * 0.7, 0.5, 0, Math.PI * 2);
    this.ctx.fill();
    this.ctx.restore();

    this.ctx.fillStyle = 'rgba(155, 89, 182, 0.6)';
    this.ctx.save();
    this.ctx.scale(1, 1 + Math.sin(time * 15) * 0.25);
    this.ctx.beginPath();
    this.ctx.ellipse(-5, 8, wingSize * 0.7, wingSize * 0.5, -0.3, 0, Math.PI * 2);
    this.ctx.fill();
    this.ctx.beginPath();
    this.ctx.ellipse(5, 8, wingSize * 0.7, wingSize * 0.5, 0.3, 0, Math.PI * 2);
    this.ctx.fill();
    this.ctx.restore();

    this.ctx.fillStyle = '#4A235A';
    this.ctx.beginPath();
    this.ctx.ellipse(0, 5, 4, 12, 0, 0, Math.PI * 2);
    this.ctx.fill();

    this.ctx.strokeStyle = '#4A235A';
    this.ctx.lineWidth = 1.5;
    this.ctx.beginPath();
    this.ctx.moveTo(-2, -5);
    this.ctx.quadraticCurveTo(-8, -15, -5, -20);
    this.ctx.moveTo(2, -5);
    this.ctx.quadraticCurveTo(8, -15, 5, -20);
    this.ctx.stroke();

    this.ctx.fillStyle = '#FFF';
    this.ctx.beginPath();
    this.ctx.arc(-5, -20, 2, 0, Math.PI * 2);
    this.ctx.arc(5, -20, 2, 0, Math.PI * 2);
    this.ctx.fill();
  }

  private drawSeeds() {
    const seedEntities = this.world.getSeedEntities();
    
    for (const entity of seedEntities) {
      const position = this.world.getEntityManager().getComponent(entity, 'position');
      const seed = this.world.getEntityManager().getComponent(entity, 'seed');

      if (!position || !seed) continue;

      const bounce = Math.sin(this.animationTime / 300 + entity) * 3;

      this.ctx.fillStyle = '#8B4513';
      this.ctx.beginPath();
      this.ctx.ellipse(position.x, position.y + bounce, 8, 5, 0, 0, Math.PI * 2);
      this.ctx.fill();

      this.ctx.fillStyle = '#DAA520';
      this.ctx.beginPath();
      this.ctx.ellipse(position.x, position.y + bounce - 2, 5, 3, 0, 0, Math.PI);
      this.ctx.fill();
    }
  }

  getGridPosition(clientX: number, clientY: number): { gridX: number; gridY: number; pixelX: number; pixelY: number } {
    const rect = this.canvas.getBoundingClientRect();
    const pixelX = clientX - rect.left;
    const pixelY = clientY - rect.top;
    const gridX = Math.floor(pixelX / CELL_SIZE);
    const gridY = Math.floor(pixelY / CELL_SIZE);
    return { gridX, gridY, pixelX, pixelY };
  }

  resize() {
    this.canvas.width = GRID_WIDTH * CELL_SIZE;
    this.canvas.height = GRID_HEIGHT * CELL_SIZE;
  }
}
