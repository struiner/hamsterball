import { Rect } from '../models/arena.model';
import { GameState } from '../models/game-state.model';
import { Camera, cameraForPlayer } from '../systems/minimap.system';
import { SpriteAtlasService } from '../services/sprite-atlas.service';
import { MinimapRenderer } from './minimap-renderer';
import { PlayerRenderer } from './player-renderer';
import { ProjectileRenderer } from './projectile-renderer';
import { UiRenderer } from './ui-renderer';
import { WorldRenderer } from './world-renderer';

interface Viewport extends Rect {
  camera: Camera;
  label: string;
}

export class GameRenderer {
  private readonly worldRenderer: WorldRenderer;
  private readonly playerRenderer = new PlayerRenderer();
  private readonly projectileRenderer = new ProjectileRenderer();
  private readonly minimapRenderer: MinimapRenderer;
  private readonly uiRenderer: UiRenderer;

  constructor(atlas: SpriteAtlasService) {
    this.worldRenderer = new WorldRenderer(atlas);
    this.minimapRenderer = new MinimapRenderer(atlas);
    this.uiRenderer = new UiRenderer(atlas);
  }

  render(context: CanvasRenderingContext2D, state: GameState, width: number, height: number): void {
    context.clearRect(0, 0, width, height);
    context.fillStyle = '#070a10';
    context.fillRect(0, 0, width, height);

    const halfWidth = Math.floor(width / 2);
    const leftCamera = cameraForPlayer(state.players.p1, halfWidth, height, state);
    const rightCamera = cameraForPlayer(state.players.p2, width - halfWidth, height, state);
    const left: Viewport = { x: 0, y: 0, w: halfWidth - 3, h: height, camera: leftCamera, label: 'Nibbles' };
    const right: Viewport = { x: halfWidth + 3, y: 0, w: width - halfWidth - 3, h: height, camera: rightCamera, label: 'Pickles' };

    this.drawViewport(context, state, left);
    this.drawViewport(context, state, right);

    context.fillStyle = '#05070c';
    context.fillRect(halfWidth - 3, 0, 6, height);
    context.strokeStyle = 'rgba(255,255,255,0.14)';
    context.beginPath();
    context.moveTo(halfWidth, 0);
    context.lineTo(halfWidth, height);
    context.stroke();

    this.uiRenderer.drawHud(context, state, width);
    this.minimapRenderer.draw(context, state, this.minimapRect(width, height), {
      p1: leftCamera,
      p2: rightCamera
    });
  }

  private drawViewport(context: CanvasRenderingContext2D, state: GameState, viewport: Viewport): void {
    context.save();
    context.beginPath();
    context.rect(viewport.x, viewport.y, viewport.w, viewport.h);
    context.clip();

    context.translate(viewport.x - viewport.camera.x, viewport.y - viewport.camera.y);
    this.worldRenderer.drawFloor(context, state);
    this.worldRenderer.drawHidingSpots(context, state);

    for (const splat of state.splats) {
      this.projectileRenderer.drawSplat(context, splat);
    }

    this.worldRenderer.drawObstacles(context, state);

    for (const pickup of state.pickups) {
      this.worldRenderer.drawPickup(context, pickup);
    }

    for (const projectile of state.projectiles) {
      this.projectileRenderer.drawProjectile(context, projectile, state.elapsedMs);
    }

    for (const player of Object.values(state.players)) {
      this.playerRenderer.draw(context, player);
    }

    for (const impact of state.impacts) {
      this.projectileRenderer.drawImpact(context, impact);
    }

    context.restore();

    context.save();
    context.fillStyle = 'rgba(8, 12, 18, 0.58)';
    context.fillRect(viewport.x + 14, viewport.y + 92, 112, 28);
    context.fillStyle = '#fff2c8';
    context.font = '800 13px ui-monospace, monospace';
    context.fillText(viewport.label, viewport.x + 26, viewport.y + 111);
    context.restore();
  }

  private minimapRect(width: number, height: number): Rect {
    const mapWidth = Math.min(310, Math.max(230, width * 0.28));
    const mapHeight = Math.round(mapWidth * 0.62);
    return {
      x: width / 2 - mapWidth / 2,
      y: height - mapHeight - 18,
      w: mapWidth,
      h: mapHeight
    };
  }
}
