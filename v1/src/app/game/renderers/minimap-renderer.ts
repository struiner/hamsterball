import { Rect } from '../models/arena.model';
import { GameState } from '../models/game-state.model';
import { Camera, projectRectToMinimap, projectToMinimap } from '../systems/minimap.system';
import { SpriteAtlasService } from '../services/sprite-atlas.service';
import { DemoPlayerSnapshot } from '../../multiplayer/models/multiplayer-demo.model';

export class MinimapRenderer {
  constructor(private readonly atlas: SpriteAtlasService) {}

  draw(context: CanvasRenderingContext2D, state: GameState, outer: Rect, cameras: { p1: Camera; p2?: Camera },demoPlayers?:DemoPlayerSnapshot[]): void {
    this.atlas.draw(context, 'hud.minimap_frame', outer.x, outer.y, {
      width: outer.w,
      height: outer.h,
      fallbackWidth: outer.w,
      fallbackHeight: outer.h
    });

    const map = {
      x: outer.x + 14,
      y: outer.y + 14,
      w: outer.w - 28,
      h: outer.h - 28
    };

    context.save();
    context.fillStyle = 'rgba(10, 16, 24, 0.88)';
    context.fillRect(map.x, map.y, map.w, map.h);
    context.strokeStyle = 'rgba(255, 242, 194, 0.45)';
    context.strokeRect(map.x, map.y, map.w, map.h);

    context.fillStyle = 'rgba(187, 151, 104, 0.72)';
    for (const obstacle of state.map.collisionRects) {
      const rect = projectRectToMinimap(obstacle, state.map.width, state.map.height, map);
      context.fillRect(rect.x, rect.y, Math.max(1, rect.w), Math.max(1, rect.h));
    }

    context.fillStyle = 'rgba(109, 183, 158, 0.48)';
    for (const spot of state.map.hidingZones) {
      const rect = projectRectToMinimap(spot, state.map.width, state.map.height, map);
      context.fillRect(rect.x, rect.y, Math.max(2, rect.w), Math.max(2, rect.h));
    }

    for (const pickup of state.pickups) {
      if (pickup.taken) {
        continue;
      }
      const point = projectToMinimap(pickup.x, pickup.y, state.map.width, state.map.height, map);
      context.fillStyle = pickup.kind === 'booster' ? (pickup.boosterId === 'health' ? '#ff6b8a' : pickup.boosterId === 'shield' ? '#7ee7ff' : pickup.boosterId==='speed'?'#b8ff72':'#ff9ac8') : pickup.weaponId === 'jam' ? '#ff7bb8' : pickup.weaponId === 'bubble' ? '#7bdcff' : '#f0ca75';
      context.fillRect(point.x - 2, point.y - 2, 4, 4);
    }

    this.drawCamera(context, projectRectToMinimap(cameras.p1, state.map.width, state.map.height, map), '#55b7ff');
    if(cameras.p2)this.drawCamera(context, projectRectToMinimap(cameras.p2, state.map.width, state.map.height, map), '#ff73b7');

    if(demoPlayers)for(const [index,player] of demoPlayers.entries()){const point=projectToMinimap(player.x,player.y,state.map.width,state.map.height,map);context.fillStyle=index===0?'#55b7ff':index%2?'#ff73b7':'#ffe27a';context.beginPath();context.arc(point.x,point.y,index===0?5:3.5,0,Math.PI*2);context.fill();}else{this.drawPlayer(context, state, 'p1', map, '#55b7ff');this.drawPlayer(context, state, 'p2', map, '#ff73b7');}
    context.restore();
  }

  private drawCamera(context: CanvasRenderingContext2D, rect: Rect, color: string): void {
    context.strokeStyle = color;
    context.lineWidth = 1.5;
    context.strokeRect(rect.x, rect.y, Math.max(4, rect.w), Math.max(4, rect.h));
  }

  private drawPlayer(context: CanvasRenderingContext2D, state: GameState, id: 'p1' | 'p2', map: Rect, color: string): void {
    const player = state.players[id];
    const point = projectToMinimap(player.x, player.y, state.map.width, state.map.height, map);
    context.globalAlpha = player.hidden ? 0.42 : 1;
    context.fillStyle = color;
    context.beginPath();
    context.arc(point.x, point.y, player.hidden ? 3 : 4.5, 0, Math.PI * 2);
    context.fill();
    context.globalAlpha = 1;
  }
}
