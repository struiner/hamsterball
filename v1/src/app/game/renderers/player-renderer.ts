import { PlayerState } from '../models/player.model';
import { SpriteAtlasService } from '../services/sprite-atlas.service';import { heightBadgeAsset } from '../catalogs/vertical-assets.catalog';
import { HeightBadgeSettings } from '../models/vertical-readability.model';
import { heightBadgeOpacity } from '../models/vertical-readability.helpers';

export class PlayerRenderer {
  constructor(private readonly atlas?:SpriteAtlasService){}
  draw(context: CanvasRenderingContext2D, player: PlayerState,elapsedMs=0,badgeSettings:HeightBadgeSettings={mode:'always',fadeDelayMs:1800,pulseOnChange:true}): void {
    const pulse = Math.sin(player.animation.wobble) * 2;
    const alpha = player.hidden ? 0.42 : 1;
    const color = player.color === 'blue' ? '#66b5ff' : '#ff7bb8';
    const cheek = player.color === 'blue' ? '#bfe6ff' : '#ffd0e3';

    context.save();
    context.globalAlpha *= alpha;
    if(player.zOffset>0){context.fillStyle='rgba(10,14,20,.28)';context.beginPath();context.ellipse(player.x,player.y+player.radius*.65,player.radius*(1-Math.min(.45,player.zOffset/180)),player.radius*.32,0,0,Math.PI*2);context.fill();}
    context.translate(0,-player.zOffset);
    if(player.zLevel<0)context.filter='saturate(.55) brightness(.72)';

    context.shadowColor = player.animation.hitFlashMs > 0 ? '#ffffff' : color;
    context.shadowBlur = player.animation.hitFlashMs > 0 ? 22 : 8;
    context.fillStyle = 'rgba(198, 238, 255, 0.24)';
    context.strokeStyle = 'rgba(255, 255, 255, 0.82)';
    context.lineWidth = 3;
    context.beginPath();
    context.arc(player.x, player.y, player.radius + pulse, 0, Math.PI * 2);
    context.fill();

    if (player.invincibleTimerMs > 0) {
      context.globalAlpha = 0.72 + Math.sin(player.animation.wobble * 3) * 0.16;
      context.strokeStyle = '#7ee7ff'; context.lineWidth = 5; context.shadowColor = '#7ee7ff'; context.shadowBlur = 14;
      context.beginPath(); context.arc(player.x, player.y, player.radius + 14, 0, Math.PI * 2); context.stroke();
    }
    context.stroke();

    context.shadowBlur = 0;
    context.fillStyle = color;
    context.beginPath();
    context.arc(player.x - 2, player.y + 1, player.radius * 0.56, 0, Math.PI * 2);
    context.fill();

    context.fillStyle = cheek;
    context.beginPath();
    context.arc(player.x + player.aimX * 7 - 6, player.y + player.aimY * 7 + 3, 5, 0, Math.PI * 2);
    context.arc(player.x + player.aimX * 7 + 6, player.y + player.aimY * 7 + 3, 5, 0, Math.PI * 2);
    context.fill();

    context.fillStyle = '#1e2430';
    context.beginPath();
    context.arc(player.x + player.aimX * 11 - 4, player.y + player.aimY * 11 - 3, 2.5, 0, Math.PI * 2);
    context.arc(player.x + player.aimX * 11 + 4, player.y + player.aimY * 11 - 3, 2.5, 0, Math.PI * 2);
    context.fill();

    if (player.respawnTimerMs > 0) {
      context.strokeStyle = 'rgba(255, 242, 190, 0.78)';
      context.lineWidth = 2;
      context.beginPath();
      context.arc(player.x, player.y, player.radius + 10 + Math.sin(player.animation.wobble * 2) * 4, 0, Math.PI * 2);
      context.stroke();
    }
    const badgeAlpha=heightBadgeOpacity(player,elapsedMs,badgeSettings);if(badgeAlpha>0){context.save();context.globalAlpha*=badgeAlpha;const badge=heightBadgeAsset(player.zLevel);if(badge&&this.atlas)this.atlas.draw(context,badge.spriteId,player.x+player.radius*.35,player.y-player.radius*1.45,{width:24,height:24});else{context.fillStyle='rgba(17,25,34,.82)';context.strokeStyle=color;context.lineWidth=2;context.beginPath();context.arc(player.x+player.radius*.72,player.y-player.radius*.72,10,0,Math.PI*2);context.fill();context.stroke();context.fillStyle='#fff';context.font='bold 11px sans-serif';context.textAlign='center';context.fillText(player.zLevel>0?`+${player.zLevel}`:`${player.zLevel}`,player.x+player.radius*.72,player.y-player.radius*.72+4);}context.restore();}

    context.restore();
  }
}
