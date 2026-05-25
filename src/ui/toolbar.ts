
import { ToolType } from '../game/engine.js';
import { FLOWER_CONFIG, INSECT_CONFIG } from '../../shared/game.types.js';

export class Toolbar {
  private element: HTMLElement;
  private onToolChange: (tool: ToolType) => void;
  private onSpeedChange: (speed: number) => void;
  private currentTool: ToolType = 'select';
  private currentSpeed: number = 1;

  constructor(containerId: string, onToolChange: (tool: ToolType) => void, onSpeedChange: (speed: number) => void) {
    this.element = document.getElementById(containerId)!;
    this.onToolChange = onToolChange;
    this.onSpeedChange = onSpeedChange;
    this.render();
  }

  private render() {
    this.element.innerHTML = `
      <div class="toolbar-section">
        <h3>Tools</h3>
        <div class="tool-buttons">
          <button class="tool-btn active" data-tool="select" title="Select">
            <span class="icon">👆</span>
          </button>
          <button class="tool-btn" data-tool="eraser" title="Eraser">
            <span class="icon">🗑️</span>
          </button>
        </div>
      </div>
      
      <div class="toolbar-section">
        <h3>Flowers</h3>
        <div class="tool-buttons">
          <button class="tool-btn flower-btn" data-tool="red" title="Red Flower (10 seeds)">
            <span class="color-dot" style="background: #E74C3C"></span>
            <span class="price">10</span>
          </button>
          <button class="tool-btn flower-btn" data-tool="yellow" title="Yellow Flower (8 seeds)">
            <span class="color-dot" style="background: #F1C40F"></span>
            <span class="price">8</span>
          </button>
          <button class="tool-btn flower-btn" data-tool="pink" title="Pink Flower (12 seeds)">
            <span class="color-dot" style="background: #FF69B4"></span>
            <span class="price">12</span>
          </button>
          <button class="tool-btn flower-btn" data-tool="purple" title="Purple Flower (15 seeds)">
            <span class="color-dot" style="background: #9B59B6"></span>
            <span class="price">15</span>
          </button>
          <button class="tool-btn flower-btn" data-tool="white" title="White Flower (10 seeds)">
            <span class="color-dot" style="background: #ECF0F1"></span>
            <span class="price">10</span>
          </button>
        </div>
      </div>
      
      <div class="toolbar-section">
        <h3>Insects</h3>
        <div class="tool-buttons">
          <button class="tool-btn insect-btn" data-tool="bee" title="Bee (25 seeds)">
            <span class="icon">🐝</span>
            <span class="price">25</span>
          </button>
          <button class="tool-btn insect-btn" data-tool="butterfly" title="Butterfly (30 seeds)">
            <span class="icon">🦋</span>
            <span class="price">30</span>
          </button>
        </div>
      </div>
      
      <div class="toolbar-section">
        <h3>Game Speed</h3>
        <div class="speed-control">
          <button class="speed-btn" data-speed="0.5">0.5x</button>
          <button class="speed-btn active" data-speed="1">1x</button>
          <button class="speed-btn" data-speed="2">2x</button>
          <button class="speed-btn" data-speed="3">3x</button>
        </div>
      </div>
    `;

    this.element.querySelectorAll('.tool-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const tool = btn.getAttribute('data-tool') as ToolType;
        this.setTool(tool);
      });
    });

    this.element.querySelectorAll('.speed-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const speed = parseFloat(btn.getAttribute('data-speed') || '1');
        this.setSpeed(speed);
      });
    });
  }

  setTool(tool: ToolType) {
    this.currentTool = tool;
    this.element.querySelectorAll('.tool-btn').forEach(btn => {
      btn.classList.toggle('active', btn.getAttribute('data-tool') === tool);
    });
    this.onToolChange(tool);
  }

  setSpeed(speed: number) {
    this.currentSpeed = speed;
    this.element.querySelectorAll('.speed-btn').forEach(btn => {
      btn.classList.toggle('active', parseFloat(btn.getAttribute('data-speed') || '1') === speed);
    });
    this.onSpeedChange(speed);
  }

  updateSeedCount(seeds: number) {
    this.element.querySelectorAll('.tool-btn').forEach(btn => {
      const tool = btn.getAttribute('data-tool') as ToolType;
      const price = this.getPrice(tool);
      btn.classList.toggle('disabled', price !== null && seeds < price);
    });
  }

  private getPrice(tool: ToolType): number | null {
    const flowerColors = ['red', 'yellow', 'pink', 'purple', 'white'];
    const insectTypes = ['bee', 'butterfly'];

    if (flowerColors.includes(tool)) {
      return FLOWER_CONFIG[tool as keyof typeof FLOWER_CONFIG].price;
    }
    if (insectTypes.includes(tool)) {
      return INSECT_CONFIG[tool as keyof typeof INSECT_CONFIG].price;
    }
    return null;
  }
}
