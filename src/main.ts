
import { GameEngine } from './game/engine.js';
import { GameRenderer } from './render/renderer.js';
import { Toolbar } from './ui/toolbar.js';
import { StatusBar } from './ui/statusbar.js';
import { InfoPanel } from './ui/infopanel.js';

class GameApp {
  private engine: GameEngine;
  private renderer: GameRenderer;
  private toolbar: Toolbar;
  private statusBar: StatusBar;
  private infoPanel: InfoPanel;
  private mousePos: { x: number; y: number } | null = null;
  private lastTime: number = 0;
  private animationId: number | null = null;

  constructor() {
    this.engine = new GameEngine();
    this.renderer = new GameRenderer(document.getElementById('gameCanvas') as HTMLCanvasElement);
    this.toolbar = new Toolbar('toolbar', this.handleToolChange.bind(this), this.handleSpeedChange.bind(this));
    this.statusBar = new StatusBar('statusBar');
    this.infoPanel = new InfoPanel('infoPanel');
  }

  async init() {
    this.renderer.resize();
    this.setupEventListeners();
    
    await this.engine.init();
    
    const state = this.engine.getState();
    if (state) {
      this.statusBar.update(state);
      this.toolbar.updateSeedCount(state.seeds);
    }
    
    this.hideLoading();
    this.startGameLoop();
    
    this.engine.subscribe(() => this.updateUI());
  }

  private setupEventListeners() {
    const canvas = document.getElementById('gameCanvas') as HTMLCanvasElement;

    canvas.addEventListener('click', (e) => {
      const { gridX, gridY, pixelX, pixelY } = this.renderer.getGridPosition(e.clientX, e.clientY);
      this.engine.handleGridClick(gridX, gridY, pixelX, pixelY);
    });

    canvas.addEventListener('mousemove', (e) => {
      const { pixelX, pixelY } = this.renderer.getGridPosition(e.clientX, e.clientY);
      this.mousePos = { x: pixelX, y: pixelY };
    });

    canvas.addEventListener('mouseleave', () => {
      this.mousePos = null;
    });

    window.addEventListener('resize', () => {
      this.renderer.resize();
    });
  }

  private handleToolChange(tool: any) {
    this.engine.setTool(tool);
  }

  private handleSpeedChange(speed: number) {
    this.engine.setGameSpeed(speed);
  }

  private startGameLoop() {
    const gameLoop = (timestamp: number) => {
      const deltaTime = timestamp - this.lastTime;
      this.lastTime = timestamp;

      this.engine.update(deltaTime);
      this.render();

      this.animationId = requestAnimationFrame(gameLoop);
    };

    this.animationId = requestAnimationFrame(gameLoop);
  }

  private render() {
    const state = this.engine.getState();
    const currentTool = this.engine.getTool();
    const selectedFlower = this.engine.getSelectedFlower();
    const selectedInsect = this.engine.getSelectedInsect();

    this.renderer.render(state, currentTool, selectedFlower, selectedInsect, this.mousePos);
  }

  private updateUI() {
    const state = this.engine.getState();
    if (state) {
      this.statusBar.update(state);
      this.toolbar.updateSeedCount(state.seeds);
      this.infoPanel.update(this.engine.getSelectedFlower(), this.engine.getSelectedInsect());
    }
  }

  private hideLoading() {
    const loadingOverlay = document.getElementById('loadingOverlay');
    if (loadingOverlay) {
      loadingOverlay.style.display = 'none';
    }
  }

  destroy() {
    if (this.animationId !== null) {
      cancelAnimationFrame(this.animationId);
    }
    this.engine.destroy();
  }
}

const app = new GameApp();
app.init().catch(console.error);
