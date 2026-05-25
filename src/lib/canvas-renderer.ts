import { 
  FlowerEntity, 
  InsectEntity, 
  SeedEntity, 
  RendererConfig, 
  FLOWER_COLOR_MAP,
  DEFAULT_CONFIG
} from './types';

export class GardenCanvasRenderer {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private config: Required<RendererConfig>;
  private animationFrame: number = 0;
  private time: number = 0;

  constructor(canvas: HTMLCanvasElement, config?: Partial<RendererConfig>) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d')!;
    this.config = { ...DEFAULT_CONFIG, ...config } as Required<RendererConfig>;
    this.resize();
  }

  resize(width?: number, height?: number): void {
    this.canvas.width = width ?? this.config.gridWidth * this.config.cellSize;
    this.canvas.height = height ?? this.config.gridHeight * this.config.cellSize;
  }

  clear(): void {
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
  }

  drawBackground(): void {
    const gradient = this.ctx.createLinearGradient(0, 0, 0, this.canvas.height);
    gradient.addColorStop(0, '#87CEEB');
    gradient.addColorStop(0.3, '#98D8C8');
    gradient.addColorStop(1, '#7CB342');
    this.ctx.fillStyle = gradient;
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

    this.ctx.fillStyle = 'rgba(101, 67, 33, 0.1)';
    for (let i = 0; i < 100; i++) {
      const x = Math.sin(i * 123.456) * this.canvas.width / 2 + this.canvas.width / 2;
      const y = Math.cos(i * 78.901) * this.canvas.height / 2 + this.canvas.height / 2;
      this.ctx.beginPath();
      this.ctx.arc(x, y, 3 + Math.sin(i) * 2, 0, Math.PI * 2);
      this.ctx.fill();
    }
  }

  drawGrid(): void {
    this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
    this.ctx.lineWidth = 1;

    for (let x = 0; x <= this.config.gridWidth; x++) {
      this.ctx.beginPath();
      this.ctx.moveTo(x * this.config.cellSize, 0);
      this.ctx.lineTo(x * this.config.cellSize, this.canvas.height);
      this.ctx.stroke();
    }

    for (let y = 0; y <= this.config.gridHeight; y++) {
      this.ctx.beginPath();
      this.ctx.moveTo(0, y * this.config.cellSize);
      this.ctx.lineTo(this.canvas.width, y * this.config.cellSize);
      this.ctx.stroke();
    }
  }

  drawFlower(flower: FlowerEntity, selected: boolean = false): void {
    const { x, y } = flower.position;
    const color = FLOWER_COLOR_MAP[flower.color];
    const { cellSize } = this.config;

    if (selected) {
      this.ctx.shadowColor = '#FFD700';
      this.ctx.shadowBlur = 15;
    }

    const stemHeight = 20 + flower.growthStage * 5;
    this.ctx.fillStyle = '#228B22';
    this.ctx.fillRect(x - 3, y - stemHeight / 2, 6, stemHeight);

    this.ctx.save();
    this.ctx.translate(x - 10, y);
    this.ctx.rotate(-0.4);
    this.ctx.fillStyle = '#32CD32';
    this.ctx.beginPath();
    this.ctx.ellipse(0, 0, 8 * (flower.growthStage / 3 + 0.3), 4, 0, 0, Math.PI * 2);
    this.ctx.fill();
    this.ctx.restore();

    if (flower.growthStage >= 1) {
      const petalSize = 5 + flower.growthStage * 3;
      const petalCount = 5;

      for (let i = 0; i < petalCount; i++) {
        const angle = (i / petalCount) * Math.PI * 2 + this.time / 1000;
        const px = x + Math.cos(angle) * petalSize * 0.8;
        const py = y - stemHeight / 2 + Math.sin(angle) * petalSize * 0.8;

        this.ctx.fillStyle = color;
        this.ctx.beginPath();
        this.ctx.ellipse(px, py, petalSize, petalSize * 0.7, angle, 0, Math.PI * 2);
        this.ctx.fill();
      }

      this.ctx.fillStyle = flower.color === 'yellow' ? '#8B4513' : '#FFD700';
      this.ctx.beginPath();
      this.ctx.arc(x, y - stemHeight / 2, 5 + flower.growthStage * 2, 0, Math.PI * 2);
      this.ctx.fill();
    }

    if (flower.pollinated) {
      this.ctx.fillStyle = 'rgba(255, 215, 0, 0.5)';
      for (let i = 0; i < 5; i++) {
        const angle = (i / 5) * Math.PI * 2 + this.time / 500;
        const dist = 15 + Math.sin(this.time / 200 + i) * 5;
        this.ctx.beginPath();
        this.ctx.arc(
          x + Math.cos(angle) * dist,
          y - stemHeight / 2 + Math.sin(angle) * dist,
          2,
          0,
          Math.PI * 2
        );
        this.ctx.fill();
      }
    }

    this.ctx.shadowBlur = 0;
  }

  drawBee(insect: InsectEntity, selected: boolean = false): void {
    const { x, y } = insect.position;

    if (selected) {
      this.ctx.shadowColor = '#FFD700';
      this.ctx.shadowBlur = 15;
    }

    this.ctx.fillStyle = 'rgba(200, 200, 255, 0.6)';
    this.ctx.save();
    this.ctx.scale(1, 1 + Math.sin(this.time / 50) * 0.3);
    this.ctx.beginPath();
    this.ctx.ellipse(-6, -5, 8, 6, -0.3, 0, Math.PI * 2);
    this.ctx.fill();
    this.ctx.beginPath();
    this.ctx.ellipse(6, -5, 8, 6, 0.3, 0, Math.PI * 2);
    this.ctx.fill();
    this.ctx.restore();

    this.ctx.fillStyle = '#FFD700';
    this.ctx.beginPath();
    this.ctx.ellipse(x, y, 12, 8, 0, 0, Math.PI * 2);
    this.ctx.fill();

    this.ctx.fillStyle = '#000';
    this.ctx.fillRect(x - 12, y - 3, 24, 2);
    this.ctx.fillRect(x - 10, y + 2, 20, 2);

    this.ctx.fillStyle = '#FFD700';
    this.ctx.beginPath();
    this.ctx.arc(x + 10, y, 5, 0, Math.PI * 2);
    this.ctx.fill();

    this.ctx.fillStyle = '#000';
    this.ctx.beginPath();
    this.ctx.arc(x + 12, y - 1, 1.5, 0, Math.PI * 2);
    this.ctx.fill();

    this.ctx.strokeStyle = '#000';
    this.ctx.lineWidth = 1;
    this.ctx.beginPath();
    this.ctx.moveTo(x + 12, y - 4);
    this.ctx.lineTo(x + 15, y - 8);
    this.ctx.moveTo(x + 10, y - 4);
    this.ctx.lineTo(x + 12, y - 9);
    this.ctx.stroke();

    this.ctx.shadowBlur = 0;
  }

  drawButterfly(insect: InsectEntity, selected: boolean = false): void {
    const { x, y } = insect.position;

    if (selected) {
      this.ctx.shadowColor = '#FFD700';
      this.ctx.shadowBlur = 15;
    }

    const wingSize = 15 + Math.sin(this.time / 30) * 2;

    this.ctx.fillStyle = 'rgba(155, 89, 182, 0.8)';
    this.ctx.save();
    this.ctx.scale(1, 1 + Math.sin(this.time / 40) * 0.4);
    this.ctx.beginPath();
    this.ctx.ellipse(x - 8, y, wingSize, wingSize * 0.7, -0.5, 0, Math.PI * 2);
    this.ctx.fill();
    this.ctx.beginPath();
    this.ctx.ellipse(x + 8, y, wingSize, wingSize * 0.7, 0.5, 0, Math.PI * 2);
    this.ctx.fill();
    this.ctx.restore();

    this.ctx.fillStyle = 'rgba(155, 89, 182, 0.6)';
    this.ctx.save();
    this.ctx.scale(1, 1 + Math.sin(this.time / 40) * 0.25);
    this.ctx.beginPath();
    this.ctx.ellipse(x - 5, y + 8, wingSize * 0.7, wingSize * 0.5, -0.3, 0, Math.PI * 2);
    this.ctx.fill();
    this.ctx.beginPath();
    this.ctx.ellipse(x + 5, y + 8, wingSize * 0.7, wingSize * 0.5, 0.3, 0, Math.PI * 2);
    this.ctx.fill();
    this.ctx.restore();

    this.ctx.fillStyle = '#4A235A';
    this.ctx.beginPath();
    this.ctx.ellipse(x, y + 5, 4, 12, 0, 0, Math.PI * 2);
    this.ctx.fill();

    this.ctx.strokeStyle = '#4A235A';
    this.ctx.lineWidth = 1.5;
    this.ctx.beginPath();
    this.ctx.moveTo(x - 2, y - 5);
    this.ctx.quadraticCurveTo(x - 8, y - 15, x - 5, y - 20);
    this.ctx.moveTo(x + 2, y - 5);
    this.ctx.quadraticCurveTo(x + 8, y - 15, x + 5, y - 20);
    this.ctx.stroke();

    this.ctx.fillStyle = '#FFF';
    this.ctx.beginPath();
    this.ctx.arc(x - 5, y - 20, 2, 0, Math.PI * 2);
    this.ctx.arc(x + 5, y - 20, 2, 0, Math.PI * 2);
    this.ctx.fill();

    this.ctx.shadowBlur = 0;
  }

  drawInsect(insect: InsectEntity, selected: boolean = false): void {
    if (insect.type === 'bee') {
      this.drawBee(insect, selected);
    } else {
      this.drawButterfly(insect, selected);
    }
  }

  drawSeed(seed: SeedEntity): void {
    if (seed.collected) return;
    
    const bounce = Math.sin(this.time / 300) * 3;

    this.ctx.fillStyle = '#8B4513';
    this.ctx.beginPath();
    this.ctx.ellipse(seed.position.x, seed.position.y + bounce, 8, 5, 0, 0, Math.PI * 2);
    this.ctx.fill();

    this.ctx.fillStyle = '#DAA520';
    this.ctx.beginPath();
    this.ctx.ellipse(seed.position.x, seed.position.y + bounce - 2, 5, 3, 0, 0, Math.PI);
    this.ctx.fill();
  }

  render(
    flowers: FlowerEntity[] = [], insects: InsectEntity[] = [], seeds: SeedEntity[] = [], selectedId: string | null = null): void {
    this.time++;
    this.clear();
    this.drawBackground();
    this.drawGrid();

    flowers.forEach(flower => {
      this.drawFlower(flower, selectedId === flower.id);
    });

    insects.forEach(insect => {
      this.drawInsect(insect, selectedId === insect.id);
    });

    seeds.forEach(seed => {
      this.drawSeed(seed);
    });
  }

  getGridPosition(clientX: number, clientY: number): { gridX: number; gridY: number; pixelX: number; pixelY: number } {
    const rect = this.canvas.getBoundingClientRect();
    const pixelX = clientX - rect.left;
    const pixelY = clientY - rect.top;
    const gridX = Math.floor(pixelX / this.config.cellSize);
    const gridY = Math.floor(pixelY / this.config.cellSize);
    return { gridX, gridY, pixelX, pixelY };
  }

  getCanvas(): HTMLCanvasElement {
    return this.canvas;
  }

  getContext(): CanvasRenderingContext2D {
    return this.ctx;
  }

  destroy(): void {
    if (this.animationFrame) {
      cancelAnimationFrame(this.animationFrame);
    }
  }
}
