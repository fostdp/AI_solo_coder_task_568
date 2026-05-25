
import { GameState, Flower, Insect, FlowerColor } from '../../shared/game.types.js';
import { ToolType } from '../game/engine.js';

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

export class GameRenderer {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private animationTime: number = 0;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d')!;
  }

  render(state: GameState | null, currentTool: ToolType, selectedFlower: Flower | null, selectedInsect: Insect | null, mousePos: { x: number; y: number } | null) {
    this.animationTime += 16;

    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    this.drawBackground();
    this.drawGrid();
    
    if (state) {
      state.flowers.forEach(flower => {
        this.drawFlower(flower, flower.id === selectedFlower?.id);
      });

      state.insects.forEach(insect => {
        this.drawInsect(insect, insect.id === selectedInsect?.id);
      });
    }

    if (mousePos && state) {
      this.drawToolPreview(currentTool, mousePos);
    }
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

  private drawFlower(flower: Flower, selected: boolean) {
    const centerX = flower.x * CELL_SIZE + CELL_SIZE / 2;
    const centerY = flower.y * CELL_SIZE + CELL_SIZE / 2;
    const color = FLOWER_COLORS[flower.color];
    const growth = flower.growthStage / 3;

    if (selected) {
      this.ctx.shadowColor = '#FFD700';
      this.ctx.shadowBlur = 15;
    }

    this.ctx.fillStyle = '#228B22';
    const stemHeight = 20 + growth * 15;
    this.ctx.fillRect(centerX - 3, centerY - stemHeight / 2, 6, stemHeight);

    this.ctx.save();
    this.ctx.translate(centerX - 10, centerY);
    this.ctx.rotate(-0.4);
    this.ctx.fillStyle = '#32CD32';
    this.ctx.beginPath();
    this.ctx.ellipse(0, 0, 8 * growth, 4, 0, 0, Math.PI * 2);
    this.ctx.fill();
    this.ctx.restore();

    if (flower.growthStage >= 1) {
      const petalSize = 5 + growth * 8;
      const petalCount = 5;
      const time = this.animationTime / 1000;

      for (let i = 0; i < petalCount; i++) {
        const angle = (i / petalCount) * Math.PI * 2 + time * 0.2;
        const px = centerX + Math.cos(angle) * petalSize * 0.8;
        const py = centerY - stemHeight / 2 + Math.sin(angle) * petalSize * 0.8;

        this.ctx.fillStyle = color;
        this.ctx.beginPath();
        this.ctx.ellipse(px, py, petalSize, petalSize * 0.7, angle, 0, Math.PI * 2);
        this.ctx.fill();
      }

      this.ctx.fillStyle = flower.color === 'yellow' ? '#8B4513' : '#FFD700';
      this.ctx.beginPath();
      this.ctx.arc(centerX, centerY - stemHeight / 2, 5 + growth * 3, 0, Math.PI * 2);
      this.ctx.fill();
    }

    if (flower.pollinated) {
      this.ctx.fillStyle = 'rgba(255, 215, 0, 0.5)';
      for (let i = 0; i < 5; i++) {
        const angle = (i / 5) * Math.PI * 2 + this.animationTime / 500;
        const dist = 15 + Math.sin(this.animationTime / 200 + i) * 5;
        this.ctx.beginPath();
        this.ctx.arc(
          centerX + Math.cos(angle) * dist,
          centerY - stemHeight / 2 + Math.sin(angle) * dist,
          2,
          0,
          Math.PI * 2
        );
        this.ctx.fill();
      }
    }

    this.ctx.shadowBlur = 0;
  }

  private drawInsect(insect: Insect, selected: boolean) {
    const time = this.animationTime / 1000;
    const wingFlap = Math.sin(time * 20) * 0.3;

    if (selected) {
      this.ctx.shadowColor = '#FFD700';
      this.ctx.shadowBlur = 15;
    }

    this.ctx.save();
    this.ctx.translate(insect.x, insect.y);

    if (insect.type === 'bee') {
      this.ctx.fillStyle = 'rgba(200, 200, 255, 0.6)';
      this.ctx.save();
      this.ctx.scale(1, 1 + wingFlap);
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
    } else {
      const wingSize = 15 + Math.sin(time * 10) * 2;
      
      this.ctx.fillStyle = 'rgba(155, 89, 182, 0.8)';
      this.ctx.save();
      this.ctx.scale(1, 1 + wingFlap * 0.5);
      this.ctx.beginPath();
      this.ctx.ellipse(-8, 0, wingSize, wingSize * 0.7, -0.5, 0, Math.PI * 2);
      this.ctx.fill();
      this.ctx.beginPath();
      this.ctx.ellipse(8, 0, wingSize, wingSize * 0.7, 0.5, 0, Math.PI * 2);
      this.ctx.fill();
      this.ctx.restore();

      this.ctx.fillStyle = 'rgba(155, 89, 182, 0.6)';
      this.ctx.save();
      this.ctx.scale(1, 1 + wingFlap * 0.3);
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

    this.ctx.restore();
    this.ctx.shadowBlur = 0;
  }

  private drawToolPreview(tool: ToolType, mousePos: { x: number; y: number }) {
    const flowerColors: FlowerColor[] = ['red', 'yellow', 'pink', 'purple', 'white'];
    
    if (flowerColors.includes(tool as FlowerColor)) {
      const gridX = Math.floor(mousePos.x / CELL_SIZE);
      const gridY = Math.floor(mousePos.y / CELL_SIZE);
      
      if (gridX >= 0 && gridX < GRID_WIDTH && gridY >= 0 && gridY < GRID_HEIGHT) {
        this.ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
        this.ctx.fillRect(gridX * CELL_SIZE, gridY * CELL_SIZE, CELL_SIZE, CELL_SIZE);
        
        this.ctx.fillStyle = FLOWER_COLORS[tool as FlowerColor] + '80';
        this.ctx.beginPath();
        this.ctx.arc(
          gridX * CELL_SIZE + CELL_SIZE / 2,
          gridY * CELL_SIZE + CELL_SIZE / 2,
          15,
          0,
          Math.PI * 2
        );
        this.ctx.fill();
      }
    } else if (tool === 'bee' || tool === 'butterfly') {
      this.ctx.globalAlpha = 0.5;
      this.drawInsect({
        id: 'preview',
        type: tool,
        x: mousePos.x,
        y: mousePos.y,
        targetFlowerId: null,
        pollinationCount: 0
      }, false);
      this.ctx.globalAlpha = 1;
    } else if (tool === 'eraser') {
      this.ctx.strokeStyle = 'rgba(255, 0, 0, 0.5)';
      this.ctx.lineWidth = 2;
      this.ctx.setLineDash([5, 5]);
      this.ctx.beginPath();
      this.ctx.arc(mousePos.x, mousePos.y, 25, 0, Math.PI * 2);
      this.ctx.stroke();
      this.ctx.setLineDash([]);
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
