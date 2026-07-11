import { GameState, PickupState } from '../models/game-state.model';
import { WEAPONS } from '../models/weapon.model';
import { SpriteAtlasService } from '../services/sprite-atlas.service';

export class WorldRenderer {
  constructor(private readonly atlas: SpriteAtlasService) {}

  drawFloor(context: CanvasRenderingContext2D, state: GameState): void {
    context.fillStyle = '#1b2630';
    context.fillRect(0, 0, state.map.width, state.map.height);

    for (const tile of state.map.floorLayers) {
      this.atlas.draw(context, tile.spriteId, tile.x, tile.y, { width: tile.w, height: tile.h, fallbackWidth: tile.w, fallbackHeight: tile.h });
    }
    for(const object of state.map.objectLayers.filter(o=>o.assetType==='rug'))this.atlas.draw(context,object.spriteId,object.x,object.y,{width:object.w,height:object.h,fallbackWidth:object.w,fallbackHeight:object.h});

    context.strokeStyle = 'rgba(255, 255, 255, 0.045)';
    context.lineWidth = 1;
    for (let x = 0; x <= state.map.width; x += 80) {
      context.beginPath();
      context.moveTo(x, 0);
      context.lineTo(x, state.map.height);
      context.stroke();
    }
    for (let y = 0; y <= state.map.height; y += 80) {
      context.beginPath();
      context.moveTo(0, y);
      context.lineTo(state.map.width, y);
      context.stroke();
    }
  }

  drawHidingSpots(context: CanvasRenderingContext2D, state: GameState): void {
    // Concealment is gameplay metadata. Keeping it invisible prevents debug
    // hitboxes from showing through the furniture that creates the zone.
  }

  drawObstacles(context: CanvasRenderingContext2D, state: GameState): void {
    for (const object of [...state.map.objectLayers].filter(o=>o.assetType!=='rug').sort((a,b)=>a.zIndex-b.zIndex||a.y-b.y)) this.atlas.draw(context,object.spriteId,object.x,object.y,{width:object.w,height:object.h,fallbackWidth:object.w,fallbackHeight:object.h});
  }

  drawPickup(context: CanvasRenderingContext2D, pickup: PickupState): void {
    if (pickup.taken) {
      return;
    }

    const bob = Math.sin(pickup.bobMs * 0.006) * 5;
    const y = pickup.y + bob;
    const config = WEAPONS[pickup.weaponId];
    const boosterColor = pickup.boosterId === 'health' ? '#ff6b8a' : pickup.boosterId === 'shield' ? '#7ee7ff' : pickup.boosterId==='speed'?'#b8ff72':'#ff9ac8';
    const color = pickup.kind === 'booster' ? boosterColor : pickup.weaponId === 'jam' ? '#ff7bb8' : pickup.weaponId === 'bubble' ? '#66d9ff' : '#f1c76e';

    context.save();
    context.shadowColor = color;
    context.shadowBlur = 12;
    context.fillStyle = 'rgba(255, 255, 255, 0.16)';
    context.beginPath();
    context.arc(pickup.x, y, pickup.radius + 8, 0, Math.PI * 2);
    context.fill();
    if (pickup.kind === 'booster') {
      context.strokeStyle=color; context.lineWidth=4; context.beginPath(); context.arc(pickup.x,y,22,0,Math.PI*2); context.stroke();
      context.fillStyle=color;
      if(pickup.boosterId==='shield'){ context.beginPath();context.moveTo(pickup.x,y-13);context.lineTo(pickup.x+11,y-6);context.lineTo(pickup.x+8,y+10);context.lineTo(pickup.x,y+15);context.lineTo(pickup.x-8,y+10);context.lineTo(pickup.x-11,y-6);context.closePath();context.fill(); }
      else { drawHeart(context,pickup.x,y); if(pickup.boosterId==='max-heart'){context.fillStyle='#fff';context.fillRect(pickup.x-2,y-13,4,26);context.fillRect(pickup.x-13,y-2,26,4);} }
    } else this.atlas.draw(context, config.iconSpriteId, pickup.x - 18, y - 18, {
      width: 36,
      height: 36,
      fallbackWidth: 36,
      fallbackHeight: 36
    });
    context.restore();
  }
}

function drawHeart(ctx:CanvasRenderingContext2D,x:number,y:number):void{ctx.beginPath();ctx.moveTo(x,y+13);ctx.bezierCurveTo(x-22,y-1,x-12,y-15,x,y-7);ctx.bezierCurveTo(x+12,y-15,x+22,y-1,x,y+13);ctx.fill();}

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
