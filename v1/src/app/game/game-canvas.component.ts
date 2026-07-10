import { AfterViewInit, Component, ElementRef, EventEmitter, OnDestroy, Output, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { GameLoopService } from './services/game-loop.service';
import { GameStateService } from './services/game-state.service';
import { SpriteAtlasService } from './services/sprite-atlas.service';
import { GameRenderer } from './renderers/game-renderer';
import { InputTracker } from './systems/input.system';
import { SpriteAtlasLoadStatus } from './services/sprite-atlas.service';

@Component({
  selector: 'app-game-canvas',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './game-canvas.component.html',
  styleUrls: ['./game-canvas.component.css']
})
export class GameCanvasComponent implements AfterViewInit, OnDestroy {
  @ViewChild('gameCanvas', { static: true }) canvasRef!: ElementRef<HTMLCanvasElement>;
  @Output() exit = new EventEmitter<void>();

  readonly statusText = 'Local split-screen: WASD + Space / Arrows + Enter';
  atlasStatus: SpriteAtlasLoadStatus = 'idle';

  private context!: CanvasRenderingContext2D;
  private readonly input = new InputTracker();
  private readonly renderer: GameRenderer;

  constructor(
    private readonly gameLoop: GameLoopService,
    private readonly stateService: GameStateService,
    private readonly atlas: SpriteAtlasService
  ) {
    this.atlasStatus = this.atlas.status;
    this.renderer = new GameRenderer(this.atlas);
  }

  ngAfterViewInit(): void {
    const context = this.canvasRef.nativeElement.getContext('2d');
    if (!context) {
      throw new Error('Game canvas could not create a 2D context.');
    }

    this.context = context;
    this.stateService.reset();
    this.resizeCanvas();
    this.input.start();
    window.addEventListener('resize', this.resizeCanvas);

    void this.atlas.whenReady().then(() => {
      this.atlasStatus = this.atlas.status;
      this.render();
    });

    this.gameLoop.start(
      (dtMs) => this.stateService.step(this.input.snapshot(), dtMs),
      () => this.render()
    );
  }

  ngOnDestroy(): void {
    this.gameLoop.stop();
    this.input.stop();
    window.removeEventListener('resize', this.resizeCanvas);
  }

  backToMenu(): void {
    this.exit.emit();
  }

  private resizeCanvas = (): void => {
    if (!this.context) {
      return;
    }

    const canvas = this.canvasRef.nativeElement;
    const ratio = window.devicePixelRatio || 1;
    const width = canvas.clientWidth || 960;
    const height = canvas.clientHeight || 640;
    canvas.width = Math.floor(width * ratio);
    canvas.height = Math.floor(height * ratio);
    this.context.setTransform(ratio, 0, 0, ratio, 0, 0);
    this.render();
  };

  private render(): void {
    if (!this.context) {
      return;
    }

    const canvas = this.canvasRef.nativeElement;
    const width = canvas.clientWidth || 960;
    const height = canvas.clientHeight || 640;
    this.renderer.render(this.context, this.stateService.state, width, height);
  }
}
