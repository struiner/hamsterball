import { GameState, PickupState } from '../models/game-state.model';
import { WEAPONS } from '../models/weapon.model';
import { SpriteAtlasService } from '../services/sprite-atlas.service';
import { transitionAsset } from '../catalogs/vertical-assets.catalog';
import { drawTiledSpriteEdge } from './tiled-edge-renderer';
import { PlayerState } from '../models/player.model';
import { VerticalEffectLevel } from '../models/vertical-readability.model';
import { transitionHintState } from '../models/vertical-readability.helpers';

export class WorldRenderer {
  constructor(private readonly atlas: SpriteAtlasService) {}

  drawFloor(context: CanvasRenderingContext2D, state: GameState): void {
    context.fillStyle = '#1b2630';
    context.fillRect(0, 0, state.map.width, state.map.height);

    for (const tile of state.map.floorLayers) {
      this.atlas.draw(context, tile.spriteId, tile.x, tile.y, { width: tile.w, height: tile.h, fallbackWidth: tile.w, fallbackHeight: tile.h });
    }
    for(const object of state.map.objectLayers.filter(o=>o.assetType==='rug'))drawObject(context,this.atlas,object);
    for(const region of state.map.heightRegions??[])if(region.surfaceSpriteId)this.atlas.draw(context,region.surfaceSpriteId,region.x,region.y,{width:region.w,height:region.h,opacity:.35,fallbackWidth:region.w,fallbackHeight:region.h});
    for(const region of state.map.heightRegions??[]){context.save();context.fillStyle=region.zLevel>0?'rgba(255,224,148,.16)':'rgba(62,46,76,.22)';context.strokeStyle=region.zLevel>0?'#e8c979':'#89709d';context.lineWidth=5;context.fillRect(region.x,region.y,region.w,region.h);context.strokeRect(region.x,region.y,region.w,region.h);const e=region.edgeSpriteIds;if(e){if(e.up)drawTiledSpriteEdge(context,this.atlas,e.up,region.x,region.y-18,region.w,'horizontal');if(e.down)drawTiledSpriteEdge(context,this.atlas,e.down,region.x,region.y+region.h-18,region.w,'horizontal');if(e.left)drawTiledSpriteEdge(context,this.atlas,e.left,region.x-18,region.y,region.h,'vertical');if(e.right)drawTiledSpriteEdge(context,this.atlas,e.right,region.x+region.w-18,region.y,region.h,'vertical');}context.restore();}
    for(const transition of state.map.verticalTransitions??[]){context.save();const asset=transitionAsset(transition),active=transition.kind==='elevator'&&state.elevatorVisuals?.some(v=>v.transitionId===transition.id&&v.active),sprite=active?'vertical.elevator.platform.active':asset?.spriteId;if(sprite)this.atlas.draw(context,sprite,transition.x,transition.y,{width:transition.w,height:transition.h,fallbackWidth:transition.w,fallbackHeight:transition.h});else{context.fillStyle=transition.kind==='bounce'?'rgba(255,112,155,.32)':'rgba(105,224,255,.26)';context.fillRect(transition.x,transition.y,transition.w,transition.h);}if(transition.kind==='elevator')this.atlas.draw(context,transition.toLevel>transition.fromLevel?'vertical.elevator.arrow.up':'vertical.elevator.arrow.down',transition.x+transition.w*.35,transition.y+transition.h*.2,{width:transition.w*.3,height:transition.h*.3,opacity:active?.9:.55});context.strokeStyle=transition.kind==='bounce'?'#ff709b':'#69e0ff';context.lineWidth=3;context.strokeRect(transition.x,transition.y,transition.w,transition.h);context.restore();}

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

  drawTransitionHints(ctx:CanvasRenderingContext2D,state:GameState,player:PlayerState,level:VerticalEffectLevel):void{if(level==='off')return;for(const t of state.map.verticalTransitions??[]){if(t.fromLevel!==player.zLevel||Math.hypot(player.x-(t.x+t.w/2),player.y-(t.y+t.h/2))>(level==='reduced'?150:240))continue;const status=transitionHintState(t,player),ready=status==='ready';ctx.save();ctx.globalAlpha=level==='reduced'?.48:.82;ctx.strokeStyle=ready?'#8effb3':'#ffd27a';ctx.fillStyle=ctx.strokeStyle;ctx.lineWidth=ready?4:2;ctx.setLineDash(t.kind==='tunnel'?[3,7]:[8,6]);ctx.beginPath();ctx.moveTo(t.x+t.w/2,t.y+t.h/2);ctx.lineTo(t.exitX,t.exitY);ctx.stroke();ctx.setLineDash([]);ctx.font='bold 12px sans-serif';ctx.textAlign='center';ctx.fillText(status==='speed'?`Need ${t.minSpeed??0} speed`:status==='cooldown'?'Cooling down':status==='wrong-side'?'Enter low side':'Ready',t.x+t.w/2,t.y-8);ctx.restore();}}

  drawObstacles(context: CanvasRenderingContext2D, state: GameState): void {
    for (const object of [...state.map.objectLayers].filter(o=>o.assetType!=='rug').sort((a,b)=>a.zIndex-b.zIndex||a.y-b.y)) drawObject(context,this.atlas,object);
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

function drawObject(context:CanvasRenderingContext2D,atlas:SpriteAtlasService,object:GameState['map']['objectLayers'][number]):void{if(!object.rotation){atlas.draw(context,object.spriteId,object.x,object.y,{width:object.w,height:object.h,fallbackWidth:object.w,fallbackHeight:object.h});return;}context.save();context.translate(object.x+object.w/2,object.y+object.h/2);context.rotate(object.rotation*Math.PI/180);atlas.draw(context,object.spriteId,-object.w/2,-object.h/2,{width:object.w,height:object.h,fallbackWidth:object.w,fallbackHeight:object.h});context.restore();}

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
