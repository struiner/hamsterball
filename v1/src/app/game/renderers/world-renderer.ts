import { GameState, PickupState } from '../models/game-state.model';
import { WEAPONS } from '../models/weapon.model';
import { SpriteAtlasService } from '../services/sprite-atlas.service';

export class WorldRenderer {
  constructor(private readonly atlas: SpriteAtlasService) {}

  drawFloor(context: CanvasRenderingContext2D, state: GameState): void {
    context.fillStyle = '#1b2630';
    context.fillRect(0, 0, state.arena.width, state.arena.height);

    context.strokeStyle = 'rgba(255, 255, 255, 0.045)';
    context.lineWidth = 1;
    for (let x = 0; x <= state.arena.width; x += 80) {
      context.beginPath();
      context.moveTo(x, 0);
      context.lineTo(x, state.arena.height);
      context.stroke();
    }
    for (let y = 0; y <= state.arena.height; y += 80) {
      context.beginPath();
      context.moveTo(0, y);
      context.lineTo(state.arena.width, y);
      context.stroke();
    }
  }

  drawHidingSpots(context: CanvasRenderingContext2D, state: GameState): void {
    for (const spot of state.arena.hidingSpots) {
      context.save();
      context.fillStyle = spot.type === 'rug' ? 'rgba(90, 148, 167, 0.42)' : 'rgba(96, 142, 88, 0.36)';
      context.strokeStyle = 'rgba(255, 255, 255, 0.22)';
      context.lineWidth = 2;
      context.beginPath();
      context.roundRect(spot.x, spot.y, spot.w, spot.h, 18);
      context.fill();
      context.stroke();
      context.restore();
    }
  }

  drawObstacles(context: CanvasRenderingContext2D, state: GameState): void {
    for (const obstacle of state.arena.obstacles) {
      const isWall = obstacle.type === 'wall';
      context.fillStyle = isWall ? '#4e5364' : obstacleColor(obstacle.type);
      context.strokeStyle = isWall ? '#777d91' : 'rgba(255, 232, 184, 0.22)';
      context.lineWidth = isWall ? 1 : 3;
      context.beginPath();
      context.roundRect(obstacle.x, obstacle.y, obstacle.w, obstacle.h, isWall ? 0 : 12);
      context.fill();
      context.stroke();
    }
  }

  drawPickup(context: CanvasRenderingContext2D, pickup: PickupState): void {
    if (pickup.taken) {
      return;
    }

    const bob = Math.sin(pickup.bobMs * 0.006) * 5;
    const y = pickup.y + bob;
    const config = WEAPONS[pickup.weaponId];

    context.save();
    context.shadowColor = pickup.weaponId === 'jam' ? '#ff7bb8' : pickup.weaponId === 'bubble' ? '#66d9ff' : '#f1c76e';
    context.shadowBlur = 12;
    context.fillStyle = 'rgba(255, 255, 255, 0.16)';
    context.beginPath();
    context.arc(pickup.x, y, pickup.radius + 8, 0, Math.PI * 2);
    context.fill();
    this.atlas.draw(context, config.iconSpriteId, pickup.x - 18, y - 18, {
      width: 36,
      height: 36,
      fallbackWidth: 36,
      fallbackHeight: 36
    });
    context.restore();
  }
}

function obstacleColor(type: string): string {
  switch (type) {
    case 'sofa':
      return '#6f6aa7';
    case 'counter':
      return '#677a82';
    case 'table':
      return '#916f4e';
    case 'books':
      return '#8061a3';
    case 'plant':
      return '#4e8359';
    case 'mug':
      return '#9c7760';
    case 'toy':
      return '#b67758';
    default:
      return '#806650';
  }
}
